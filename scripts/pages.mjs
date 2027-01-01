// Writes one finished HTML file per page, so every page reads and looks right
// before any JavaScript runs, and copies the projects' data and pictures and the old sites next to them.
// Usage: node scripts/pages.mjs <folder with dist and dist-ssr> <folder with projects.json and media>
import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const site = "https://rossi.nz";
const archive = fileURLToPath(new URL("../archive", import.meta.url));

/** Safe to put in a script tag. */
const asJson = (data) => JSON.stringify(data).replace(/</g, "\\u003c");
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function html(shell, page, path, file) {
  const title = escape(page.title);
  const description = escape(page.description);
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    ...(["404.html", "500.html"].includes(file)
      ? [`<meta name="robots" content="noindex" />`]
      : [
          `<link rel="canonical" href="${site}${path}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="Antoine Rossi" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${description}" />`,
          `<meta property="og:url" content="${site}${path}" />`,
          `<meta property="og:locale" content="en_NZ" />`,
          `<meta property="og:image" content="${site}${page.share}" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="${escape(page.shareAlt)}" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          ...(page.facts ? [`<script type="application/ld+json">${asJson(page.facts)}</script>`] : []),
        ]),
  ].join("\n    ");
  const list = page.projects.length
    ? `<script type="application/json" id="projects-data">${asJson(page.projects)}</script>`
    : "";
  // Scripts would draw the page that belongs to the address over it.
  const start = file === "500.html" ? shell.replace(/<script type="module"[^>]*><\/script>|<link rel="modulepreload"[^>]*>/g, "") : shell;
  return start
    .replace("<!--head-->", () => head)
    .replace("<!--app-->", () => page.app)
    .replace("<!--data-->", () => list);
}

/** The ones of the last time, because the server writes all pages again after every change. */
let shared = new Map();

/** A project's banner for links that get shared, cropped as on the site. Not every app that shows them reads WebP. */
async function sharePicture({ slug, banner }, media) {
  const { file, width, height, show = "50% 0%" } = banner;
  const source = join(media, slug, `${file}-${width}.webp`);
  const { mtimeMs, size } = await stat(source);
  const key = [slug, file, width, show, mtimeMs, size].join(" ");
  const made = shared.get(key);
  if (made) return [key, made];

  const scale = Math.max(1200 / width, 630 / height);
  const whole = { width: Math.max(1200, Math.round(width * scale)), height: Math.max(630, Math.round(height * scale)) };
  const [x, y] = show.split(" ").map((part) => parseFloat(part) / 100);
  const picture = await sharp(source)
    .resize({ ...whole, fit: "fill" })
    .extract({ left: Math.round((whole.width - 1200) * x), top: Math.round((whole.height - 630) * y), width: 1200, height: 630 })
    .jpeg({ quality: 82 })
    .toBuffer();
  return [key, picture];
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
  await write("/500", "500.html");

  const pages = paths(projects).map((path) => `  <url><loc>${site}${path}</loc></url>\n`);
  await writeFile(
    join(to, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.join("")}</urlset>\n`,
  );
  await writeFile(join(to, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);

  await cp(join(data, "projects.json"), join(to, "projects.json"));
  await cp(join(data, "media"), join(to, "media"), { recursive: true });
  const pictures = new Map();
  for (const project of projects) {
    if (!project.banner) continue;
    const [key, picture] = await sharePicture(project, join(data, "media"));
    pictures.set(key, picture);
    await writeFile(join(to, "media", project.slug, "share.jpg"), picture);
  }
  shared = pictures;
  await cp(archive, join(to, "archive"), { recursive: true, filter: (path) => !path.endsWith(".md") });
  return written;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [build, data] = process.argv.slice(2).map((path) => resolve(path));
  console.log((await writePages({ build, data, to: join(build, "dist") })).join("\n"));
  await rm(join(build, "dist-ssr"), { recursive: true });
}
