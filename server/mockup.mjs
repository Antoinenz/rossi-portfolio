// Serves a built mock-up and keeps the notes left on it in notes/notes.json.
// SITE_DIR and NOTES_DIR point it at another mock-up.
// Only for review on the tailnet: the real site is plain static files.
import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(process.env.SITE_DIR ?? fileURLToPath(new URL("../dist", import.meta.url)));
const notesDir = process.env.NOTES_DIR ?? fileURLToPath(new URL("../notes", import.meta.url));
const notesFile = join(notesDir, "notes.json");
const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? 5230);

const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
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
  ".gif": "image/gif",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

const readNotes = async () => {
  try {
    return JSON.parse(await readFile(notesFile, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
};

// One write at a time, and never a half-written file.
let queue = Promise.resolve();
const changeNotes = (change) => {
  const next = queue.then(async () => {
    const notes = change(await readNotes());
    await mkdir(notesDir, { recursive: true });
    await writeFile(`${notesFile}.tmp`, `${JSON.stringify(notes, null, 2)}\n`);
    await rename(`${notesFile}.tmp`, notesFile);
    return notes;
  });
  queue = next.catch(() => {});
  return next;
};

const body = async (request) => {
  let text = "";
  for await (const part of request) {
    text += part;
    if (text.length > 20_000) throw Object.assign(new Error("too long"), { status: 413 });
  }
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error("not json"), { status: 400 });
  }
};

const words = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const fraction = (value) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0.5);

const json = (response, status, data) => {
  response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  response.end(JSON.stringify(data));
};

const api = async (request, response, path) => {
  if (path === "/api/notes" && request.method === "GET") return json(response, 200, await readNotes());
  if (path === "/api/notes" && request.method === "POST") {
    const sent = await body(request);
    const text = words(sent.text, 4000);
    if (!text) return json(response, 400, { error: "empty note" });
    const note = {
      id: randomUUID(),
      at: new Date().toISOString(),
      text,
      where: words(sent.where, 300),
      about: words(sent.about, 160),
      x: fraction(sent.x),
      y: fraction(sent.y),
      sky: ["day", "night"].includes(sent.sky) ? sent.sky : "",
      screen: words(sent.screen, 20),
      page: words(sent.page, 200),
    };
    return json(response, 201, (await changeNotes((notes) => [...notes, note])).at(-1));
  }
  const id = path.match(/^\/api\/notes\/([0-9a-f-]{36})$/)?.[1];
  if (id && request.method === "DELETE") {
    await changeNotes((notes) => notes.filter((note) => note.id !== id));
    return json(response, 200, { ok: true });
  }
  return json(response, 404, { error: "no such thing" });
};

const find = async (path) => {
  const wanted = normalize(join(root, path));
  const info = wanted.startsWith(root + sep) ? await stat(wanted).catch(() => null) : null;
  return info?.isFile() && types[extname(wanted)] ? { wanted, info } : null;
};

const file = async (request, response, path) => {
  const moved = (to) => {
    response.writeHead(308, { location: encodeURI(to) });
    response.end();
  };
  // Old sites load their files from beside them, so each one lives in a folder: /archive/clock/.
  const old = path.startsWith("/archive/") && path !== "/archive/";
  const folder = old ? await find(`${path}/index.html`) : null;
  if (folder && !path.endsWith("/")) return moved(`${path}/`);
  // /projects is projects.html, and has one address only.
  if (!folder && path.length > 1 && path.endsWith("/")) return moved(path.replace(/\/+$/, "").replace(/^\/+/, "/") || "/");
  const page = path === "/" ? "/index" : path;
  const found = folder ?? (await find(path)) ?? (await find(`${page}.html`));
  const lost = found ? null : await find("/404.html");
  if (!found && !lost) {
    response.writeHead(404, { "content-type": "text/plain" });
    return response.end("not found");
  }
  const { wanted, info } = found ?? lost;
  response.writeHead(found ? 200 : 404, {
    "content-type": types[extname(wanted)],
    "content-length": info.size,
    "cache-control": path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
    "last-modified": info.mtime.toUTCString(),
    "x-robots-tag": "noindex",
  });
  if (request.method === "HEAD") return response.end();
  createReadStream(wanted).pipe(response);
};

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, "http://mockup").pathname);
    // The real site knows the releases.
    if (path.startsWith("/download/")) {
      const real = await fetch(`https://rossi.nz${request.url}`, { redirect: "manual", headers: { "user-agent": request.headers["user-agent"] ?? "" } });
      const to = real.headers.get("location");
      response.writeHead(real.status, { "content-type": real.headers.get("content-type") ?? "text/plain", ...(to && { location: to }) });
      return response.end(Buffer.from(await real.arrayBuffer()));
    }
    if (path.startsWith("/api/")) return await api(request, response, path);
    if (request.method !== "GET" && request.method !== "HEAD") return json(response, 405, { error: "no" });
    return await file(request, response, path);
  } catch (error) {
    if (!error.status) console.error(error);
    json(response, error.status ?? 500, { error: error.status ? error.message : "something broke" });
  }
}).listen(port, host, () => console.log(`mock-up on http://${host}:${port}`));
