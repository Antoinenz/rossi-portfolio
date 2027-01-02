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

/** What apps show when somebody shares a link. */
const embed = ({ title, description, url, share, shareAlt, locale = "en_NZ" }) => [
  `<meta property="og:type" content="website" />`,
  `<meta property="og:site_name" content="Antoine Rossi" />`,
  `<meta property="og:title" content="${escape(title)}" />`,
  `<meta property="og:description" content="${escape(description)}" />`,
  `<meta property="og:url" content="${site}${url}" />`,
  `<meta property="og:locale" content="${locale}" />`,
  `<meta property="og:image" content="${site}${share}" />`,
  `<meta property="og:image:type" content="image/jpeg" />`,
  `<meta property="og:image:width" content="1200" />`,
  `<meta property="og:image:height" content="630" />`,
  `<meta property="og:image:alt" content="${escape(shareAlt)}" />`,
  `<meta name="twitter:card" content="summary_large_image" />`,
];

/** A page in both languages, and the English one for everybody else. */
const languages = (page) => [
  ["en", page],
  ["fr", page === "/" ? "/fr" : `/fr${page}`],
  ["x-default", page],
];

function html(shell, page, path, file, { language, page: both }) {
  const title = escape(page.title);
  const description = escape(page.description);
  const [day, night] = page.colours;
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    ...(night
      ? [
          `<meta name="theme-color" content="${day}" media="(prefers-color-scheme: light)" />`,
          `<meta name="theme-color" content="${night}" media="(prefers-color-scheme: dark)" />`,
        ]
      : [`<meta name="theme-color" content="${day}" />`]),
    ...(/(404|500)\.html$/.test(file)
      ? [`<meta name="robots" content="noindex" />`]
      : [
          `<link rel="canonical" href="${site}${path}" />`,
          ...languages(both).map(([code, address]) => `<link rel="alternate" hreflang="${code}" href="${site}${address}" />`),
          ...embed({ ...page, title: page.name, url: path, ...(language === "fr" && { locale: "fr_FR" }) }),
          ...(page.facts ? [`<script type="application/ld+json">${asJson(page.facts)}</script>`] : []),
        ]),
  ].join("\n    ");
  const list = page.projects.length
    ? `<script type="application/json" id="projects-data">${asJson(page.projects)}</script>`
    : "";
  // Scripts would draw the page that belongs to the address over it.
  const start = file.endsWith("500.html") ? shell.replace(/<script type="module"[^>]*><\/script>|<link rel="modulepreload"[^>]*>/g, "") : shell;
  return start
    .replace(/<html lang="[^"]+"/, (own) => (language === "fr" ? `<html lang="fr"` : own))
    .replace("<!--head-->", () => head)
    .replace("<!--app-->", () => page.app)
    .replace("<!--data-->", () => list);
}

/** What's here, as plain text for AI models. See https://llmstxt.org */
const forModels = (home, projects, old) => `# ${home.name}

> ${home.description}

The home page has more about him, his photos and how to reach him. Every page is also in French, under ${site}/fr.

## Pages

- [Home](${site}/)
- [Projects](${site}/projects)
- [Old websites](${site}/archive)
- [CV](${site}/cv.pdf)
- [Privacy](${site}/privacy)

## Projects

${projects.map(({ slug, name, line, status }) => `- [${name}](${site}/projects/${slug}): ${line}${status === "live" ? "" : ` (${status})`}`).join("\n")}

## Optional

- [Brand](${site}/brand)
${old.map(({ path, title, text }) => `- [${title}](${site}${path}): ${text}`).join("\n")}
`;

/** The ones of the last time, because the server writes all pages again after every change. */
let shared = new Map();

/** A picture for links that get shared, cropped as on the site. Not every app that shows them reads WebP. */
async function sharePicture(name, source, { width, height, show = "50% 0%" }) {
  const { mtimeMs, size } = await stat(source);
  // Without the folder, because that's another one after every change.
  const key = [name, width, show, mtimeMs, size].join(" ");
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
  const { old, paths, render, split } = await import(pathToFileURL(join(build, "dist-ssr/entry-server.js")).href);
  const projects = JSON.parse(await readFile(join(data, "projects.json"), "utf8"));

  if (resolve(to) !== resolve(dist)) await cp(dist, to, { recursive: true });

  const written = [];
  const write = async (path, file) => {
    const text = html(shell, render(path, projects), path, file, split(path));
    await mkdir(dirname(join(to, file)), { recursive: true });
    await writeFile(join(to, file), text);
    written.push(`${path} ${(text.length / 1024).toFixed(0)} kB`);
  };
  for (const path of paths(projects)) await write(path, path === "/" ? "index.html" : `${path.slice(1)}.html`);
  for (const error of ["/404", "/500", "/fr/404", "/fr/500"]) await write(error, `${error.slice(1)}.html`);

  const pages = paths(projects).map((path) => `  <url><loc>${site}${path}</loc></url>\n`);
  await writeFile(
    join(to, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.join("")}</urlset>\n`,
  );
  await writeFile(join(to, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /download/\n\nSitemap: ${site}/sitemap.xml\n`);
  await writeFile(join(to, "llms.txt"), forModels(render("/", projects), projects, old));

  await cp(join(data, "projects.json"), join(to, "projects.json"));
  await cp(join(data, "media"), join(to, "media"), { recursive: true });
  const pictures = new Map();
  for (const project of projects) {
    if (!project.banner) continue;
    const { file, width } = project.banner;
    const [key, picture] = await sharePicture(`${project.slug}/${file}`, join(data, "media", project.slug, `${file}-${width}.webp`), project.banner);
    pictures.set(key, picture);
    await writeFile(join(to, "media", project.slug, "share.jpg"), picture);
  }
  await cp(archive, join(to, "archive"), { recursive: true, filter: (path) => !path.endsWith(".md") });
  for (const { path, title, text, picture: screenshot } of old) {
    const source = join(dist, screenshot);
    const [key, picture] = await sharePicture(screenshot, source, await sharp(source).metadata());
    pictures.set(key, picture);
    const share = `${path}rossi-share.jpg`;
    await writeFile(join(to, share), picture);
    // Only in the copy that's served. The old pages themselves stay as they are.
    const page = join(to, path, "index.html");
    const tags = embed({ title, description: text, url: path, share, shareAlt: `A screenshot of ${title}` }).join("\n");
    await writeFile(page, (await readFile(page, "utf8")).replace(/<\/title>/i, (end) => `${end}\n${tags}\n<script src="/archive/back.js" defer></script>`));
  }
  shared = pictures;
  return written;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [build, data] = process.argv.slice(2).map((path) => resolve(path));
  console.log((await writePages({ build, data, to: join(build, "dist") })).join("\n"));
  await rm(join(build, "dist-ssr"), { recursive: true });
}
