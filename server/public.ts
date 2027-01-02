// The side visitors see: the finished files, and nothing else.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { type FileHandle, open, readFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { extname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";
import { type OpenDownloads, systemOf } from "./downloads.ts";
import { systems } from "../src/downloads.ts";
import type { openOwner } from "./owner.ts";
import type { Visits } from "./visits.ts";

/** A finished site, and what's already known about its files. */
export type Site = { folder: string; tags: Map<string, string> };

/** Files visitors can get. Anything else looks like it isn't there. */
export const types: Record<string, string> = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".m4a": "audio/mp4",
  ".map": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".otf": "font/otf",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".tsv": "text/tab-separated-values; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".vtt": "text/vtt; charset=utf-8",
  ".wasm": "application/wasm",
  ".webm": "video/webm",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

const always = {
  "content-security-policy": "base-uri 'self'; frame-ancestors 'self'",
  "permissions-policy": "camera=(), geolocation=(), microphone=()",
  "referrer-policy": "strict-origin-when-cross-origin",
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
};

type Found = { path: string; file: FileHandle; size: number };

async function find({ folder }: Site, path: string): Promise<Found | null> {
  if (!types[extname(path)] || path.includes("\0") || path.split("/").some((part) => part.startsWith("."))) return null;
  const file = await open(join(folder, path)).catch(() => null);
  const info = await file?.stat();
  if (file && info?.isFile()) return { path, file, size: info.size };
  await file?.close();
  return null;
}

export async function exists(site: Site, path: string) {
  const found = await find(site, path);
  await found?.file.close();
  return !!found;
}

async function tagOf({ folder, tags }: Site, path: string) {
  let tag = tags.get(path);
  if (!tag) {
    const hash = createHash("sha256");
    await pipeline(createReadStream(join(folder, path)), hash);
    tags.set(path, (tag = `"${hash.digest("base64url").slice(0, 22)}"`));
  }
  return tag;
}

const squeezers = {
  br: (page: Buffer) => promisify(brotliCompress)(page, { params: { [constants.BROTLI_PARAM_QUALITY]: 6, [constants.BROTLI_PARAM_SIZE_HINT]: page.length } }),
  gzip: promisify(gzip) as (page: Buffer) => Promise<Buffer>,
};
/** Pages that were made small already. They go when their site does. */
const squeezed = new WeakMap<Site["tags"], Map<string, Promise<Buffer>>>();
/** The page in a way this browser can unpack, or nothing when it has to go as it is. */
function squeeze({ tags }: Site, tag: string, file: FileHandle, accepted: string | undefined) {
  const how = (["br", "gzip"] as const).find((name) => new RegExp(`\\b${name}\\b(?!\\s*;\\s*q=0(\\.0*)?\\s*(,|$))`).test(accepted ?? ""));
  if (!how) return;
  const kept = squeezed.get(tags) ?? new Map<string, Promise<Buffer>>();
  squeezed.set(tags, kept);
  const key = `${how} ${tag}`;
  const page = kept.get(key) ?? file.readFile().then(squeezers[how]);
  page.catch(() => kept.delete(key));
  kept.set(key, page);
  return { how, page };
}

/** Where the pages of the old rossi.nz are now. */
export const before: Record<string, string> = {
  "/invite": "/archive/invite/",
  "/mine/change_log": "/archive/change-log/",
  "/mine/checkbox": "/archive/checkbox/",
  "/mine/clock": "/archive/clock/",
  "/mine/encryptit": "/archive/encryptit/",
  "/mine/image_styler": "/archive/image-styler/",
  "/mine/mindreader": "/archive/mind-reader/",
  "/mine/multipleWindow3dScene": "/archive/multiple-windows/",
  "/mine/surface": "/archive/surface/",
  "/mine/time_alive": "/archive/time-alive/",
  "/mine/videocompressor": "/archive/video-compressor/",
  "/surf": "/archive/surf/",
};

/** Where an address really lives, if that's somewhere else. Every page has one address. */
async function moved(site: Site, path: string): Promise<string | null> {
  const tidy = path.replace(/\/{2,}/g, "/");
  if (tidy !== path) return tidy;
  const old = before[path.replace(/\/(index\.html)?$/, "")];
  if (old) return old;
  if (path.endsWith("/index.html") && (await exists(site, path))) return path.slice(0, -"index.html".length);
  // Old sites load their files from beside them, so each one is a folder: /archive/clock/.
  if (path.startsWith("/archive/") && path !== "/archive/") {
    return !path.endsWith("/") && (await exists(site, `${path}/index.html`)) ? `${path}/` : null;
  }
  if (path.endsWith(".html")) return !/^(\/fr)?\/(404|500)\.html$/.test(path) && (await exists(site, path)) ? path.slice(0, -".html".length) : null;
  const bare = path.slice(0, -1);
  return path.length > 1 && path.endsWith("/") && (await exists(site, `${bare}.html`)) ? bare : null;
}

