import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { request as plainRequest, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { type Auth, newCode, openAuth } from "./auth.ts";
import { houseOf, openOwner } from "./owner.ts";
import { publicServer } from "./public.ts";
import { openVisits, type Visits } from "./visits.ts";

// Passwords take their time on purpose.
vi.setConfig({ testTimeout: 30_000 });

const address = "https://rossi.example";
let data: string, base: string, server: Server, auth: Auth, visits: Visits;

const serve = async (proxies: string[], host = "127.0.0.1") => {
  const made = publicServer(() => ({ folder: join(data, "site"), tags: new Map() }), undefined, undefined, visits, openOwner({ auth, visits, address, proxies }));
  await new Promise<void>((ready) => made.listen(0, host, ready));
  return made;
};

beforeAll(async () => {
  data = await mkdtemp(join(tmpdir(), "rossi-owner-"));
  visits = await openVisits({ data, address, isPage: async () => true });
  auth = openAuth(data, address);
  server = await serve([]);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  server.close();
  await visits.close();
  await rm(data, { recursive: true });
});

type Headers = Record<string, string>;
const from = (ip: string) => ({ "cf-connecting-ip": ip });
const post = (what: string, body: unknown = {}, headers: Headers = {}) =>
  fetch(`${base}/admin/${what}`, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", ...headers } });
const enter = async (what: string, body: unknown, headers: Headers = {}) => {
  const answer = await post(what, body, headers);
  return { status: answer.status, set: answer.headers.get("set-cookie"), cookie: { cookie: answer.headers.get("set-cookie")?.split(";")[0] ?? "" } };
};
const open = (path = "/admin", headers: Headers = {}) => fetch(base + path, { redirect: "manual", headers: { "sec-fetch-dest": "document", ...headers } });
const isIn = async (cookie: Headers) => /Visitors each day/.test(await (await open("/admin", cookie)).text());
let last = 0;
const somebody = () => from(`203.0.113.${++last}`);

test("nobody gets in before there is a password, and a setup code works once", async () => {
  expect(await (await open()).text()).toContain("Type the setup code and choose a password.");
  expect((await enter("session", { password: "" }, somebody())).status).toBe(401);
  newCode(data);
  const code = newCode(data);
  const me = somebody();
  expect((await enter("setup", { code: "AAAAAA-AAAAAA-AAAAAA-AAAAAA", password: "a good password" }, me)).status).toBe(401);
  expect((await enter("setup", { code, password: "short" }, me)).status).toBe(400);
  const now = await enter("setup", { code: code.toLowerCase().replaceAll("-", " "), password: "a good password" }, me);
  expect(now.status).toBe(200);
  expect(now.set).toMatch(/^__Secure-admin=[\w-]{43}; Path=\/admin; HttpOnly; SameSite=Strict; Max-Age=2592000; Secure$/);
  expect(await isIn(now.cookie)).toBe(true);
  expect((await enter("setup", { code, password: "another password" }, somebody())).status).toBe(401);

  expect((await stat(join(data, "owner.json"))).mode & 0o777).toBe(0o600);
  expect(await readFile(join(data, "owner.json"), "utf8")).not.toMatch(/a good password/);
  // It's all still there after a restart.
  expect(await openAuth(data, address).isPassword("a good password")).toBe(true);
});

test("signing in and out", async () => {
  expect((await enter("session", { password: "wrong" }, somebody())).status).toBe(401);
  expect((await enter("session", { password: ["a good password"] }, somebody())).status).toBe(401);
  const { cookie } = await enter("session", { password: "a good password" }, somebody());
  expect(await isIn(cookie)).toBe(true);
  expect(await (await open("/admin/security", cookie)).text()).toContain("Change the password");
  expect((await open("/admin/security")).headers.get("location")).toBe("/admin");
  expect((await post("leave", {}, cookie)).status).toBe(200);
  expect(await isIn(cookie)).toBe(false);
  for (const wrong of ["__Secure-admin=", "__Secure-admin=__proto__", "__Secure-admin=constructor", "admin=x"]) expect(await isIn({ cookie: wrong })).toBe(false);
});

test("scripts on other pages can’t read it, and other sites can’t send anything", async () => {
  const { cookie } = await enter("session", { password: "a good password" }, somebody());
  for (const dest of ["empty", "iframe", "object", ""]) expect(await (await open("/admin", { ...cookie, "sec-fetch-dest": dest })).text()).not.toContain("Visitors each day");
  const bare = await (await fetch(`${base}/admin`, { headers: cookie })).text();
  expect(bare).not.toContain("Visitors each day");
  const { headers } = await open("/admin", cookie);
  expect(headers.get("x-frame-options")).toBe("DENY");
  expect(headers.get("cross-origin-opener-policy")).toBe("same-origin");
  expect(headers.get("cache-control")).toBe("no-store");
  expect(headers.get("x-robots-tag")).toContain("noindex");
  expect(headers.get("content-security-policy")).toMatch(/default-src 'none'; script-src 'self';/);
  expect((await post("leave", {}, { ...cookie, "sec-fetch-site": "cross-site" })).status).toBe(403);
  expect((await post("leave", {}, { ...cookie, "sec-fetch-site": "same-site" })).status).toBe(403);
  expect((await post("leave", {}, { ...cookie, origin: "https://evil.example" })).status).toBe(403);
  expect((await post("leave", {}, { ...cookie, "content-type": "text/plain" })).status).toBe(415);
  expect((await post("leave", {}, { ...cookie, origin: address, "sec-fetch-site": "same-origin" })).status).toBe(200);
});

test("odd requests", async () => {
  expect((await fetch(`${base}/admin/session`, { method: "POST", body: "{", headers: { "content-type": "application/json" } })).status).toBe(400);
  expect((await post("session", "x".repeat(30_000))).status).toBe(413);
  for (const body of [null, 5, [], "text"]) expect((await post("session", body, somebody())).status).toBe(401);
  expect((await post("nothing")).status).toBe(401);
  expect((await open("/admin/")).headers.get("location")).toBe("/admin");
  for (const path of ["/admin/nothing", "/admin/owner.json", "/admin/../owner.json", "/admin/%2e%2e/owner-code.json", "/owner.json.new"]) expect((await open(path)).status, path).toBe(404);
  expect((await open("/admin/page.js")).headers.get("content-type")).toContain("javascript");
  expect((await fetch(`${base}/admin`, { method: "DELETE" })).status).toBe(405);
});

/** What a browser and a passkey would send. */
function passkey(host = "rossi.example") {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const id = randomBytes(20);
  const text = (buffer: Buffer) => buffer.toString("base64url");
  type Options = { origin?: string; flags?: number; count?: number; extra?: Buffer };
  const signed = (type: string, challenge: string, { origin = address, flags = 0x05, count = 0, extra = Buffer.alloc(0) }: Options) => {
    const counted = Buffer.alloc(4);
    counted.writeUInt32BE(count);
    return {
      client: Buffer.from(JSON.stringify({ type, challenge, origin, crossOrigin: false })),
      data: Buffer.concat([createHash("sha256").update(host).digest(), Buffer.from([flags]), counted, extra]),
    };
  };
  return {
    create(challenge: string, options: Options = {}) {
      const { client, data } = signed("webauthn.create", challenge, { flags: 0x45, extra: Buffer.concat([Buffer.alloc(16), Buffer.from([0, id.length]), id]), ...options });
      return { name: "My <b>key</b>", id: text(id), algorithm: -7, publicKey: text(publicKey.export({ format: "der", type: "spki" })), clientDataJSON: text(client), authenticatorData: text(data) };
    },
    get(challenge: string, options: Options = {}) {
      const { client, data } = signed("webauthn.get", challenge, options);
      return { id: text(id), clientDataJSON: text(client), authenticatorData: text(data), signature: text(sign("sha256", Buffer.concat([data, createHash("sha256").update(client).digest()]), privateKey)) };
    },
  };
}

test("passkeys", async () => {
  const { cookie } = await enter("session", { password: "a good password" }, somebody());
  const toAdd = async () => (await (await post("passkeys/challenge", { now: "a good password" }, { ...cookie, ...somebody() })).json()).challenge as string;
  const toEnter = async () => (await (await post("passkey/challenge", {}, somebody())).json()).challenge as string;
  const key = passkey();
  const add = async (body: object) => (await post("passkeys/add", body, cookie)).status;

  expect((await post("passkeys/challenge", { now: "a good password" }, somebody())).status).toBe(401);
  expect((await post("passkeys/challenge", { now: "not it" }, { ...cookie, ...somebody() })).status, "a session alone isn’t enough").toBe(401);
  expect(await add(key.create("made-up"))).toBe(400);
  expect(await add(key.create(await toEnter())), "a challenge for signing in").toBe(400);
  expect(await add(key.create(await toAdd(), { origin: "https://evil.example" }))).toBe(400);
  expect(await add(key.create(await toAdd(), { flags: 0x41 })), "nobody checked who it was").toBe(400);
  expect(await add({ ...key.create(await toAdd()), id: "b3RoZXI" }), "another id").toBe(400);
  expect(await add({ ...key.create(await toAdd()), algorithm: "constructor" })).toBe(400);
  const challenge = await toAdd();
  expect(await add(key.create(challenge))).toBe(200);
  expect(await add(key.create(challenge)), "the same challenge again").toBe(400);
  expect(await add(key.create(await toAdd())), "the same passkey again").toBe(400);
  expect(await (await open("/admin/security", cookie)).text()).toContain("My &lt;b&gt;key&lt;/b&gt;");
  expect(await (await open()).text()).toContain("Use a passkey");

  const come = async (make: (challenge: string) => object) => enter("passkey", make(await toEnter()), somebody());
  const good = await come((c) => key.get(c, { count: 5 }));
  expect(good.status).toBe(200);
  expect(await isIn(good.cookie)).toBe(true);
  const wrong: Record<string, (challenge: string) => object> = {
    "a copy that counts backwards": (c) => key.get(c, { count: 5 }),
    "another site": (c) => key.get(c, { count: 9, origin: "https://evil.example" }),
    "nobody checked": (c) => key.get(c, { count: 9, flags: 1 }),
    "another key": (c) => ({ ...passkey().get(c, { count: 9 }), id: key.get(c).id }),
    "an unknown key": (c) => passkey().get(c, { count: 9 }),
    "another host": (c) => ({ ...passkey("evil.example").get(c), id: key.get(c).id }),
    "an old challenge": () => key.get(challenge, { count: 9 }),
    "no signature": (c) => ({ ...key.get(c, { count: 9 }), signature: undefined }),
    nonsense: () => ({ id: {}, clientDataJSON: [], authenticatorData: "****" }),
  };
  for (const [what, make] of Object.entries(wrong)) expect((await come(make)).status, what).toBe(401);

  // Somebody who asks for a lot of them doesn't push this one out.
  const kept = await toEnter();
  for (let i = 0; i < 1100; i++) auth.challenge("sign in");
  expect((await enter("passkey", key.get(kept, { count: 15 }), somebody())).status).toBe(200);

  const gone = { id: key.get("").id, now: "a good password" };
  expect((await post("passkeys/remove", gone, somebody())).status).toBe(401);
  expect((await post("passkeys/remove", { id: gone.id }, { ...cookie, ...somebody() })).status, "a session alone isn’t enough").toBe(401);
  expect((await post("passkeys/remove", gone, cookie)).status).toBe(200);
  expect((await post("passkeys/remove", gone, cookie)).status).toBe(404);
  expect((await come((c) => key.get(c, { count: 20 }))).status).toBe(401);
});

test("nobody from before gets in through a gap in a reset", async () => {
  const thief = await enter("session", { password: "a good password" }, somebody());
  const key = passkey();
  const { challenge } = await (await post("passkeys/challenge", { now: "a good password" }, { ...thief.cookie, ...somebody() })).json();
  const reset = enter("setup", { code: newCode(data), password: "after the reset" }, somebody());
  const tries = Array.from({ length: 6 }, () => enter("session", { password: "a good password" }, somebody()));
  const change = post("password", { now: "a good password", password: "the thief’s own" }, { ...thief.cookie, ...somebody() });
  const add = post("passkeys/add", key.create(challenge), thief.cookie);
  const now = await reset;
  const got = await Promise.all(tries);
  await Promise.all([change, add]);
  expect(now.status).toBe(200);
  for (const { cookie } of [thief, ...got]) expect(await isIn(cookie)).toBe(false);
  expect(auth.passkeys()).toEqual([]);
  expect(await auth.isPassword("the thief’s own")).toBe(false);
  expect(await auth.isPassword("after the reset")).toBe(true);

  const changed = await enter("password", { now: "after the reset", password: "a good password" }, { ...now.cookie, ...somebody() });
  expect(changed.status).toBe(200);
  expect(await isIn(now.cookie)).toBe(false);
  expect(await isIn(changed.cookie)).toBe(true);
});

test("guessing stops, also from one house with many addresses", async () => {
  const house = (i: number) => from(`2600:3c00::${i.toString(16)}`);
  for (let i = 1; i < 9; i++) expect((await enter("session", { password: "x" }, house(i))).status).toBe(401);
  expect((await enter("session", { password: "a good password" }, house(99))).status).toBe(429);
  expect(houseOf("2600:3c00:0:1::5")).not.toBe(houseOf("2600:3c00::5"));
  const answers = await Promise.all(Array.from({ length: 30 }, () => enter("session", { password: "wrong" }, somebody())));
  const statuses = new Set(answers.map(({ status }) => status));
  expect(statuses, "a long line of passwords is sent away").toEqual(new Set([401, 503]));
  expect((await enter("session", { password: "a good password" }, somebody())).status, "and ends").toBe(200);
});

test("a busy server costs no tries and no setup code", async () => {
  const flood = () => Array.from({ length: 12 }, () => auth.isPassword("wrong").catch(() => {}));
  const me = somebody();
  const code = newCode(data);
  const busy = flood();
  for (let i = 0; i < 9; i++) expect((await enter("session", { password: "a good password" }, me)).status).toBe(503);
  expect((await enter("setup", { code, password: "after the flood" }, me)).status).toBe(503);
  await Promise.all(busy);
  expect((await enter("session", { password: "a good password" }, me)).status).toBe(200);
  const both = await Promise.all([1, 2].map(() => enter("setup", { code, password: "after the flood" }, somebody())));
  expect(both.map(({ status }) => status).sort(), "one code, one password").toEqual([200, 401]);
});

test("only the proxies may pass it on, and only for our own address", async () => {
  const strict = await serve(["127.0.0.2"], "0.0.0.0");
  const get = (localAddress: string, host: string) =>
    new Promise<string>((done, failed) =>
      plainRequest({ port: (strict.address() as AddressInfo).port, host: "127.0.0.1", localAddress, path: "/admin", headers: { host } }, async (answer) => {
        let text = "";
        for await (const part of answer) text += part;
        done(`${answer.statusCode} ${/rossi\.nz admin/.test(text)}`);
      }).on("error", failed).end());
  expect(await get("127.0.0.2", "rossi.example")).toBe("200 true");
  expect(await get("127.0.0.2", "evil.example")).toBe("404 false");
  expect(await get("127.0.0.3", "rossi.example")).toBe("404 false");
  strict.close();
});
