// The whole thing: a real build, the real server on free ports, and a real MCP client.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { execFile, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { chmod, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { createServer, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import type { Project } from "../src/projects.ts";
import type { Ways } from "./outside.ts";
import { start } from "./site.ts";

const repo = fileURLToPath(new URL("..", import.meta.url));
const run = promisify(execFile);

let folder: string;
let data: string;
let build: string;
let github: Server;
let site: Awaited<ReturnType<typeof start>>;
let client: Client;

const picture = (colour: string, width = 1000, height = 600) =>
  sharp({ create: { width, height, channels: 4, background: colour } }).png().toBuffer();

/** Every name is a server on this machine, except the ones that are on a private network. */
const ways: Ways = {
  find: async (host) => [host === "router.example" ? "192.168.1.1" : "93.184.216.34"],
  ask: ((url: URL, { signal }: { signal: AbortSignal }, done: () => void) =>
    request({ host: "127.0.0.1", port: (github.address() as AddressInfo).port, path: url.pathname, signal }, done)) as unknown as Ways["ask"],
};

// Each of these writes whole sites, which takes a while on a busy computer.
vi.setConfig({ testTimeout: 30_000 });

async function open() {
  site = await start({ data, build, port: 0, adminPort: 0, ways });
  client = new Client({ name: "test", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${site.adminPort}/mcp`)));
}
async function close() {
  await client.close();
  await site.close();
}

beforeAll(async () => {
  // In memory where there is any, a test run writes a few sites.
  folder = await mkdtemp(join(existsSync("/dev/shm") ? "/dev/shm" : tmpdir(), "rossi-site-"));
  [data, build] = [join(folder, "data"), join(folder, "build")];
  await symlink(join(repo, "node_modules"), join(folder, "node_modules"));
  await writeFile(join(folder, "package.json"), '{"type":"module"}');

  const vite = (...rest: string[]) =>
    run(process.execPath, ["node_modules/vite/bin/vite.js", "build", ...rest], {
      cwd: repo,
      env: { ...process.env, NODE_ENV: "production" },
    });
  await vite("--outDir", join(build, "dist"));
  await vite("--ssr", "src/entry-server.tsx", "--outDir", join(build, "dist-ssr"));

  // React picks its fast version by this, as it does on the real server.
  vi.stubEnv("NODE_ENV", "production");
  const blue = await picture("#08f");
  github = createServer((asked, answer) => {
    if (asked.url === "/to-router.png") return answer.writeHead(302, { location: "https://router.example/a.png" }).end();
    if (asked.url === "/repos/Antoinenz/fidget/releases/latest") {
      const name = "Fidget-macos-universal.dmg";
      const browser_download_url = `https://github.com/Antoinenz/fidget/releases/download/v9/${name}`;
      return answer.end(JSON.stringify({ tag_name: "v9", body: "- It **rings** now. And more.", published_at: "2026-12-15T10:00:00Z", assets: [{ name, size: 5, browser_download_url }] }));
    }
    if (asked.url!.includes("private")) return answer.writeHead(404).end();
    answer.end(asked.url!.endsWith(".png") ? blue : "hello");
  });
  await new Promise<void>((done) => github.listen(0, "127.0.0.1", done));
  await open();
}, 60_000);

afterAll(async () => {
  if (site) await close();
  github?.close();
  vi.unstubAllEnvs();
  await rm(folder, { recursive: true, force: true });
});

const call = async (name: string, input: Record<string, unknown> = {}) => {
  const { content, isError = false } = await client.callTool({ name, arguments: input });
  return { text: (content as { text: string }[])[0]!.text, isError };
};
const done = async (name: string, input: Record<string, unknown>) => {
  const { text, isError } = await call(name, input);
  if (isError) throw new Error(text);
  return { text, number: Number(text.match(/change (\d+), and/)![1]) };
};
const json = async (name: string, input = {}) => JSON.parse((await call(name, input)).text);
const visit = async (path: string) => {
  const answer = await fetch(`http://127.0.0.1:${site.port}${path}`);
  return { status: answer.status, text: await answer.text() };
};
const bytes = async (path: string) => Buffer.from(await (await fetch(`http://127.0.0.1:${site.port}${path}`)).arrayBuffer());
const onDisk = async (slug: string) => {
  const latest = (await readdir(join(data, "versions"))).sort().at(-1)!;
  return readdir(join(data, "versions", latest, "media", slug)).then((files) => files.sort(), () => []);
};