async function pageOrFile(site: Site, path: string) {
  // The old home page. It can't move to "/": that address used to move here for good, and a browser that remembers
  // it would go back and forth forever.
  if (path === "/mine" || path === "/mine/") return find(site, "/index.html");
  if (path.endsWith("/")) return path === "/" || path.startsWith("/archive/") ? find(site, `${path}index.html`) : null;
  if (/^(\/fr)?\/(404|500)(\.html)?$/.test(path)) return null;
  return (await find(site, path)) ?? (await find(site, `${path}.html`));
}

/** The same two questions for the site of another project, which is a folder with pages and folders in it. */
async function movedInside(site: Site, name: string, rest: string | undefined): Promise<string | null> {
  if (!rest) return `/${name}/`;
  if (rest.endsWith("/index.html")) return (await exists(site, rest)) ? `/${name}${rest.slice(0, -"index.html".length)}` : null;
  if (rest.endsWith("/")) return !(await exists(site, `${rest}index.html`)) && (await exists(site, `${rest.slice(0, -1)}.html`)) ? `/${name}${rest.slice(0, -1)}` : null;
  const there = (await exists(site, rest)) || (await exists(site, `${rest}.html`));
  return !there && (await exists(site, `${rest}/index.html`)) ? `/${name}${rest}/` : null;
}

const pageInside = async (site: Site, rest: string) =>
  rest.endsWith("/") ? find(site, `${rest}index.html`) : ((await find(site, rest)) ?? (await find(site, `${rest}.html`)));

/** The one part of a file that was asked for. More than one at a time gets the whole file, which is allowed. */
function partOf(header: string | undefined, size: number): { start: number; end: number } | "none" | null {
  const [, from, to] = header?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  if (from === undefined || (!from && !to)) return null;
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (from && to && Number(to) < start) return null;
  return start >= size || (!from && Number(to) === 0) ? "none" : { start, end };
}

