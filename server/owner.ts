// rossi.nz/admin: who came by, for its owner only. It's on the same address as the old sites in /archive and the sites
// of other projects, and their scripts aren't to be trusted here. So no script can read these pages (`isOpened`), frame
// them or hold on to their window, and anything that matters asks for the password again.
import type { IncomingMessage, ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { isIPv6 } from "node:net";
import { type Auth, Busy, type Passkey, sessionLength, shortest } from "./auth.ts";
import { escape, shell, visitsPage } from "./visits-page.ts";
import type { Visits } from "./visits.ts";

const script = readFileSync(new URL("./owner-page.js", import.meta.url), "utf8");

class Wrong extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Lets each visitor try something `most` times per `span`. */
function limit(most: number, span: number) {
  const counts = new Map<string, number>();
  setInterval(() => counts.clear(), span).unref();
  return {
    take(who: string) {
      const count = (counts.get(who) ?? 0) + 1;
      counts.set(who, count);
      return count <= most;
    },
    giveBack: (who: string) => counts.set(who, (counts.get(who) ?? 1) - 1),
    forget: (who: string) => counts.delete(who),
  };
}

/** One house or server has a whole range of IPv6 addresses, so the first half counts as one visitor. */
export function houseOf(ip: string) {
  if (!isIPv6(ip) || ip.includes(".")) return ip;
  const [start = [], end] = ip.toLowerCase().split("%")[0]!.split("::").map((side) => side.split(":").filter(Boolean));
  const parts = end ? [...start, ...Array<string>(8 - start.length - end.length).fill("0"), ...end] : start;
  return parts.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "")).join(":");
}

async function bodyOf(request: IncomingMessage): Promise<Record<string, unknown>> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of request) {
    size += part.length;
    if (size > 20_000) throw new Wrong(413, "That’s too long.");
    parts.push(part);
  }
  try {
    return Object(JSON.parse(Buffer.concat(parts).toString("utf8")));
  } catch {
    throw new Wrong(400, "That isn’t JSON.");
  }
}

const newPassword = `
<label>New password, at least ${shortest} characters<input type="password" name="password" autocomplete="new-password" minlength="${shortest}" maxlength="200" required></label>
<label>New password again<input type="password" name="again" autocomplete="new-password" required></label>`;
// Password managers want to know whose password it is.
const who = `<input class="hide" type="text" name="username" autocomplete="username" value="admin" tabindex="-1" aria-hidden="true" readonly>`;
const said = `<p class="said" role="status"></p>`;

const signIn = ({ ready, passkeys }: { ready: boolean; passkeys: boolean }) => `
<div class="door">
<h1>rossi.nz admin</h1>
<noscript><p>This page needs JavaScript.</p></noscript>
<form data-do="session"${ready ? "" : " hidden"}>
${who}<label>Password<input type="password" name="password" autocomplete="current-password" required></label>
<button class="main">Sign in</button>
${passkeys ? `<button type="button" data-do="passkey" hidden>Use a passkey</button>` : ""}
<button type="button" class="link" data-show="setup">I have a setup code</button>
${said}
</form>
<form data-do="setup"${ready ? " hidden" : ""}>
<p class="soft">${ready ? "A setup code lets you choose a new password. Every device gets signed out, and your passkeys are removed." : "Type the setup code and choose a password."}</p>
${who}<label>Setup code<input class="code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
${newPassword}
<button class="main">Save and sign in</button>
${ready ? `<button type="button" class="link" data-show="session">Back</button>` : ""}
${said}
</form>
</div>`;

const menu = (here: "visits" | "security") => `
<nav class="menu" aria-label="Admin">
<a href="/admin"${here === "visits" ? ' aria-current="page"' : ""}>Visits</a>
<a href="/admin/security"${here === "security" ? ' aria-current="page"' : ""}>Security</a>
<button type="button" data-do="leave">Sign out</button>
</nav>`;

const date = (time: string) => new Intl.DateTimeFormat("en-NZ", { dateStyle: "medium", timeZone: "Pacific/Auckland" }).format(new Date(time));

const security = (passkeys: readonly Passkey[]) => `
${menu("security")}
<h1>Security</h1>
<section><h2>Passkeys</h2>
<p class="soft">Sign in with your face, your fingerprint or the lock of your device, without the password.</p>
<ul class="keys">${passkeys
  .map(({ id, name, added, used }, index) => `<li><p><strong>${escape(name)}</strong><span class="soft">Added ${date(added)}, ${used ? `last used ${date(used)}` : "not used yet"}</span></p>