const kettle = {
  slug: "kettle-timer",
  name: "Kettle timer",
  line: "Tells you when the water is hot",
  date: "2026-12",
  status: "live",
  kind: "Mac app",
  made: ["Swift"],
  links: [{ label: "Code on GitHub", href: "https://github.com/Antoinenz/kettle-timer" }],
  story: [{ text: "I kept forgetting the kettle, so I made this." }, { text: "Now it rings." }],
  accent: "#0C7460",
  fr: {
    "Tells you when the water is hot": "Te dit quand l’eau est chaude",
    "I kept forgetting the kettle, so I made this.": "J’oubliais tout le temps la bouilloire, alors j’ai fait ça.",
    "Now it rings.": "Maintenant, elle sonne.",
  },
};

test("starts with the projects from the repo", async () => {
  const { tools } = await client.listTools();
  expect(tools.map(({ name }) => name).sort()).toEqual(
    "add_picture add_project get_project history list_projects list_sites remove_picture remove_project remove_site undo undo_site update_project visits".split(" "),
  );
  expect(client.getInstructions()).toContain("first person");
  const projects: Project[] = JSON.parse(await readFile(join(repo, "projects/projects.json"), "utf8"));
  expect((await json("list_projects")).map(({ slug }: Project) => slug).sort()).toEqual(projects.map(({ slug }) => slug).sort());
  expect(await json("get_project", { slug: "fidget" })).toEqual({
    page: "https://rossi.nz/projects/fidget",
    ...projects.find(({ slug }) => slug === "fidget"),
  });
  expect((await visit("/projects/fidget")).text).toContain("<title>Fidget - Keeps your computer awake</title>");
});

test("adds a project", async () => {
  expect((await visit("/projects/kettle-timer")).status).toBe(404);
  const { text, number } = await done("add_project", kettle);
  expect(text).toContain("Added Kettle timer. This is change 2");
  expect(text).toContain("Page: https://rossi.nz/projects/kettle-timer");
  expect(text).not.toContain("Warning");
  expect(number).toBe(2);

  const page = await visit("/projects/kettle-timer");
  expect(page.status).toBe(200);
  expect(page.text).toContain("I kept forgetting the kettle, so I made this.");
  expect((await visit("/projects")).text).toContain("Kettle timer");
  const list: Project[] = JSON.parse((await visit("/projects.json")).text);
  // First of its month, and with the colour tidied up.
  expect(list[0]).toMatchObject({ slug: "kettle-timer", accent: "#0c7460" });
  // Search engines hear about it, and a shared link gets the site's own picture until it has a banner.
  expect((await visit("/sitemap.xml")).text).toContain("<loc>https://rossi.nz/projects/kettle-timer</loc>");
  expect((await visit("/llms.txt")).text).toContain("- [Kettle timer](https://rossi.nz/projects/kettle-timer): ");
  expect(page.text).toContain('property="og:image" content="https://rossi.nz/share.jpg"');
});

test("warns about a link that strangers can't open, and adds the project anyway", async () => {
  const links = [{ label: "Code on GitHub", href: "https://github.com/Antoinenz/private-thing" }];
  const { text, number } = await done("add_project", { ...kettle, slug: "secret", name: "Secret", links });
  expect(text).toMatch(/Warning: https:\/\/github\.com\/Antoinenz\/private-thing answers 404 to visitors\. The repo is private/);
  await done("undo", { change: number });
  expect((await visit("/projects/secret")).status).toBe(404);
});

test("says on a grey button when there's nothing to get yet", async () => {
  const button = /<button type="button" class="[^"]*" disabled=""[^>]*>.*?Not available yet/;
  const links = (await json("get_project", { slug: "kettle-timer" })).links;
  await done("update_project", { slug: "kettle-timer", not_yet: true, links: [] });
  expect((await visit("/projects/kettle-timer")).text).toMatch(button);
  const both = await call("update_project", { slug: "kettle-timer", links: [{ label: "Download", href: "https://github.com/a/b/releases" }] });
  expect(both).toMatchObject({ isError: true, text: expect.stringContaining("take one of the two out") });
  await done("update_project", { slug: "kettle-timer", not_yet: false, links });
  expect((await visit("/projects/kettle-timer")).text).not.toMatch(button);
});

