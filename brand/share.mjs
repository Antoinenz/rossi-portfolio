// Draws the pictures for shared links, one for each section of share.html.
// Usage: PLAYWRIGHT=<folder with playwright in its node_modules> node brand/share.mjs
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const { chromium } = createRequire(join(process.env.PLAYWRIGHT ?? process.cwd(), "x.js"))("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await page.goto(new URL("share.html", import.meta.url).href, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
for (const section of await page.locator("section").all()) {
  const file = fileURLToPath(new URL(`../public/${await section.getAttribute("id")}.jpg`, import.meta.url));
  await sharp(await section.screenshot()).resize(1200).jpeg({ quality: 88, mozjpeg: true }).toFile(file);
}
await browser.close();