<button type="button" data-open="remove-${index}" aria-expanded="false" aria-controls="remove-${index}" aria-label="Remove ${escape(name)}">Remove</button>
<form id="remove-${index}" data-do="remove" data-tell="add" hidden>
${who}<input type="hidden" name="id" value="${escape(id)}"><label>Your password, to remove this passkey<input type="password" name="now" autocomplete="current-password" required></label>
<button class="main">Remove the passkey</button>
${said}
</form></li>`)
  .join("")}</ul>
<form data-do="add">
${who}<label>Name of a new passkey<input name="name" maxlength="60" placeholder="iPhone" autocomplete="off" required></label>
<label>Your password<input type="password" name="now" autocomplete="current-password" required></label>
<button class="main">Add a passkey</button>
${said}
</form></section>
<section><h2>Password</h2>
<p class="soft">A new one signs out your other devices.</p>
<form data-do="password">
${who}<label>Password now<input type="password" name="now" autocomplete="current-password" required></label>
${newPassword}
<label class="check"><input type="checkbox" name="passkeys" value="remove"> Remove my passkeys too</label>
<button class="main">Change the password</button>
${said}
</form></section>`;

type Parts = {
  auth: Auth;
  visits: Visits;
  address: string;
  /** The machines that may pass this on, because what those say about who it is gets believed. Empty means everybody. */
  proxies: string[];
  font?: string;
};