test("changes nothing when something is wrong", async () => {
  const before = [await json("history"), (await visit("/projects.json")).text];
  for (const [tool, input, message] of [
    ["add_project", { ...kettle, slug: "other", accent: "#8fd8c0", line: "Hot — now" }, /line: has an em or en dash[^]*accent: .*Use a darker one, #[0-9a-f]{6} works/],
    ["add_project", kettle, /already on the site. Change it with update_project/],
    ["add_project", { ...kettle, slug: "../../etc" }, /slug: small letters/],
    ["add_project", { ...kettle, slug: "other", story: [{ picture: { file: "main" } }] }, /has no picture "main".*add_picture first/],
    ["update_project", { slug: "kettle-timer", colour: "red" }, /Unrecognized key: "colour"/],
    ["update_project", { slug: "kettle-timer", links: [{ label: "Open", href: "http://example.com" }] }, /has to start with https/],
    ["update_project", { slug: "kettle-timer", name: "Kettle timer" }, /nothing to change/],
    ["update_project", { slug: "kettle", name: "Kettle" }, /there is no project "kettle". These are there: kettle-timer, .*fidget/],
    ["add_picture", { slug: "kettle-timer", place: "banner", name: "main", link: "https://github.com/a/b/raw/main/a.png" }, /needs alt/],
    ["add_picture", { slug: "kettle-timer", place: "story", name: "main", alt: "A kettle", after_block: 9, link: "https://github.com/a/b/raw/main/a.png" }, /story has 2 blocks/],
    ["remove_picture", { slug: "kettle-timer", name: "main" }, /has no picture "main"/],
    ["undo", { change: 99 }, /there is no change 99/],
    ["undo", { change: 1 }, /nothing before it/],
  ] as const)
    expect(await call(tool, input), `${tool} ${JSON.stringify(input)}`).toEqual({ isError: true, text: expect.stringMatching(message) });
  expect([await json("history"), (await visit("/projects.json")).text]).toEqual(before);
});

test("doesn't fetch pictures from private addresses", async () => {
  for (const link of ["https://router.example/a.png", "https://192.168.1.1/a.png", "https://localhost/a.png", "https://pictures.example/to-router.png"]) {
    const { isError, text } = await call("add_picture", { slug: "kettle-timer", place: "icon", link: link.replace("localhost", "127.0.0.1") });
    expect({ isError, text }).toEqual({ isError: true, text: expect.stringContaining("is on a private network") });
  }
});

const send = async (body: Buffer, headers = {}) => {
  const answer = await fetch(`http://127.0.0.1:${site.adminPort}/upload`, { method: "POST", body: new Uint8Array(body), headers });
  return { status: answer.status, text: await answer.text() };
};

test("takes files, but not from web pages and not too big ones", async () => {
  expect((await send(Buffer.from("x"), { origin: "https://example.com" })).status).toBe(403);
  expect((await send(Buffer.alloc(0))).status).toBe(400);
  expect((await send(Buffer.alloc(10 * 2 ** 20 + 1))).status).toBe(413);
  const upload = (await send(Buffer.from("not a picture"))).text.match(/^upload: (\w+)\n/)![1];
  expect(await call("add_picture", { slug: "kettle-timer", place: "icon", upload })).toMatchObject({ isError: true, text: expect.stringContaining("isn't a picture") });
  const { tools } = await client.listTools();
  expect(tools.find(({ name }) => name === "add_picture")!.description).toContain(`curl --data-binary @icon.png http://127.0.0.1:${site.adminPort}/upload `);
});

test("adds pictures from an upload, from a link and from GitHub", async () => {
  const slug = "kettle-timer";
  const { text } = await send(await picture("#f00", 300, 300));
  await done("add_picture", { slug, place: "icon", upload: text.match(/^upload: (\w+)\n/)![1] });
  await done("add_picture", { slug, place: "story", name: "main", alt: "The timer", caption: "Hot.", after_block: 1, github: { repo: "Antoinenz/kettle-timer", path: "docs/main.png" } });
  await done("add_picture", { slug, place: "story", name: "other", alt: "The bell", link: "https://pictures.example/other.png" });
  await done("update_project", { slug, banner: { file: "main", show: "0% 0%" } });

  const project: Project = await json("get_project", { slug });
  expect(project.icon).toMatchObject({ file: "icon", alt: "Kettle timer’s icon", widths: [128, 256] });
  expect(project.banner).toMatchObject({ file: "main", show: "0% 0%", width: 1000 });
  expect(project.story.map((block) => ("picture" in block ? block.picture.file : "text"))).toEqual(["text", "main", "text", "other"]);
  expect(await onDisk(slug)).toEqual(["icon-128.webp", "icon-256.webp", ...["main", "other"].flatMap((name) => [1000, 480, 900].map((width) => `${name}-${width}.webp`))]);

  const page = (await visit(`/projects/${slug}`)).text;
  expect(page).toContain("/media/kettle-timer/main-900.webp");
  expect(page).toContain("Hot.");
  expect((await sharp(await bytes("/media/kettle-timer/main-900.webp")).metadata()).width).toBe(900);
  expect(page).toContain('property="og:image" content="https://rossi.nz/media/kettle-timer/share.jpg"');
  expect(await sharp(await bytes("/media/kettle-timer/share.jpg")).metadata()).toMatchObject({ format: "jpeg", width: 1200, height: 630 });
});

test("replaces a picture, and undo brings the old one back to the byte", async () => {
  const slug = "kettle-timer";
  const [before, old] = [await json("get_project", { slug }), await bytes("/media/kettle-timer/main-480.webp")];
  const { text, number } = await done("add_picture", { slug, place: "story", name: "main", alt: "A green one", base64: (await picture("#0a0", 700, 300)).toString("base64") });
  expect(text).toContain('Replaced picture "main"');
  expect(text).toContain("only 700 pixels wide");

  const after: Project = await json("get_project", { slug });
  expect(after.banner).toMatchObject({ widths: [480, 700], alt: "A green one", show: "0% 0%" });
  expect(after.story[1]).toMatchObject({ picture: { widths: [480, 700], alt: "A green one" } });
  expect(await onDisk(slug)).not.toContain("main-900.webp");
  expect((await bytes("/media/kettle-timer/main-480.webp")).equals(old)).toBe(false);

  await done("undo", { change: number });
  expect(await json("get_project", { slug })).toEqual(before);
  expect((await bytes("/media/kettle-timer/main-480.webp")).equals(old)).toBe(true);
  expect((await visit("/media/kettle-timer/main-900.webp")).status).toBe(200);
});

test("takes pictures off that nothing uses any more", async () => {
  const slug = "kettle-timer";
  const { story }: Project = await json("get_project", { slug });
  const { text } = await done("update_project", { slug, line: "Rings when the water is hot", story: story.slice(0, 3) });
  expect(text).toContain("Changed line and story of Kettle timer");
  expect(text).toContain('Nothing uses "other" any more');
  expect((await visit("/media/kettle-timer/other-480.webp")).status).toBe(404);

  await done("remove_picture", { slug, name: "main" });
  const project: Project = await json("get_project", { slug });
  expect(project.banner).toBeUndefined();
  expect(project.story).toEqual(kettle.story);
  expect(await onDisk(slug)).toEqual(["icon-128.webp", "icon-256.webp"]);
});

test("has a banner of its own for phones, for as long as there is a banner", async () => {
  const slug = "kettle-timer";
  const small = { slug, place: "phone", name: "small", alt: "The timer up close", base64: (await picture("#08f", 900, 600)).toString("base64") };
  expect((await call("add_picture", small)).text).toMatch(/phone: is only for phones, so the project needs a banner/);
  await done("add_picture", { ...small, place: "banner", name: "wide" });
  expect((await done("add_picture", small)).text).toContain('Added picture "small" as the banner on phones of Kettle timer');
  const page = (await visit(`/projects/${slug}`)).text;
  expect(page).toMatch(/<source media="\(max-width: 519px\)" srcSet="[^"]*\/media\/kettle-timer\/small-480\.webp 480w/i);

  const { text } = await done("remove_picture", { slug, name: "wide" });
  expect(text).toContain("Removed");
  const project: Project = await json("get_project", { slug });
  expect([project.banner, project.phone]).toEqual([undefined, undefined]);
  expect(await onDisk(slug)).toEqual(["icon-128.webp", "icon-256.webp"]);
});