const matches = (header: string | undefined, tag: string) =>
  header === "*" || !!header?.split(",").some((one) => one.trim().replace(/^W\//, "") === tag);

/** The site of a project at /<name>/, if there is one. */
export type Inside = (name: string) => Site | undefined;

/** What a page says when it's opened, see src/visits.ts. The answer is the same whether it counts or not. */
async function hear(visits: Visits, request: IncomingMessage) {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of request) {
    size += part.length;
    if (size > 1024) return;
    parts.push(part);
  }
  const from = request.headers["sec-fetch-site"];
  if (from && from !== "same-origin") return;
  try {
    const { path, from } = JSON.parse(Buffer.concat(parts).toString("utf8"));
    if (typeof path === "string") await visits.visit({ path, ...(typeof from === "string" && { from }) }, request.headers, request.socket.remoteAddress ?? "");
  } catch (error) {
    if (!(error instanceof SyntaxError) && !(error instanceof TypeError)) throw error;
  }
}

/** Whether it's the address of a page of the site itself, as people see it. */
export const isPageOf = async (site: Site, path: string) =>
  /^(\/fr)?(\/|(\/[a-z0-9-]+){1,2})?$/.test(path) && path !== "" && !/^(\/fr)?\/(404|500)$/.test(path) && (await exists(site, path === "/" ? "/index.html" : `${path}.html`));

/** The admin pages at /admin, see owner.ts. */
export type Owner = ReturnType<typeof openOwner>;

/** French pages are in a folder of their own, and so are its error pages. */
const folderOf = (path = "") => (/^\/fr(\/|$)/.test(path) ? "/fr" : "");

async function answer(main: Site, inside: Inside, downloads: OpenDownloads | undefined, visits: Visits | undefined, owner: Owner | undefined, request: IncomingMessage, response: ServerResponse) {
  const say = (status: number, text: string, headers = {}) => {
    response.writeHead(status, { ...always, "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache", ...headers });
    response.end(request.method === "HEAD" ? undefined : text);
  };
  if (visits && request.method === "POST" && request.url === "/visit") {
    await hear(visits, request);
    return void response.writeHead(204, { ...always, "cache-control": "no-store", connection: request.complete ? "keep-alive" : "close" }).end();
  }
  const [, room, about] = request.url!.match(/^(\/admin(?:\/[a-z0-9./-]*)?)(?:\?(.*))?$/s) ?? [];
  if (room && (await owner?.(room, about, request, response))) return;
  if (request.method !== "GET" && request.method !== "HEAD") return say(405, "only GET and HEAD work here", { allow: "GET, HEAD" });

  const [asked = "", query] = request.url!.split(/\?(.*)/s) as [string, string?];
  let path: string;
  try {
    path = decodeURIComponent(asked);
  } catch {
    return say(400, "that address can't be read");
  }
  if (!path.startsWith("/")) return say(400, "that address can't be read");

  const [, slug, asData] = path.match(/^\/download\/([a-z0-9-]+)(\.json)?$/) ?? [];
  if (slug && downloads) {
    const agent = request.headers["user-agent"];
    // Each computer gets its own answer, so nothing on the way may keep one.
    if (asData) {
      const all = await downloads.list(slug, agent);
      if (all) return say(200, JSON.stringify(all), { "content-type": types[".json"], "cache-control": "private, max-age=300" });
    } else {
      const wanted = systems.find((system) => system === new URLSearchParams(query).get("for"));
      const to = await downloads.address(slug, agent, wanted);
      if (to && request.method === "GET")
        await visits?.download(slug, /\/releases\/?$/.test(to) ? undefined : (wanted ?? systemOf(agent)), request.headers, request.socket.remoteAddress ?? "");
      if (to) return say(302, "this way", { location: to, "cache-control": "no-store", "x-robots-tag": "noindex" });
    }
  }

  const [, name = "", rest] = path.match(/^\/([^/]+)(\/.*)?$/s) ?? [];
  const theirs = path.includes("//") ? undefined : inside(name);
  const to = theirs ? await movedInside(theirs, name, rest) : await moved(main, path);
  if (to) return say(308, "moved", { location: to.split("/").map(encodeURIComponent).join("/") + (query ? `?${query}` : "") });

  const page = theirs ? await pageInside(theirs, rest!) : await pageOrFile(main, path);
  const lost = page ?? (theirs && (await find(theirs, "/404.html")));
  const site = theirs && lost ? theirs : main;
  const found = lost ?? (await find(main, `${folderOf(path)}/404.html`));
  if (!found) return say(404, "not found");
  const { file, size } = found;
  try {
    const tag = await tagOf(site, found.path);
    const isPage = extname(found.path) === ".html";
    const headers = {
      ...always,
      "content-type": types[extname(found.path)],
      // Cloudflare puts a script of its own in every page, unless it's told to leave them as they are. It doesn't make them small then either.
      "cache-control": page && !theirs && path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : isPage ? "no-cache, no-transform" : "no-cache",
      ...(isPage && { vary: "accept-encoding" }),
      etag: tag,
      // Makes the browser forget that "/" used to move here.
      ...(/^\/mine\/?$/.test(path) && { "clear-site-data": '"cache"' }),
      ...(page && { "accept-ranges": "bytes" }),
    };
    if (page && matches(request.headers["if-none-match"], tag)) return void response.writeHead(304, headers).end();

    const small = isPage && size > 1000 && !request.headers.range && squeeze(site, tag, file, request.headers["accept-encoding"]);
    if (small) {
      const body = await small.page;
      response.writeHead(page ? 200 : 404, { ...headers, "content-encoding": small.how, "content-length": body.length });
      return void response.end(request.method === "HEAD" ? undefined : body);
    }

    const since = request.headers["if-range"];
    const part = page && (!since || since === tag) ? partOf(request.headers.range, size) : null;
    if (part === "none") return say(416, "the file isn't that long", { "content-range": `bytes */${size}` });
    response.writeHead(page ? (part ? 206 : 200) : 404, {
      ...headers,
      "content-length": part ? part.end - part.start + 1 : size,
      ...(part && { "content-range": `bytes ${part.start}-${part.end}/${size}` }),
    });
    if (request.method === "HEAD" || !size) return void response.end();
    await pipeline(file.createReadStream({ ...part, autoClose: false }), response);
  } finally {
    await file.close();
  }
}

export const publicServer = (site: () => Site, inside: Inside = () => undefined, downloads?: OpenDownloads, visits?: Visits, owner?: Owner, broke: (error: unknown, where: string) => void = console.error) =>
  createServer((request, response) => {
    answer(site(), inside, downloads, visits, owner, request, response).catch(async (error) => {
      // A visitor who leaves halfway isn't a problem.
      if (["ERR_STREAM_PREMATURE_CLOSE", "ERR_STREAM_UNABLE_TO_PIPE", "ECONNRESET", "EPIPE"].includes(error.code)) return;
      broke(error, `${request.method} ${request.url!.split("?")[0]}`);
      if (response.headersSent) return response.destroy();
      const page = await readFile(join(site().folder, folderOf(request.url), "500.html")).catch(() => null);
      response.writeHead(500, { ...always, "content-type": page ? types[".html"] : types[".txt"], "cache-control": "no-store" });
      response.end(request.method === "HEAD" ? undefined : (page ?? "something broke"));
    });
  });
