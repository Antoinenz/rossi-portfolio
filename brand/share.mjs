// Draws the picture for shared links.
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
const shot = await page.screenshot();
await browser.close();
await sharp(shot).resize(1200).jpeg({ quality: 88, mozjpeg: true }).toFile(fileURLToPath(new URL("../public/share.jpg", import.meta.url)));
