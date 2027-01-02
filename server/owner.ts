// rossi.nz/admin, for its owner only. What the pages look like is in admin-pages.ts. It's on the same address as the old sites in /archive and the sites
// of other projects, and their scripts aren't to be trusted here. So no script can read these pages (`isOpened`), frame
// them or hold on to their window, and anything that matters asks for the password again.
import type { IncomingMessage, ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { isIPv6 } from "node:net";
import * as pages from "./admin-pages.ts";
import { Busy, sessionLength, shortest, type Who } from "./auth.ts";
import { browserOf, deviceOf } from "./device.ts";
import { shell } from "./page-parts.ts";
import { isUncounted, uncounted } from "./visits.ts";
import { visitsPage } from "./visits-page.ts";

const titles = {
  "/admin": "Overview",
  "/admin/visits": "Visits",
  "/admin/projects": "Projects",
  "/admin/changes": "Changes",
  "/admin/server": "Server",
  "/admin/settings": "Settings",
};
type Section = keyof typeof titles;
const countries = new Intl.DisplayNames("en-NZ", { type: "region" });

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

type Parts = pages.Parts & {
  address: string;
  /** The machines that may pass this on, because what those say about who it is gets believed. Empty means everybody. */
  proxies: string[];
  font?: string;
  /** The <link>s to the icons of the site. */
  icons?: string;
};

/** Answers everything under /admin, or says false when it isn't there for whoever asks. */
export function openOwner({ proxies, font, icons, ...parts }: Parts) {
  const { address } = parts;
  const { auth, visits } = parts;
  const secure = address.startsWith("https:");
  const cookie = secure ? "__Secure-admin" : "admin";
  const guessing = limit(8, 15 * 60 * 1000);
  const asking = limit(60, 15 * 60 * 1000);

  const sessionOf = ({ headers }: IncomingMessage) => auth.session(headers.cookie?.match(new RegExp(`(?:^|; )${cookie}=([\\w-]+)`))?.[1]);
  const visitorOf = ({ headers, socket }: IncomingMessage) => houseOf(String(headers["cf-connecting-ip"] ?? socket.remoteAddress));
  const whoOf = ({ headers }: IncomingMessage): Who => {
    const agent = headers["user-agent"];
    const country = String(headers["cf-ipcountry"] ?? "");
    return { on: `${browserOf(agent)} on ${deviceOf(agent)}`, country: /^[A-Z]{2}$/.test(country) && country !== "XX" ? (countries.of(country) ?? country) : "" };
  };
  /** Opened as a page by a person. A script on another page of the site says something else here, and can't change that. Without https browsers don't say anything. */
  const isOpened = ({ headers }: IncomingMessage) => headers["sec-fetch-dest"] === "document" || (!secure && !headers["sec-fetch-dest"]);

  const always = {
    "cache-control": "no-store",
    "content-security-policy": "default-src 'none'; script-src 'self'; img-src 'self'; style-src 'unsafe-inline'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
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
      if (!(await right())) {
        auth.noteWrong();
        throw new Wrong(401, message);
      }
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
  async function act(request: IncomingMessage, what: string): Promise<{ say?: unknown; enter?: string; leave?: true; count?: boolean }> {
    const { "sec-fetch-site": site, origin } = request.headers;
    if ((site && site !== "same-origin") || (origin && origin !== address)) throw new Wrong(403, "Only the admin page can do that.");
    // Another site can't send this type without asking first.
    if (!request.headers["content-type"]?.startsWith("application/json")) throw new Wrong(415, "That isn’t JSON.");
    const body = await bodyOf(request);
    const who = whoOf(request);
    const enter = (how: string) => {
      const token = auth.newSession(who);
      auth.note(how, who);
      return { enter: token };
    };

    if (what === "setup") {
      const password = goodPassword(body.password);
      const { code } = body;
      const wrong = "That code isn’t right, or it was used or is too old.";
      await guess(request, () => auth.isCode(code), wrong);
      const putInPlace = await auth.preparePassword(password);
      // Used up only now, so a server that's too busy for the password doesn't cost the code.
      if (!auth.useCode(code)) throw new Wrong(401, wrong);
      putInPlace({ keepPasskeys: false });
      return enter("Chose a password with a setup code");
    }
    if (what === "session") {
      await isOwner(request, body.password, "That isn’t the password.");
      return enter("Signed in with the password");
    }
    if (what === "passkey/challenge") {
      if (!asking.take(visitorOf(request))) throw new Wrong(429, "Too many tries. Wait 15 minutes.");
      return { say: { challenge: auth.challenge("sign in"), host: auth.host } };
    }
    if (what === "passkey") {
      await guess(request, () => auth.isPasskey(body), "That passkey doesn’t work here.");
      return enter("Signed in with a passkey");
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
      return enter(body.passkeys === "remove" ? "Changed the password and removed the passkeys" : "Changed the password");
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
      auth.note(`Added the passkey ${name.trim()}`, who);
      return {};
    }
    if (what === "passkeys/remove") {
      await isOwner(request, body.now, "That isn’t your password.");
      stillIn();
      const name = auth.passkeys().find(({ id }) => id === body.id)?.name;
      if (!auth.removePasskey(body.id)) throw new Wrong(404, "That passkey is gone already.");
      auth.note(`Removed the passkey ${name}`, who);
      return {};
    }
    if (what === "devices/leave") {
      const other = auth.sessions().find(({ id }) => id !== session && id.slice(0, 16) === body.with);
      if (!other) throw new Wrong(404, "That device is signed out already.");
      auth.endSession(other.id);
      auth.note(`Signed out ${other.on || "a device"}`, who);
      return {};
    }
    if (what === "devices/others") {
      auth.endOthers(session);
      auth.note("Signed out the other devices", who);
      return {};
    }
    if (what === "uncounted") return { count: body.with !== "on" };
    throw new Wrong(404, "There’s nothing here.");
  }

  type Asked = { request: IncomingMessage; session: string; asked: URLSearchParams };
  const inside: Record<Section, (what: Asked) => string | Promise<string>> = {
    "/admin": () => pages.overview(parts),
    "/admin/visits": ({ asked }) => visitsPage(visits, asked, "/admin/visits"),
    "/admin/projects": ({ asked }) => pages.projectsPage(parts, asked),
    "/admin/changes": () => pages.changesPage(parts),
    "/admin/server": () => pages.serverPage(parts),
    "/admin/settings": ({ request, session }) => pages.settingsPage(auth, session, isUncounted(request.headers)),
  };

  return async function answer(path: string, query: string | undefined, request: IncomingMessage, response: ServerResponse): Promise<boolean> {
    if (proxies.length) {
      const from = request.socket.remoteAddress?.replace(/^::ffff:/, "") ?? "";
      if (!proxies.includes(from) || request.headers.host !== new URL(address).host) return false;
    }
    const send = (status: number, type: string, text: string, headers = {}) =>
      void response.writeHead(status, { ...always, "content-type": `${type}; charset=utf-8`, ...headers }).end(request.method === "HEAD" ? undefined : text);

    if (request.method === "POST") {
      try {
        const { say = {}, enter, leave, count } = await act(request, path.slice("/admin/".length));
        const end = `HttpOnly; SameSite=Strict${secure ? "; Secure" : ""}`;
        const set =
          enter !== undefined
            ? `${cookie}=${enter}; Path=/admin; Max-Age=${sessionLength / 1000}; ${end}`
            : leave
              ? `${cookie}=; Path=/admin; Max-Age=0; ${end}`
              : // For the whole site, because that's where the visits are. As long as browsers allow.
                count !== undefined && `${uncounted}=${count ? "" : 1}; Path=/; Max-Age=${count ? 0 : 400 * 24 * 60 * 60}; ${end}`;
        send(200, "application/json", JSON.stringify(say), set ? { "set-cookie": set } : {});
      } catch (error) {
        const known = error instanceof Busy ? new Wrong(503, "A lot of people are trying to sign in. Use a passkey, or try again in a bit.") : error;
        if (!(known instanceof Wrong)) throw error;
        send(known.status, "application/json", JSON.stringify({ error: known.message }), { connection: request.complete ? "keep-alive" : "close" });
      }
      return true;
    }
    if (request.method !== "GET" && request.method !== "HEAD") return false;

    if (path === "/admin/page.js") return (send(200, "text/javascript", script), true);
    if (path.length > "/admin".length && path.endsWith("/")) return (send(308, "text/plain", "moved", { location: path.replace(/\/+$/, "") }), true);
    if (path === "/admin/security") return (send(308, "text/plain", "moved", { location: "/admin/settings" }), true);
    const [, slug] = path.match(/^\/admin\/projects\/([a-z0-9-]+)$/) ?? [];
    const section = slug ? "/admin/projects" : path;
    if (!(section in titles)) return false;

    const page = (title: string, body: string) => send(200, "text/html", shell({ title, body, font, icons, script: "/admin/page.js" }));
    const session = isOpened(request) && sessionOf(request);
    if (!session) {
      if (path !== "/admin") send(303, "text/plain", "sign in first", { location: "/admin" });
      else page("rossi.nz admin", pages.signIn({ ready: auth.ready(), passkeys: auth.passkeys().length > 0 }));
      return true;
    }
    auth.touch(session, whoOf(request));
    const asked = new URLSearchParams(query);
    const body = slug ? await pages.projectPage(parts, slug, asked) : await inside[section as Section]({ request, session, asked });
    if (body === undefined) return false;
    page(`${titles[section as Section]}, rossi.nz admin`, pages.menu(section) + body);
    return true;
  };
}
