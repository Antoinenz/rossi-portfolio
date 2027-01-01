// The side visitors see: the finished files, and nothing else.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { type FileHandle, open } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { extname, join } from "node:path";
import { pipeline } from "node:stream/promises";

/** A finished site, and what's already known about its files. */
export type Site = { folder: string; tags: Map<string, string> };

const types: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".otf": "font/otf",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".tsv": "text/tab-separated-values; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".webm": "video/webm",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

const always = {
  "content-security-policy": "base-uri 'self'; frame-ancestors 'self'",
  "permissions-policy": "camera=(), geolocation=(), microphone=()",
  "referrer-policy": "strict-origin-when-cross-origin",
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

async function exists(site: Site, path: string) {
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

/** Where the pages of the old rossi.nz are now. */
const before: Record<string, string> = {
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
  if (path.endsWith(".html")) return path !== "/404.html" && (await exists(site, path)) ? path.slice(0, -".html".length) : null;
  const bare = path.slice(0, -1);
  return path.length > 1 && path.endsWith("/") && (await exists(site, `${bare}.html`)) ? bare : null;
}

async function pageOrFile(site: Site, path: string) {
  // The old home page. It can't move to "/": that address used to move here for good, and a browser that remembers
  // it would go back and forth forever.
  if (path === "/mine" || path === "/mine/") return find(site, "/index.html");
  if (path.endsWith("/")) return path === "/" || path.startsWith("/archive/") ? find(site, `${path}index.html`) : null;
  if (path === "/404" || path === "/404.html") return null;
  return (await find(site, path)) ?? (await find(site, `${path}.html`));
}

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

async function answer(site: Site, request: IncomingMessage, response: ServerResponse) {
  const say = (status: number, text: string, headers = {}) => {
    response.writeHead(status, { ...always, "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache", ...headers });
    response.end(request.method === "HEAD" ? undefined : text);
  };
  if (request.method !== "GET" && request.method !== "HEAD") return say(405, "only GET and HEAD work here", { allow: "GET, HEAD" });

  const [asked = "", query] = request.url!.split(/\?(.*)/s) as [string, string?];
  let path: string;
  try {
    path = decodeURIComponent(asked);
  } catch {
    return say(400, "that address can't be read");
  }
  if (!path.startsWith("/")) return say(400, "that address can't be read");

  const to = await moved(site, path);
  if (to) return say(308, "moved", { location: to.split("/").map(encodeURIComponent).join("/") + (query ? `?${query}` : "") });

  const page = await pageOrFile(site, path);
  const found = page ?? (await find(site, "/404.html"));
  if (!found) return say(404, "not found");
  const { file, size } = found;
  try {
    const tag = await tagOf(site, found.path);
    const headers = {
      ...always,
      "content-type": types[extname(found.path)],
      "cache-control": page && path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      etag: tag,
      ...(page && { "accept-ranges": "bytes" }),
    };
    if (page && matches(request.headers["if-none-match"], tag)) return void response.writeHead(304, headers).end();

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

export const publicServer = (site: () => Site) =>
  createServer((request, response) => {
    answer(site(), request, response).catch((error) => {
      // A visitor who leaves halfway isn't a problem.
      if (error.code === "ERR_STREAM_PREMATURE_CLOSE") return;
      console.error(error);
      if (response.headersSent) return response.destroy();
      response.writeHead(500, { ...always, "content-type": "text/plain; charset=utf-8" });
      response.end("something broke");
    });
  });