test("a download button goes straight to the file for the computer that asks", async () => {
  const from = (agent: string, path = "/download/fidget") =>
    fetch(`http://127.0.0.1:${site.port}${path}`, { redirect: "manual", headers: { "user-agent": agent } });
  const mac = await from("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)");
  expect([mac.status, mac.headers.get("location"), mac.headers.get("cache-control")]).toEqual([302, "https://github.com/Antoinenz/fidget/releases/download/v9/Fidget-macos-universal.dmg", "no-store"]);
  expect((await from("Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Mobile/15E148")).headers.get("location")).toBe("https://github.com/Antoinenz/fidget/releases");
  const all = await from("", "/download/fidget.json");
  expect(all.headers.get("content-type")).toContain("application/json");
  expect(await all.json()).toMatchObject({ version: "9", files: { mac: { name: "Fidget-macos-universal.dmg", size: 5 } } });
  // What somebody makes up doesn't get written down, because agents read that.
  await from("Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "/download/fidget?for=made%20up%0Aby%20a%20stranger");
  expect(JSON.stringify(await json("visits"))).not.toContain("stranger");
  for (const path of ["/download/nope", "/download/usb002", "/download/usb002.json", "/download", "/download/"]) expect((await from("", path)).status).toBe(404);
  expect((await visit("/projects/fidget")).text).toContain('href="/download/fidget"');
});

test("puts a removed project back where it was, with what came in between", async () => {
  const order = async () => JSON.parse((await visit("/projects.json")).text).map(({ slug }: Project) => slug);
  const [before, page, icon] = [await order(), await visit("/projects/chit"), await bytes("/media/chit/icon-128.webp")];
  const { number, text } = await done("remove_project", { slug: "chit" });
  expect(text).toContain("answers 404");
  expect((await visit("/projects/chit")).status).toBe(404);
  expect((await visit("/media/chit/icon-128.webp")).status).toBe(404);

  await done("add_project", { ...kettle, slug: "tea-timer", name: "Tea timer" });
  await done("undo", { change: number });
  expect(await order()).toEqual(["tea-timer", ...before]);
  expect(await visit("/projects/chit")).toMatchObject({ status: page.status });
  expect((await bytes("/media/chit/icon-128.webp")).equals(icon)).toBe(true);
});

test("undo says what else it took back, and can be undone", async () => {
  const slug = "tea-timer";
  const first = await done("update_project", { slug, line: "One" });
  await done("update_project", { slug, line: "Two" });
  await done("update_project", { slug: "kettle-timer", line: "Something else" });
  const undone = await done("undo", { change: first.number });
  expect(undone.text).toContain(`change ${first.number + 1} (Changed line of Tea timer)`);
  expect((await json("get_project", { slug })).line).toBe(kettle.line);
  expect((await json("get_project", { slug: "kettle-timer" })).line).toBe("Something else");
  await done("undo", { change: undone.number });
  expect((await json("get_project", { slug })).line).toBe("Two");
});

test("does changes that come at the same time one by one, while visitors only see whole pages", async () => {
  let busy = true;
  const seen: { status: number; text: string }[] = [];
  const visitor = (async () => {
    while (busy) {
      seen.push(await visit("/projects/fidget"), await visit("/projects"));
      await new Promise((next) => setTimeout(next, 10));
    }
  })();
  const before = (await json("history", { limit: 200 })).length;
  const slugs = ["fidget", "chit", "kestrel", "picobot"];
  const changes = await Promise.all([
    ...slugs.map((slug) => done("update_project", { slug, line: `All at once, ${slug}` })),
    done("update_project", { slug: "fidget", status: "finished" }),
    done("add_picture", { slug: "fidget", place: "story", name: "extra", alt: "Blue", link: "https://pictures.example/extra.png" }),
  ]).finally(() => (busy = false));
  await visitor;

  expect(new Set(changes.map(({ number }) => number)).size).toBe(6);
  expect((await json("history", { limit: 200 })).length).toBe(before + 6);
  for (const slug of slugs) expect((await visit(`/projects/${slug}`)).text).toContain(`All at once, ${slug}`);
  expect(await json("get_project", { slug: "fidget" })).toMatchObject({ status: "finished", line: "All at once, fidget" });
  expect((await visit("/media/fidget/extra-480.webp")).status).toBe(200);
  expect(seen.length).toBeGreaterThan(20);
  for (const { status, text } of seen) expect([status, text.trimEnd().endsWith("</html>")]).toEqual([200, true]);
});

test("a write that fails changes nothing", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const before = [await json("history"), (await visit("/projects.json")).text, await readdir(join(data, "versions"))];
  await chmod(join(data, "site"), 0o500);
  const { isError, text } = await call("update_project", { slug: "fidget", line: "Never seen" });
  await chmod(join(data, "site"), 0o700);
  expect({ isError, text }).toEqual({ isError: true, text: "Nothing was changed.\nSomething broke on the server. Its log says what." });
  expect(error).toHaveBeenCalledOnce();
  error.mockRestore();

  expect([await json("history"), (await visit("/projects.json")).text, await readdir(join(data, "versions"))]).toEqual(before);
  expect(await readdir(join(data, "drafts"))).toEqual([]);
  await done("update_project", { slug: "fidget", line: "Works again" });
});

