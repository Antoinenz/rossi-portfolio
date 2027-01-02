import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { buffer } from "node:stream/consumers";
import { promisify } from "node:util";
import { afterAll, beforeAll, expect, test } from "vitest";
import type { Project } from "../src/projects.ts";
import { elsewhere, type HostedSites, most, openHosted } from "./hosted.ts";
import { publicServer } from "./public.ts";

let folder: string;
let sites: HostedSites;
let server: Server;
let changes = 0;

const open = () =>
  openHosted({
    data: join(folder, "data"),
    drafts: join(folder, "drafts"),
    taken: async (path) => ["/share.jpg", "/film"].includes(path),
    changed: async () => void changes++,
  });

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "rossi-hosted-"));
  await mkdir(join(folder, "drafts"));
  await mkdir(join(folder, "main/archive"), { recursive: true });
  for (const [path, text] of [["index.html", "home"], ["404.html", "lost"], ["film.html", "film"]]) await writeFile(join(folder, "main", path!), text!);
  sites = await open();
  const main = { folder: join(folder, "main"), tags: new Map() };
  await new Promise<void>((done) => (server = publicServer(() => main, (name) => sites.find(name))).listen(0, "127.0.0.1", done));
});
afterAll(async () => {
  server.close();
  await rm(folder, { recursive: true });
});

let packs = 0;
/** A .tar.gz of these files, made the way the docs say. */
async function pack(files: Record<string, string | { link: string }>) {
  const from = join(folder, `pack-${packs++}`);
  for (const [path, what] of Object.entries(files)) {
    await mkdir(join(from, path, ".."), { recursive: true });
    if (typeof what === "string") await writeFile(join(from, path), what);
    else await symlink(what.link, join(from, path));
  }
  const { stdout } = await promisify(execFile)("tar", ["-C", from, "-czf", "-", "."], { encoding: "buffer" });
  return stdout;
}
const put = async (name: string, files: Record<string, string | { link: string }>) => sites.put(name, Readable.from([await pack(files)]));

const page = (title: string, more = "") =>
  `<html><head><title>${title}</title><meta name="description" content="x"><meta property="og:image" content="https://rossi.nz/a.jpg"></head><body>${more}</body></html>`;

const ask = (path: string) =>
  new Promise<{ status: number; to?: string; type?: string; kept?: string; text: string }>((done, failed) => {
    request({ host: "127.0.0.1", port: (server.address() as AddressInfo).port, path, agent: false }, async (answer) => {
      const { location, "content-type": type, "cache-control": kept } = answer.headers;
      done({ status: answer.statusCode!, to: location, type, kept, text: String(await buffer(answer)) });
    })
      .on("error", failed)
      .end();
  });

test("a folder becomes a site", async () => {
  const { about, warnings } = await put("kettle", {
    "index.html": page("Kettle", '<script src="/kettle/assets/main.js"></script><img src="./cup.webp"><a href="/projects">x</a>'),
    "assets/main.js": "1",
    "assets/main.css": 'a{background:url("../cup.webp")} b{background:url(data:image/png;base64,AA)}',
    "cup.webp": "cup",
    "about.html": "about",
    "help/index.html": "help",
    "help/ask.html": "ask",
    ".DS_Store": "a Mac was here",
  });
  expect(warnings).toEqual([]);
  expect(about).toMatchObject({ name: "kettle", number: 1, files: 7, listed: true });
  expect(changes).toBe(1);
  expect((await ask("/kettle/")).text).toContain("<title>Kettle</title>");
});

test.each([
  ["/kettle", "/kettle/"],
  ["/kettle?from=cv", "/kettle/?from=cv"],
  ["/kettle/index.html", "/kettle/"],
  ["/kettle/help", "/kettle/help/"],
  ["/kettle/about/", "/kettle/about"],
  ["/kettle//about", "/kettle/about"],
])("%s moves to %s", async (path, to) => {
  expect(await ask(path)).toMatchObject({ status: 308, to });
});

test.each([
  ["/kettle/about", "about", "text/html; charset=utf-8"],
  ["/kettle/about.html", "about", "text/html; charset=utf-8"],
  ["/kettle/help/", "help", "text/html; charset=utf-8"],
  ["/kettle/help/ask", "ask", "text/html; charset=utf-8"],
  ["/kettle/assets/main.js", "1", "text/javascript; charset=utf-8"],
])("%s is there", async (path, text, type) => {
  expect(await ask(path)).toMatchObject({ status: 200, text, type, kept: type.startsWith("text/html") ? "no-cache, no-transform" : "no-cache" });
});

test("what it doesn't have is the 404 page of this site, or its own", async () => {
  for (const path of ["/kettle/nothing", "/kettle/help/nothing/", "/kettle/.DS_Store", "/kettle/../secret", "/kettle/%2e%2e/%2e%2e/data/x.html"])
    expect(await ask(path), path).toMatchObject({ status: 404, text: "lost" });
  await put("teapot", { "index.html": page("Teapot"), "404.html": "no tea" });
  expect(await ask("/teapot/nothing")).toMatchObject({ status: 404, text: "no tea" });
  expect(await ask("/")).toMatchObject({ status: 200, text: "home" });
  expect(await ask("/film")).toMatchObject({ status: 200, text: "film" });
});

