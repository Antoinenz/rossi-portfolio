import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { type IncomingHttpHeaders, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { brotliDecompressSync, gunzipSync } from "node:zlib";
import { publicServer } from "./public.ts";

const files = {
  "site/index.html": "home",
  "site/404.html": "lost",
  "site/500.html": "broken",
  "site/projects.html": "list",
  "site/projects/fidget.html": "fidget",
  "site/archive.html": "old things",
  "site/archive/clock/index.html": "clock",
  "site/archive/clock/more.html": "more clock",
  "site/archive/clock/style.css": "a{}",
  "site/assets/main-a1b2.js": "1",
  "site/long.html": "a long page ".repeat(500),
  "site/film.mp4": "0123456789",
  "site/.hidden.txt": "hidden",
  "site/notes.private": "no type",
  "secret.json": "{}",
};

let folder: string;
let server: Server;
beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "rossi-public-"));
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(folder, path, ".."), { recursive: true });
    await writeFile(join(folder, path), text);
  }
  const site = { folder: join(folder, "site"), tags: new Map() };
  await new Promise<void>((done) => (server = publicServer(() => site)).listen(0, "127.0.0.1", done));
});
afterAll(async () => {
  server.close();
  await rm(folder, { recursive: true });
});

type Answer = { status: number; headers: IncomingHttpHeaders; text: string };
/** Sends the address as it is. fetch would tidy it up first. */
const ask = (path: string, headers = {}, method = "GET") =>
  new Promise<Answer>((done, failed) => {
    const { port } = server.address() as AddressInfo;
    request({ host: "127.0.0.1", port, path, method, headers, agent: false }, (answer) => {
      let text = "";
      answer.on("data", (part) => (text += part)).on("end", () => done({ status: answer.statusCode!, headers: answer.headers, text }));
    })
      .on("error", failed)
      .end();
  });

test.each([
  ["/", "home"],
  ["/mine", "home"],
  ["/mine/", "home"],
  ["/?from=cv", "home"],
  ["/projects", "list"],
  ["/projects/fidget", "fidget"],
  ["/archive", "old things"],
  ["/archive/clock/", "clock"],
  ["/archive/clock/more.html", "more clock"],
])("%s is a page", async (path, text) => {
  expect(await ask(path)).toMatchObject({ status: 200, text, headers: { "content-type": "text/html; charset=utf-8" } });
});

test("the old home page makes a browser forget the old redirect, other pages don't", async () => {
  expect((await ask("/mine")).headers["clear-site-data"]).toBe('"cache"');
  expect((await ask("/")).headers["clear-site-data"]).toBeUndefined();
});

test.each([
  ["/index.html", "/"],
  ["/projects/", "/projects"],
  ["/projects.html", "/projects"],
  ["/projects/fidget.html?a=b", "/projects/fidget?a=b"],
  ["//projects", "/projects"],
  ["//evil.example//", "/evil.example/"],
  ["/archive/", "/archive"],
  ["/mine/clock", "/archive/clock/"],
  ["/mine/clock/", "/archive/clock/"],
  ["/mine/time_alive/index.html", "/archive/time-alive/"],
  ["/surf/", "/archive/surf/"],
  ["/archive/clock", "/archive/clock/"],
  ["/archive/clock/index.html", "/archive/clock/"],
])("%s moves to %s", async (path, location) => {
  expect(await ask(path)).toMatchObject({ status: 308, headers: { location } });
});

test.each([
  ["/nope", "/nope/", "/404.html", "/404", "/projects/nope", "/assets/nope.js", "/archive/nope/", "/mcp", "/mine/nope"],
  ["/.hidden.txt", "/notes.private", "/../secret.json", "/%2e%2e/secret.json", "/..%2fsecret.json", "/assets/..%2f..%2fsecret.json", "/a%00.html"],
].flat())("%s isn't there", async (path) => {
  const { status, text, headers } = await ask(path);
  expect({ status, text }).toEqual({ status: 404, text: "lost" });
  expect(headers["cache-control"]).toBe("no-cache, no-transform");
});

test("only what has its contents in its name is kept for good", async () => {
  expect((await ask("/assets/main-a1b2.js")).headers["cache-control"]).toBe("public, max-age=31536000, immutable");
  const { headers } = await ask("/projects");
  expect(headers["cache-control"]).toBe("no-cache, no-transform");
  expect(await ask("/projects", { "if-none-match": headers.etag })).toMatchObject({ status: 304, text: "" });
  // Cloudflare makes it a weak one when it compresses.
  expect(await ask("/projects", { "if-none-match": `"other", W/${headers.etag}` })).toMatchObject({ status: 304 });
  expect(await ask("/projects", { "if-none-match": '"other"' })).toMatchObject({ status: 200, text: "list" });
});