test("puts up the whole site of a project, and takes it off", async () => {
  const from = join(folder, "openair");
  await mkdir(from, { recursive: true });
  await writeFile(join(from, "index.html"), "<title>OpenAir</title><p>Music to every speaker</p>");
  const { stdout: pack } = await run("tar", ["-C", from, "-czf", "-", "."], { encoding: "buffer" });
  const send = (name: string, headers = {}) =>
    fetch(`http://127.0.0.1:${site.adminPort}/sites/${name}`, { method: "PUT", body: new Uint8Array(pack), headers });

  expect((await send("openair", { origin: "https://evil.example" })).status).toBe(403);
  const refused = await send("brand");
  expect([refused.status, await refused.text()]).toEqual([400, expect.stringContaining("belongs to the site itself")]);
  const taken = await send("openair");
  expect([taken.status, await taken.text()]).toEqual([200, expect.stringContaining("https://rossi.nz/openair/ is on the site now, upload 1 with 1 files")]);
  expect((await visit("/openair/")).text).toContain("Music to every speaker");

  const at = "<loc>https://rossi.nz/openair/</loc>";
  expect((await visit("/sitemap.xml")).text).toContain(at);
  // The pages are all made again, and it has to stay in there, once.
  await done("update_project", { slug: "fidget", line: "Keeps your computer up" });
  expect((await visit("/sitemap.xml")).text.split(at)).toHaveLength(2);
  expect((await json("list_sites")).sites).toMatchObject([{ site: "https://rossi.nz/openair/", upload: 1, files: 1 }]);
  expect((await json("list_sites")).programs_of_their_own).toEqual([{ site: "https://rossi.nz/usb002/", project: "usb002" }]);
  // Behind tailscale serve the admin side is https, and the command it gives has to say so.
  const asked = await fetch(`http://127.0.0.1:${site.adminPort}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "x-forwarded-proto": "https" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "list_sites", arguments: {} } }),
  });
  expect(await asked.text()).toContain(`curl -T - https://127.0.0.1:${site.adminPort}/sites/<name>`);

  expect((await call("remove_site", { name: "openair" })).isError).toBe(false);
  expect(await visit("/openair/")).toMatchObject({ status: 404 });
  expect((await visit("/sitemap.xml")).text).not.toContain(at);
  expect((await call("undo_site", { name: "openair" })).text).toContain("https://rossi.nz/openair/");
  expect((await visit("/openair/")).status).toBe(200);
  expect((await call("undo_site", { name: "openair" })).text).toContain("only upload");
});

test("the page for when something breaks is ready, and comes without scripts", async () => {
  const [now] = await readdir(join(data, "site"));
  const page = await readFile(join(data, "site", now!, "500.html"), "utf8");
  expect(page).toContain("Something broke");
  expect(page).not.toMatch(/<script type="module"|modulepreload/);
  expect(page).toContain('name="robots" content="noindex"');
  expect(await visit("/500")).toMatchObject({ status: 404 });
  const french = await readFile(join(data, "site", now!, "fr/500.html"), "utf8");
  expect(french).toContain("Quelque chose a");
  expect(await visit("/fr/500")).toMatchObject({ status: 404 });
});

test("every page is there in both languages, and each says where the other one is", async () => {
  const pages = [...(await visit("/sitemap.xml")).text.matchAll(/<loc>https:\/\/rossi\.nz([^<]+)<\/loc>/g)].map(([, path]) => path!).filter((path) => path !== "/openair/");
  const english = pages.filter((path) => !/^\/fr(\/|$)/.test(path));
  expect(pages.length).toBe(english.length * 2);
  for (const page of english) {
    const french = page === "/" ? "/fr" : `/fr${page}`;
    for (const [path, language] of [[page, "en-NZ"], [french, "fr"]] as const) {
      const { status, text } = await visit(path);
      expect([path, status, text.match(/<html lang="([^"]+)"/)?.[1]]).toEqual([path, 200, language]);
      expect(text).toContain(`<link rel="alternate" hreflang="en" href="https://rossi.nz${page}" />`);
      expect(text).toContain(`<link rel="alternate" hreflang="fr" href="https://rossi.nz${french}" />`);
      // A link that leaves the language by accident. The footer's own link to the other one is meant to.
      const body = text.slice(text.indexOf("<body"));
      const own = [...body.matchAll(/<a ([^>]*)href="(\/[^"]*)"([^>]*)>/g)].filter(([tag]) => !tag.includes("hrefLang") && !tag.includes("hreflang"));
      for (const [, , href] of own)
        if (!/^\/(archive\/|brand\/|download\/|media\/|assets\/|antoine|cv)/.test(href!)) expect(/^\/fr(\/|$)/.test(href!), `${href} on ${path}`).toBe(language === "fr");
    }
  }
  const lost = await visit("/fr/nope");
  expect(lost.status).toBe(404);
  expect(lost.text).toContain("Il n’y a");
  expect((await visit("/fr/projects/catalogr")).text).toContain("<title>Catalogr - L’inventaire de tes disques durs et cartes mémoire</title>");
});

test("keeps French next to the English it's for", async () => {
  expect((await call("update_project", { slug: "catalogr", fr: { "Not in there": "Pas dedans" } })).text).toContain("aren't texts of Catalogr");
  const { text, number } = await done("update_project", { slug: "catalogr", line: "A library of your drives" });
  // The French of the old line went with it.
  expect(text).toMatch(/still has these in English.*\["A library of your drives"\]/);
  const { fr } = await json("get_project", { slug: "catalogr" });
  expect(fr).not.toHaveProperty("A library of your hard drives and memory cards");
  expect(Object.keys(fr).length).toBeGreaterThan(3);
  const again = await done("update_project", { slug: "catalogr", fr: { "A library of your drives": "L’inventaire de tes disques" } });
  expect(again.text).not.toContain("still has these in English");
  expect((await visit("/fr/projects/catalogr")).text).toContain("L’inventaire de tes disques");
  await done("undo", { change: number });
});

test("counts a visit, and shows it only on the side of the agents", async () => {
  const browser = { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Mobile/15E148 Safari/604.1", "cf-connecting-ip": "203.0.113.7", "cf-ipcountry": "FR" };
  const say = (body: string, headers = {}) => fetch(`http://127.0.0.1:${site.port}/visit`, { method: "POST", body, headers: { ...browser, ...headers } });
  const before = await json("visits");
  expect((await say(JSON.stringify({ path: "/fr/projects", from: "https://www.example.com/some/post?id=3" }))).status).toBe(204);
  for (const [body, headers] of [["not json"], ['{"path":"/nope"}'], ['{"path":"/404"}'], ["null"], ["x".repeat(5000)], ['{"path":"/"}', { dnt: "1" }], ['{"path":"/"}', { "sec-fetch-site": "cross-site" }]] as [string, object?][])
    expect((await say(body, headers)).status).toBe(204);
  const after = await json("visits");
  expect(after.views - before.views).toBe(1);
  expect(after).toMatchObject({ from: { "example.com": 1 }, pages: { "/projects": 1 }, countries: { FR: 1 }, on: { phone: 1 } });
  const page = await (await fetch(`http://127.0.0.1:${site.adminPort}/visits?days=7`)).text();
  expect(page).toContain("France");
  expect(page).not.toContain("203.0.113.7");
  expect((await visit("/visits")).status).toBe(404);
  expect((await fetch(`http://127.0.0.1:${site.port}/visit`)).status).toBe(404);
});

test("every page and every old site shows its own title and picture when it's shared", async () => {
  const pages = [...(await visit("/sitemap.xml")).text.matchAll(/<loc>https:\/\/rossi\.nz([^<]+)<\/loc>/g)].map(([, path]) => path!).filter((path) => path !== "/openair/");
  const { old }: { old: { path: string }[] } = await import(join(build, "dist-ssr/entry-server.js"));
  const seen = new Set<string>();
  for (const path of [...pages, ...old.map(({ path }) => path)]) {
    const { text } = await visit(path);
    const tag = (name: string) => text.match(new RegExp(`property="${name}" content="([^"]+)"`))?.[1];
    expect(text.match(/property="og:title"/g), path).toHaveLength(1);
    expect(tag("og:url"), path).toBe(`https://rossi.nz${path}`);
    expect(tag("og:description"), path).toBeTruthy();
    const picture = tag("og:image")!.replace("https://rossi.nz", "");
    if (!seen.has(picture)) expect(await sharp(await bytes(picture)).metadata(), picture).toMatchObject({ width: 1200, height: 630, format: "jpeg" });
    seen.add(picture);
  }
  // A project has one picture for both languages, and the page about privacy uses the one of the home page.
  expect(seen.size).toBeGreaterThan(pages.length / 2 + old.length);
});

test("the address of an icon changes with the icon", async () => {
  const pages = await Promise.all(["/", "/projects/fidget", "/nope"].map(async (path) => (await visit(path)).text.match(/<link rel="(?:(?:apple-touch-)?icon|manifest)"[^>]*>/g)!.map((link) => link.match(/href="([^"]+)"/)![1]!)));
  expect(pages[0]!.map((link) => link.replace(/[0-9a-f]{8}$/, ""))).toEqual(["/favicon.ico?v=", "/favicon.svg?v=", "/apple-touch-icon.png?v=", "/site.webmanifest?v="]);
  expect(pages[1]).toEqual(pages[0]);
  expect(pages[2]).toEqual(pages[0]);
  const { icons } = JSON.parse((await visit("/site.webmanifest")).text) as { icons: { src: string }[] };
  for (const link of [...pages[0]!, ...icons.map(({ src }) => src)]) expect((await visit(link)).status, link).toBe(200);
  for (const { src } of icons) expect(src).toMatch(/\?v=[0-9a-f]{8}$/);
});

test("keeps the two sides apart", async () => {
  const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" });
  const headers = { "content-type": "application/json", accept: "application/json, text/event-stream" };
  expect((await visit("/mcp")).status).toBe(404);
  expect((await fetch(`http://127.0.0.1:${site.port}/mcp`, { method: "POST", headers, body })).status).toBe(405);
  expect((await fetch(`http://127.0.0.1:${site.adminPort}/projects`)).status).toBe(404);
  expect((await fetch(`http://127.0.0.1:${site.adminPort}/mcp`)).status).toBe(405);

  const ask = (extra: Record<string, string | number>, sent = body) =>
    new Promise<number>((answered, failed) => {
      const asked = request({ host: "127.0.0.1", port: site.adminPort, path: "/mcp", method: "POST", headers: { ...headers, ...extra } }, (answer) => {
        answered(answer.statusCode!);
        asked.destroy();
      });
      asked.on("error", failed).write(sent);
      if (!extra["content-length"]) asked.end();
    });
  expect(await ask({})).toBe(200);
  expect(await ask({ origin: `http://127.0.0.1:${site.adminPort}` })).toBe(200);
  for (const origin of ["https://evil.example", "null", `http://127.0.0.1:${site.port}`, "http://127.0.0.1"]) expect(await ask({ origin })).toBe(403);
  // A name that somebody else points at this machine.
  expect(await ask({ host: `evil.example:${site.adminPort}` })).toBe(403);
  expect(await ask({}, "{")).toBe(400);
  // Refused for what it says it will send, before it does.
  expect(await ask({ "content-length": 15 * 2 ** 20 })).toBe(413);
});

test("is the same after a restart", async () => {
  const before = [await json("list_projects"), await json("history", { limit: 200 }), (await visit("/projects/kettle-timer")).text];
  await close();
  await open();
  expect([await json("list_projects"), await json("history", { limit: 200 }), (await visit("/projects/kettle-timer")).text]).toEqual(before);
  await done("remove_project", { slug: "kettle-timer" });
});

test("starts and stops as a program of its own", async () => {
  const program = spawn(process.execPath, ["--experimental-strip-types", "--no-warnings", "server/index.ts"], {
    cwd: repo,
    env: { ...process.env, NODE_ENV: "production", DATA_DIR: join(folder, "fresh"), BUILD_DIR: build, PORT: "0", ADMIN_PORT: "0" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const said = await new Promise<string>((heard) => program.stdout.once("data", (text) => heard(String(text))));
  const [, address] = said.match(/^site on (http:\S+), MCP on http:\S+\/mcp\n$/)!;
  expect((await fetch(`${address}/projects/fidget`)).status).toBe(200);
  const stopped = new Promise((gone) => program.once("exit", gone));
  program.kill("SIGTERM");
  expect(await stopped).toBe(0);
}, 60_000);