test.each<[string, Record<string, string | { link: string }>, RegExp]>([
  ["projects", { "index.html": "x" }, /belongs to the site itself/],
  ["surf", { "index.html": "x" }, /belongs to the site itself/],
  ["film", { "index.html": "x" }, /belongs to the site itself/],
  ["..", { "index.html": "x" }, /can't be an address/],
  ["Kettle", { "index.html": "x" }, /can't be an address/],
  ["pan", { "readme.txt": "x" }, /no index\.html/],
  ["pan", { "dist/index.html": "x" }, /tar -C dist -czf - \./],
  ["pan", { "index.html": "x", "passwords.txt": { link: "/etc/passwd" } }, /links or something else: .*passwords\.txt/],
  ["pan", { "index.html": '<script type="module" src="/assets/main.js"></script>', "assets/main.js": "1" }, /base: "\/pan\/"/],
  ["pan", { "index.html": "x", "main.css": "a{background:url(/sky.webp)}" }, /\/sky\.webp/],
])("%s is refused: %o", async (name, files, why) => {
  const before = [sites.list(), changes];
  await expect(put(name, files)).rejects.toThrow(why);
  expect([sites.list(), changes]).toEqual(before);
  expect(await readdir(join(folder, "drafts"))).toEqual([]);
});

test("something that isn't a .tar.gz is refused, and so is too much of it", async () => {
  await expect(sites.put("pan", Readable.from([Buffer.from("PK, this is a zip, and a tar would be longer".repeat(40))]))).rejects.toThrow(/doesn't unpack/);
  const part = Buffer.alloc(8 * 2 ** 20);
  await expect(sites.put("pan", Readable.from((function* () { for (let sent = 0; sent <= most.packed; sent += part.length) yield part; })()))).rejects.toThrow(/bigger than 100 MB|doesn't unpack/);
  expect(await readdir(join(folder, "drafts"))).toEqual([]);
});

test("says what looks forgotten", async () => {
  const { about, warnings } = await put("draft", { "index.html": '<meta name="robots" content="noindex"><img src="gone.webp"><img src="/share.jpg">', "app.dmg": "x" });
  expect(about.listed).toBe(false);
  expect(warnings.join("\n")).toMatch(/\/draft\/gone\.webp[\s\S]*\.dmg[\s\S]*no title[\s\S]*no description[\s\S]*no og:image/);
  expect(warnings.join("\n")).not.toContain("share.jpg");
});

test("the next upload replaces it, undo brings the last one back, and the oldest go", async () => {
  for (let at = 2; at <= 7; at++) await put("kettle", { "index.html": page(`Kettle ${at}`) });
  expect((await ask("/kettle/")).text).toContain("Kettle 7");
  expect(await ask("/kettle/about")).toMatchObject({ status: 404 });
  expect(await readdir(join(folder, "data/sites/kettle"))).toHaveLength(most.kept);
  expect(await sites.undo("kettle")).toMatchObject({ number: 6 });
  expect((await ask("/kettle/")).text).toContain("Kettle 6");
});

test("a site can be taken off, and brought back", async () => {
  await sites.remove("teapot");
  expect(await ask("/teapot/")).toMatchObject({ status: 404, text: "lost" });
  await expect(sites.remove("teapot")).rejects.toThrow(/no site at \/teapot\//);
  expect(await sites.undo("teapot")).toMatchObject({ number: 1 });
  expect(await ask("/teapot/")).toMatchObject({ status: 200 });
  await expect(sites.undo("teapot")).rejects.toThrow(/only upload/);
  await expect(sites.undo("../data")).rejects.toThrow(/no site/);
});

test("they are all there after a restart", async () => {
  const before = sites.list();
  sites = await open();
  expect(sites.list()).toEqual(before);
  expect(await readFile(join(sites.find("kettle")!.folder, "index.html"), "utf8")).toContain("Kettle 6");
});

test("finds the sites that are programs of their own in the links of projects", () => {
  const project = (slug: string, ...links: string[]) => ({ slug, links: links.map((href) => ({ label: "Open", href })) }) as Project;
  const projects = [
    project("radio", "https://rossi.example/radio/", "https://github.com/a/radio"),
    project("again", "https://rossi.example/radio"),
    project("kettle", "https://rossi.example/kettle/"),
    project("others", "https://rossi.example/archive", "https://rossi.example/projects/radio", "https://rossi.example.com/fake/", "https://rossi.example/", "https://rossi.example/surf"),
  ];
  expect(elsewhere(projects, [{ name: "kettle" }], "https://rossi.example")).toEqual([{ name: "radio", project: "again" }]);
});