/** Answers everything under /admin, or says false when it isn't there for whoever asks. */
export function openOwner({ auth, visits, address, proxies, font }: Parts) {
  const secure = address.startsWith("https:");
  const cookie = secure ? "__Secure-admin" : "admin";
  const guessing = limit(8, 15 * 60 * 1000);
  const asking = limit(60, 15 * 60 * 1000);

  const sessionOf = ({ headers }: IncomingMessage) => auth.session(headers.cookie?.match(new RegExp(`(?:^|; )${cookie}=([\\w-]+)`))?.[1]);
  const visitorOf = ({ headers, socket }: IncomingMessage) => houseOf(String(headers["cf-connecting-ip"] ?? socket.remoteAddress));
  /** Opened as a page by a person. A script on another page of the site says something else here, and can't change that. Without https browsers don't say anything. */
  const isOpened = ({ headers }: IncomingMessage) => headers["sec-fetch-dest"] === "document" || (!secure && !headers["sec-fetch-dest"]);

  const always = {
    "cache-control": "no-store",
    "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    "cross-origin-opener-policy": "same-origin",
    "cross-origin-resource-policy": "same-origin",
    "permissions-policy": "camera=(), geolocation=(), microphone=(), publickey-credentials-get=(self), publickey-credentials-create=(self)",
    "referrer-policy": "same-origin",
    ...(secure && { "strict-transport-security": "max-age=31536000" }),
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "x-robots-tag": "noindex, nofollow",
  };

  const goodPassword = (password: unknown) => {
    if (typeof password !== "string" || password.length < shortest) throw new Wrong(400, `The password needs at least ${shortest} characters.`);
    if (password.length > 200) throw new Wrong(400, "The password can have at most 200 characters.");
    return password;
  };
  /** Counts a try before it's checked, so trying many at the same time doesn't help. */
  async function guess(request: IncomingMessage, right: () => boolean | Promise<boolean>, message: string) {
    const visitor = visitorOf(request);
    if (!guessing.take(visitor)) throw new Wrong(429, "Too many tries. Wait 15 minutes.");
    try {
      if (!(await right())) throw new Wrong(401, message);
    } catch (error) {
      // Nothing was checked, so it wasn't a try.
      if (error instanceof Busy) guessing.giveBack(visitor);
      throw error;
    }
    guessing.forget(visitor);
  }
  const isOwner = (request: IncomingMessage, password: unknown, message: string) =>
    guess(request, () => typeof password === "string" && password.length <= 200 && auth.isPassword(password), message);

  /** What the page asks for. Gives back the answer, and a token when somebody came in. */
  async function act(request: IncomingMessage, what: string): Promise<{ say?: unknown; enter?: string; leave?: true }> {
    const { "sec-fetch-site": site, origin } = request.headers;
    if ((site && site !== "same-origin") || (origin && origin !== address)) throw new Wrong(403, "Only the admin page can do that.");
    // Another site can't send this type without asking first.
    if (!request.headers["content-type"]?.startsWith("application/json")) throw new Wrong(415, "That isn’t JSON.");
    const body = await bodyOf(request);

    if (what === "setup") {
      const password = goodPassword(body.password);
      const { code } = body;
      const wrong = "That code isn’t right, or it was used or is too old.";
      await guess(request, () => auth.isCode(code), wrong);
      const putInPlace = await auth.preparePassword(password);
      // Used up only now, so a server that's too busy for the password doesn't cost the code.
      if (!auth.useCode(code)) throw new Wrong(401, wrong);
      putInPlace({ keepPasskeys: false });
      return { enter: auth.newSession() };
    }
    if (what === "session") {
      await isOwner(request, body.password, "That isn’t the password.");
      return { enter: auth.newSession() };
    }
    if (what === "passkey/challenge") {
      if (!asking.take(visitorOf(request))) throw new Wrong(429, "Too many tries. Wait 15 minutes.");
      return { say: { challenge: auth.challenge("sign in"), host: auth.host } };
    }
    if (what === "passkey") {
      await guess(request, () => auth.isPasskey(body), "That passkey doesn’t work here.");
      return { enter: auth.newSession() };
    }

    // Everything from here on is only for who is in. Asked again after everything that takes time, because the session may have been ended by then.
    const stillIn = () => {
      const session = sessionOf(request);
      if (!session) throw new Wrong(401, "You were signed out. Load the page again.");
      return session;
    };
    const session = stillIn();
    if (what === "leave") {
      auth.endSession(session);
      return { leave: true };
    }
    if (what === "password") {
      const password = goodPassword(body.password);
      await isOwner(request, body.now, "That isn’t your password.");
      const putInPlace = await auth.preparePassword(password);
      stillIn();
      putInPlace({ keepPasskeys: body.passkeys !== "remove" });
      return { enter: auth.newSession() };
    }
    if (what === "passkeys/challenge") {
      // A passkey stays after the session ends, so it takes more than a session to add one.
      await isOwner(request, body.now, "That isn’t your password.");
      stillIn();
      return { say: { challenge: auth.challenge(`add ${session}`), host: auth.host, have: auth.passkeys().map(({ id }) => id) } };
    }
    if (what === "passkeys/add") {
      const { name, ...answer } = body;
      if (typeof name !== "string" || !name.trim() || name.length > 60) throw new Wrong(400, "Give the passkey a name of at most 60 characters.");
      if (!auth.addPasskey(session, name.trim(), answer)) throw new Wrong(400, "That passkey couldn’t be added. Try again.");
      return {};
    }
    if (what === "passkeys/remove") {
      await isOwner(request, body.now, "That isn’t your password.");
      stillIn();
      if (!auth.removePasskey(body.id)) throw new Wrong(404, "That passkey is gone already.");
      return {};
    }
    throw new Wrong(404, "There’s nothing here.");
  }

  return async function answer(path: string, query: string | undefined, request: IncomingMessage, response: ServerResponse): Promise<boolean> {
    if (proxies.length) {
      const from = request.socket.remoteAddress?.replace(/^::ffff:/, "") ?? "";
      if (!proxies.includes(from) || request.headers.host !== new URL(address).host) return false;
    }
    const send = (status: number, type: string, text: string, headers = {}) =>
      void response.writeHead(status, { ...always, "content-type": `${type}; charset=utf-8`, ...headers }).end(request.method === "HEAD" ? undefined : text);

    if (request.method === "POST") {
      try {
        const { say = {}, enter, leave } = await act(request, path.slice("/admin/".length));
        const setting = (value: string, age: number) => ({ "set-cookie": `${cookie}=${value}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? "; Secure" : ""}` });
        send(200, "application/json", JSON.stringify(say), enter ? setting(enter, sessionLength / 1000) : leave ? setting("", 0) : {});
      } catch (error) {
        const known = error instanceof Busy ? new Wrong(503, "A lot of people are trying to sign in. Use a passkey, or try again in a bit.") : error;
        if (!(known instanceof Wrong)) throw error;
        send(known.status, "application/json", JSON.stringify({ error: known.message }), { connection: request.complete ? "keep-alive" : "close" });
      }
      return true;
    }
    if (request.method !== "GET" && request.method !== "HEAD") return false;

    if (path === "/admin/page.js") return (send(200, "text/javascript", script), true);
    if (path === "/admin/") return (send(308, "text/plain", "moved", { location: "/admin" }), true);
    if (path !== "/admin" && path !== "/admin/security") return false;
    const page = (title: string, body: string) => send(200, "text/html", shell({ title, body, font, script: "/admin/page.js" }));
    if (!isOpened(request) || !sessionOf(request)) {
      if (path !== "/admin") send(303, "text/plain", "sign in first", { location: "/admin" });
      else page("rossi.nz admin", signIn({ ready: auth.ready(), passkeys: auth.passkeys().length > 0 }));
    } else if (path === "/admin/security") page("Security", security(auth.passkeys()));
    else page("Visits to rossi.nz", menu("visits") + (await visitsPage(visits, Number(new URLSearchParams(query).get("days")), "/admin")));
    return true;
  };
}
