// Draws the covers in covers.html, a wide one and one for phones, and puts them with the projects' pictures, and one picture for the home page.
// Usage: PLAYWRIGHT=<folder with playwright in its node_modules> node covers/shoot.mjs [slug…]
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { projectPicture } from "../scripts/project-picture.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const { chromium } = createRequire(join(process.env.PLAYWRIGHT ?? process.cwd(), "x.js"))("playwright");
const wanted = process.argv.slice(2);
/** These are also on the home page. */
const home = ["kestrel", "catalogr", "vitrine"];

const browser = await chromium.launch();
// Sharp enough for phones, which put three dots in a pixel. The others are made smaller from that.
const page = await browser.newPage({ viewport: { width: 896, height: 504 }, deviceScaleFactor: 3 });
await page.goto(new URL("covers.html", import.meta.url).href, { waitUntil: "load" });
for (const section of await page.$$("section")) {
  const small = (await section.getAttribute("class")) === "small";
  const slug = (await section.getAttribute("id")).replace(small ? /-phone$/ : "", "");
  if (wanted.length && !wanted.includes(slug)) continue;
  const shot = await section.screenshot();
  if (slug.startsWith("skill-")) {
    await sharp(shot).resize(960).webp({ quality: 86 }).toFile(join(here, `../assets/pictures/${slug}.webp`));
    continue;
  }
  const picture = await projectPicture(shot, slug, small ? "cover-phone" : "cover", { alt: await section.getAttribute("aria-label"), show: "50% 50%" });
  console.log(slug, JSON.stringify(picture));
  if (home.includes(slug) && !small)
    await sharp(shot).resize(1000).webp({ quality: 82 }).toFile(join(here, `../assets/pictures/${slug}.webp`));
}
await browser.close();
