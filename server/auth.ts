// Who may open rossi.nz/admin: one person, with a password, passkeys, or a setup code that works once.
// Kept in <data>/owner.json, which only the running server writes. A setup code comes from scripts/setup-code.ts and has a file of its own.
import { createHash, createHmac, createPublicKey, randomBytes, scrypt, timingSafeEqual, verify } from "node:crypto";
import { readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const minute = 60 * 1000;
const day = 24 * 60 * minute;
export const sessionLength = 30 * day;
export const shortest = 10;
const mostPasskeys = 20;
const mostSessions = 50;
const mostEvents = 50;
/** How many days wrong tries are remembered. */
const wrongDays = 30;

type Hash = { salt: string; hash: string };
export type Passkey = { id: string; name: string; key: string; algorithm: number; count: number; added: string; used: string | null };
/** What a browser said about itself when it came in, for the owner to recognise it by. */
export type Who = { on: string; country: string };
type Session = Partial<Who> & { until: number; since: number; seen: number };
/** Something that happened with the sign-in. */
export type Event = Who & { at: string; what: string };
type Kept = { password: (Hash & { at?: string }) | null; passkeys: Passkey[]; sessions: Record<string, Session>; events: Event[]; wrong: Record<string, number> };
/** What the browser sends from a passkey. Any of it can be nonsense. */
type Answer = Record<string, unknown>;

/** Too many passwords are waiting to be checked. */
export class Busy extends Error {}

const sha256 = (data: string | Buffer) => createHash("sha256").update(data).digest();
const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
function bytes(text: unknown) {
  if (typeof text !== "string" || !/^[\w-]{1,4000}$/.test(text)) throw new Error("not base64url");
  return Buffer.from(text, "base64url");
}

/** ES256, EdDSA and RS256, the ones passkeys come in. */
const algorithms: Record<string, { digest: string | null; type: string }> = {
  "-7": { digest: "sha256", type: "ec" },
  "-8": { digest: null, type: "ed25519" },
  "-257": { digest: "sha256", type: "rsa" },
};

const ownerFile = (data: string) => join(data, "owner.json");
const codeFile = (data: string) => join(data, "owner-code.json");

function read<T>(file: string): T | null {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
function write(file: string, value: unknown) {
  writeFileSync(`${file}.new`, JSON.stringify(value), { mode: 0o600 });
  renameSync(`${file}.new`, file);
}

const plainCode = (code: string) => sha256(code.toUpperCase().replace(/[^A-Z0-9]/g, ""));

/** A new code of 24 letters and numbers, good for one week and one use. The one before it stops working. */
export function newCode(data: string) {
  const letters = "ABCDEFGHJKMNPQRSTVWXYZ0123456789";
  const code = [...randomBytes(24)].map((byte) => letters[byte % letters.length]).join("");
  write(codeFile(data), { hash: plainCode(code).toString("hex"), until: Date.now() + 7 * day });
  return code.match(/.{6}/g)!.join("-");
}

export type Auth = ReturnType<typeof openAuth>;

export function openAuth(data: string, origin: string) {
  const host = new URL(origin).hostname;
  const kept: Kept = { password: null, passkeys: [], sessions: {}, events: [], wrong: {}, ...read<Kept>(ownerFile(data)) };
  // The first version only kept when a session ends.
  for (const [id, session] of Object.entries(kept.sessions as Record<string, Session | number>))
    if (typeof session === "number") kept.sessions[id] = { until: session, since: session - sessionLength, seen: session - sessionLength };
  let later: NodeJS.Timeout | undefined;
  const save = () => {
    clearTimeout(later);
    later = undefined;
    write(ownerFile(data), kept);
  };
  /** For what may get lost, and could come often. */
  const saveLater = () => {
    later ??= setTimeout(() => {
      try {
        save();
      } catch (error) {
        console.error(error);
      }
    }, 5000).unref();
  };

  // One password at a time: each takes 64 MB, and nobody should be able to fill the memory, or make the line endless.
  let line: Promise<unknown> = Promise.resolve();
  let waiting = 0;
  const mix = (password: string, salt: Buffer) => {
    if (waiting >= 10) throw new Busy();
    waiting++;
    const mixed = line
      .then(() => new Promise<Buffer>((done, failed) =>
        scrypt(password.normalize("NFKC"), salt, 32, { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 2 ** 20 }, (error, hash) => (error ? failed(error) : done(hash)))))
      .finally(() => waiting--);
    line = mixed.catch(() => {});
    return mixed;
  };

  // A challenge carries its own signature, so a flood of them fills nothing. Only the used ones are remembered.
  const seal = randomBytes(32);
  const used = new Map<string, number>();
  const sealed = (purpose: string, start: string) => createHmac("sha256", seal).update(`${start} ${purpose}`).digest("base64url");
  function isChallenge(text: unknown, purpose: string): text is string {
    if (typeof text !== "string" || !/^[\w-]{75}$/.test(text) || used.has(text)) return false;
    return same(Buffer.from(text.slice(32)), Buffer.from(sealed(purpose, text.slice(0, 32)))) && parseInt(text.slice(22, 32), 36) > Date.now();
  }
  /** After everything else was right, so nobody can fill this from outside. */
  function use(text: string) {
    const now = Date.now();
    for (const [old, until] of used) if (until < now) used.delete(old);
    used.set(text, now + 5 * minute);
  }

  /** What the browser signed: our challenge, on our site, by somebody who showed it's them. Throws if it isn't. */
  function checkClient(answer: Answer, type: string, purpose: string) {
    const client = bytes(answer.clientDataJSON);
    const said = JSON.parse(client.toString("utf8"));
    if (!isChallenge(said.challenge, purpose)) throw new Error("unknown challenge");
    if (said.type !== type || said.origin !== origin || said.crossOrigin) throw new Error("not from this site");
    const authenticator = bytes(answer.authenticatorData);
    if (authenticator.length < 37 || !same(authenticator.subarray(0, 32), sha256(host))) throw new Error("other site");
    const flags = authenticator[32]!;
    if (!(flags & 1) || !(flags & 4)) throw new Error("nobody was there");
    return { client, authenticator, flags, count: authenticator.readUInt32BE(33), challenge: said.challenge as string };
  }

  /** Nonsense from a browser is the same as wrong. */
  const attempt = (check: () => boolean) => {
    try {
      return check();
    } catch {
      return false;
    }
  };

  function isCode(code: unknown) {
    const now = read<{ hash: string; until: number }>(codeFile(data));
    return typeof code === "string" && !!now && now.until > Date.now() && same(plainCode(code), Buffer.from(now.hash, "hex"));
  }

  return {
    host,
    ready: () => !!kept.password,
    passkeys: (): readonly Passkey[] => kept.passkeys,
    /** When the password was chosen. Undefined for one from before this was kept. */
    passwordSince: () => kept.password?.at,

    /** False too when there is no password yet. */
    async isPassword(password: string) {
      const now = kept.password;
      if (!now) return false;
      const right = same(await mix(password, Buffer.from(now.salt, "hex")), Buffer.from(now.hash, "hex"));
      // It may have been changed while this one was in the line.
      return right && kept.password === now;
    },
    /**
     * Takes a while, and gives back what puts the password in place. Everybody is signed out in that same moment,
     * with no room in between for somebody to come in with what was there before.
     */
    async preparePassword(password: string) {
      const salt = randomBytes(16);
      const hash = await mix(password, salt);
      return ({ keepPasskeys }: { keepPasskeys: boolean }) => {
        kept.password = { salt: salt.toString("hex"), hash: hash.toString("hex"), at: new Date().toISOString() };
        kept.sessions = {};
        if (!keepPasskeys) kept.passkeys = [];
        save();
      };
    },

    isCode,
    /** True once. */
    useCode(code: unknown) {
      if (!isCode(code)) return false;
      rmSync(codeFile(data));
      return true;
    },

    newSession(who: Who) {
      const token = randomBytes(32).toString("base64url");
      const now = Date.now();
      const open = Object.entries(kept.sessions).filter(([, { until }]) => until > now);
      kept.sessions = Object.fromEntries([...open.slice(1 - mostSessions), [sha256(token).toString("hex"), { ...who, until: now + sessionLength, since: now, seen: now }]]);
      save();
      return token;
    },
    /** The name a session has in the file, if it's a good one. */
    session(token: string | undefined) {
      const id = token && sha256(token).toString("hex");
      return id && Object.hasOwn(kept.sessions, id) && kept.sessions[id]!.until > Date.now() ? id : undefined;
    },
    /** Remembers that it was used, at most once every ten minutes. */
    touch(id: string, who: Who) {
      const session = kept.sessions[id]!;
      if (session.on && Date.now() - session.seen < 10 * minute) return;
      Object.assign(session, who, { seen: Date.now() });
      saveLater();
    },
    /** The devices that are signed in, the last used one first. */
    sessions: () =>
      Object.entries(kept.sessions)
        .filter(([, { until }]) => until > Date.now())
        .map(([id, session]) => ({ id, ...session }))
        .sort((a, b) => b.seen - a.seen),
    endSession(id: string) {
      if (!Object.hasOwn(kept.sessions, id)) return false;
      delete kept.sessions[id];
      save();
      return true;
    },
    endOthers(id: string) {
      kept.sessions = Object.fromEntries(Object.entries(kept.sessions).filter(([one]) => one === id));
      save();
    },

    /** Writes down what was still waiting. */
    close() {
      if (later) save();
    },

    events: (): readonly Event[] => kept.events,
    /** The newest first. */
    note(what: string, who: Who) {
      kept.events = [{ at: new Date().toISOString(), what, ...who }, ...kept.events].slice(0, mostEvents);
      save();
    },
    /** Only a number for each day, so somebody who keeps trying can't push anything out or fill the disk. */
    noteWrong() {
      const today = new Date().toISOString().slice(0, 10);
      kept.wrong[today] = (kept.wrong[today] ?? 0) + 1;
      kept.wrong = Object.fromEntries(Object.entries(kept.wrong).sort().slice(-wrongDays));
      saveLater();
    },
    wrongTries() {
      const first = new Date(Date.now() - wrongDays * day).toISOString().slice(0, 10);
      return Object.entries(kept.wrong).reduce((all, [on, count]) => (on > first ? all + count : all), 0);
    },

    /** `purpose` ties a challenge to signing in, or to the session that adds a passkey. */
    challenge(purpose: string) {
      const start = `${randomBytes(16).toString("base64url")}${(Date.now() + 5 * minute).toString(36).padStart(10, "0")}`;
      return start + sealed(purpose, start);
    },
    addPasskey: (session: string, name: string, answer: Answer) =>
      attempt(() => {
        const { authenticator, flags, count, challenge } = checkClient(answer, "webauthn.create", `add ${session}`);
        const id = bytes(answer.id);
        // After the count: 16 bytes of maker, the length of the id, and the id.
        if (!(flags & 64) || !same(authenticator.subarray(55, 55 + authenticator.readUInt16BE(53)), id)) return false;
        const algorithm = Number(answer.algorithm);
        const fits = Object.hasOwn(algorithms, algorithm) && algorithms[algorithm];
        if (!fits || kept.passkeys.length >= mostPasskeys || kept.passkeys.some((known) => known.id === answer.id)) return false;
        const der = bytes(answer.publicKey);
        const { asymmetricKeyType, asymmetricKeyDetails } = createPublicKey({ key: der, format: "der", type: "spki" });
        if (asymmetricKeyType !== fits.type || (fits.type === "rsa" && asymmetricKeyDetails!.modulusLength! < 2048)) return false;
        use(challenge);
        kept.passkeys.push({ id: answer.id as string, name, key: der.toString("base64url"), algorithm, count, added: new Date().toISOString(), used: null });
        save();
        return true;
      }),
    isPasskey: (answer: Answer) =>
      attempt(() => {
        const { client, authenticator, count, challenge } = checkClient(answer, "webauthn.get", "sign in");
        const known = kept.passkeys.find(({ id }) => id === answer.id);
        if (!known) return false;
        const key = createPublicKey({ key: Buffer.from(known.key, "base64url"), format: "der", type: "spki" });
        const signed = Buffer.concat([authenticator, sha256(client)]);
        if (!verify(algorithms[known.algorithm]!.digest, signed, key, bytes(answer.signature))) return false;
        // Keys that count never count backwards, unless somebody made a copy. Most passkeys always say 0.
        if ((count || known.count) && count <= known.count) return false;
        use(challenge);
        known.count = count;
        known.used = new Date().toISOString();
        save();
        return true;
      }),
    removePasskey(id: unknown) {
      const left = kept.passkeys.filter((known) => known.id !== id);
      if (left.length === kept.passkeys.length) return false;
      kept.passkeys = left;
      save();
      return true;
    },
  };
}