test.each([
  ["bytes=2-4", 206, "234", "bytes 2-4/10"],
  ["bytes=7-", 206, "789", "bytes 7-9/10"],
  ["bytes=-2", 206, "89", "bytes 8-9/10"],
  ["bytes=5-500", 206, "56789", "bytes 5-9/10"],
  ["bytes=-500", 206, "0123456789", "bytes 0-9/10"],
  ["bytes=0-1,4-5", 200, "0123456789", undefined],
  ["bytes=4-2", 200, "0123456789", undefined],
  ["bytes=10-", 416, "the file isn't that long", "bytes */10"],
])("sends the part of a film that %s asks for", async (range, status, text, part) => {
  const answer = await ask("/film.mp4", { range });
  expect(answer).toMatchObject({ status, text });
  expect(answer.headers["content-range"]).toBe(part);
});

test("a part of a film that has changed since is sent whole", async () => {
  const { etag } = (await ask("/film.mp4")).headers;
  expect((await ask("/film.mp4", { range: "bytes=0-1", "if-range": etag })).status).toBe(206);
  expect((await ask("/film.mp4", { range: "bytes=0-1", "if-range": '"old"' })).status).toBe(200);
});

test("HEAD sends everything but the file, and nothing else is possible", async () => {
  expect(await ask("/film.mp4", {}, "HEAD")).toMatchObject({ status: 200, text: "", headers: { "content-length": "10", "content-type": "video/mp4" } });
  expect(await ask("/nope", {}, "HEAD")).toMatchObject({ status: 404, text: "" });
  for (const method of ["POST", "PUT", "DELETE", "OPTIONS"])
    expect(await ask("/", {}, method)).toMatchObject({ status: 405, headers: { allow: "GET, HEAD" } });
  expect((await ask("/%zz")).status).toBe(400);
});

test("says so on a page of its own when the server trips", async () => {
  const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
  const broken = publicServer(() => ({ folder: join(folder, "site"), tags: null as never }));
  await new Promise<void>((done) => broken.listen(0, "127.0.0.1", done));
  const answer = await fetch(`http://127.0.0.1:${(broken.address() as AddressInfo).port}/projects`);
  expect([answer.status, answer.headers.get("cache-control"), await answer.text()]).toEqual([500, "no-store", "broken"]);
  expect(quiet).toHaveBeenCalledOnce();
  broken.close();
  quiet.mockRestore();
  expect(await ask("/500")).toMatchObject({ status: 404, text: "lost" });
});

test("every answer says how careful a browser has to be", async () => {
  for (const path of ["/", "/nope", "/projects/", "/film.mp4"])
    expect((await ask(path)).headers).toMatchObject({
      "x-content-type-options": "nosniff",
      "content-security-policy": expect.stringContaining("frame-ancestors 'self'"),
      "referrer-policy": "strict-origin-when-cross-origin",
    });
});

test("somebody who leaves before the answer isn't an error", async () => {
  const errors: unknown[] = [];
  let left = () => {};
  const gone = new Promise<void>((done) => (left = done));
  const server = publicServer(
    () => ({ folder: join(folder, "site"), tags: new Map() as never }),
    () => undefined,
    undefined,
    undefined,
    undefined,
    (error) => void errors.push(error),
  );
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  server.prependListener("request", (_, response) => {
    response.on("close", left);
    response.destroy();
  });
  await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/projects`).catch(() => {});
  await gone;
  await new Promise((done) => setTimeout(done, 100));
  expect(errors).toEqual([]);
  server.close();
});

test.each([
  ["gzip, br", "br", brotliDecompressSync],
  ["gzip", "gzip", gunzipSync],
  ["br;q=0, gzip;q=0.5", "gzip", gunzipSync],
])("a page is made small for a browser that takes %s", async (accepted, how, unpack) => {
  const get = (method = "GET") =>
    new Promise<{ headers: IncomingHttpHeaders; body: Buffer }>((done, failed) =>
      request({ host: "127.0.0.1", port: (server.address() as AddressInfo).port, path: "/long", method, headers: { "accept-encoding": accepted }, agent: false }, (answer) => {
        const parts: Buffer[] = [];
        answer.on("data", (part) => parts.push(part)).on("end", () => done({ headers: answer.headers, body: Buffer.concat(parts) }));
      })
        .on("error", failed)
        .end(),
    );
  for (const { headers, body } of [await get(), await get()]) {
    expect(headers).toMatchObject({ "content-encoding": how, vary: "accept-encoding", "content-length": String(body.length), "cache-control": "no-cache, no-transform" });
    expect(unpack(body).toString()).toBe(files["site/long.html"]);
  }
  expect(await get("HEAD")).toMatchObject({ headers: { "content-encoding": how }, body: Buffer.alloc(0) });
});

test("a page goes as it is to everybody else, and so does everything that isn't a page", async () => {
  for (const headers of [{}, { "accept-encoding": "identity" }, { "accept-encoding": "br;q=0" }]) expect((await ask("/long", headers)).headers["content-encoding"]).toBeUndefined();
  expect((await ask("/film.mp4", { "accept-encoding": "br" })).headers).toMatchObject({ "content-length": "10", "cache-control": "no-cache" });
  expect(await ask("/long", { "accept-encoding": "br", range: "bytes=0-5" })).toMatchObject({ status: 206, text: "a long" });
});
