// Writes one finished HTML file per page of the picked design, so every page reads and looks right
// before any JavaScript runs, and copies the projects' data and pictures and the old sites next to them.
// Usage: node scripts/pages.mjs <folder with dist and dist-ssr> <folder with projects.json and media>
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const site = "https://rossi.nz";
const archive = fileURLToPath(new URL("../archive", import.meta.url));

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function html(shell, page, path, file) {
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
  const text = shell
    .replace("<!--head-->", () => head)
    .replace("<!--app-->", () => page.app)
    .replace("<!--data-->", () => list);
  if (!page.sky) return text;
  return text
    .replace('<html lang="en-NZ"', `<html lang="en-NZ" style="--sky-top:${page.sky}"`)
    .replace('name="theme-color" content="#91b3e9"', `name="theme-color" content="${page.sky}"`);
}

/**
 * Writes the whole finished site into a folder and returns a line about each page.
 * @param {object} places
 * @param {string} places.build Folder with dist and dist-ssr, fresh from Vite.
 * @param {string} places.data Folder with projects.json and media.
 * @param {string} places.to An empty folder, or the build's own dist, which is then finished where it is.
 * @returns {Promise<string[]>}
 */
export async function writePages({ build, data, to }) {
  const dist = join(build, "dist");
  const shell = await readFile(join(dist, "index.html"), "utf8");
  if (!shell.includes("<!--app-->")) throw new Error(`the pages in ${dist} are already written, build it again first`);
  const { paths, render } = await import(pathToFileURL(join(build, "dist-ssr/entry-server.js")).href);
  const projects = JSON.parse(await readFile(join(data, "projects.json"), "utf8"));

  if (resolve(to) !== resolve(dist)) await cp(dist, to, { recursive: true });

  const written = [];
  const write = async (path, file) => {
    const text = html(shell, render(path, projects), path, file);
    await mkdir(dirname(join(to, file)), { recursive: true });
    await writeFile(join(to, file), text);
    written.push(`${path} ${(text.length / 1024).toFixed(0)} kB`);
  };
  for (const path of paths(projects)) await write(path, path === "/" ? "index.html" : `${path.slice(1)}.html`);
  await write("/404", "404.html");

  await cp(join(data, "projects.json"), join(to, "projects.json"));
  await cp(join(data, "media"), join(to, "media"), { recursive: true });
  await cp(archive, join(to, "archive"), { recursive: true, filter: (path) => !path.endsWith(".md") });
  return written;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [build, data] = process.argv.slice(2).map((path) => resolve(path));
  console.log((await writePages({ build, data, to: join(build, "dist") })).join("\n"));
  await rm(join(build, "dist-ssr"), { recursive: true });
}
