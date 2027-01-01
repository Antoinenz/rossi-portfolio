// Writes one finished HTML file per page of the picked design, so every page reads and looks right
// before any JavaScript runs, and copies the projects' data and pictures and the old sites next to them.
// Usage: node scripts/pages.mjs <folder with dist and dist-ssr> <folder with projects.json and media>
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const site = "https://rossi.nz";
const [folder, data] = process.argv.slice(2).map((path) => resolve(path));
const dist = join(folder, "dist");
const { paths, render } = await import(pathToFileURL(join(folder, "dist-ssr/entry-server.js")).href);

const projects = JSON.parse(await readFile(join(data, "projects.json"), "utf8"));
const shell = await readFile(join(dist, "index.html"), "utf8");

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const write = async (path, file) => {
  const page = render(path, projects);
  const title = escape(page.title);
  const description = escape(page.description);
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    ...(file === "404.html"
      ? [`<meta name="robots" content="noindex" />`]
      : [
          `<link rel="canonical" href="${site}${path}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="Antoine Rossi" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${description}" />`,
          `<meta property="og:url" content="${site}${path}" />`,
        ]),
  ].join("\n    ");
  const list = page.projects.length
    ? `<script type="application/json" id="projects-data">${JSON.stringify(page.projects).replace(/</g, "\\u003c")}</script>`
    : "";
  let html = shell
    .replace("<!--head-->", () => head)
    .replace("<!--app-->", () => page.app)
    .replace("<!--data-->", () => list);
  if (page.sky)
    html = html
      .replace('<html lang="en-NZ"', `<html lang="en-NZ" style="--sky-top:${page.sky}"`)
      .replace('name="theme-color" content="#91b3e9"', `name="theme-color" content="${page.sky}"`);
  await mkdir(dirname(join(dist, file)), { recursive: true });
  await writeFile(join(dist, file), html);
  return `${path} ${(html.length / 1024).toFixed(0)} kB`;
};

const written = [];
for (const path of paths(projects)) written.push(await write(path, path === "/" ? "index.html" : `${path.slice(1)}.html`));
written.push(await write("/404", "404.html"));

await cp(join(data, "projects.json"), join(dist, "projects.json"));
await cp(join(data, "media"), join(dist, "media"), { recursive: true });
await cp(fileURLToPath(new URL("../archive", import.meta.url)), join(dist, "archive"), {
  recursive: true,
  filter: (path) => !path.endsWith(".md"),
});
await rm(join(folder, "dist-ssr"), { recursive: true });
console.log(written.join("\n"));
