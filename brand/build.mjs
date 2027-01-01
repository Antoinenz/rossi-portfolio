// Draws the icon and the name in every version and size. See docs/brand/README.md.
// Usage: node brand/build.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const site = here("../public/");
const files = here("../public/brand/");

const blue = "#0054DB";
const light = "#5D9BFF";
const ink = "#26214D";

const size = 96;
const middle = size / 2;

/**
 * The A, in a square of 96. Its legs are longer than the circle is tall, so they run off the edge.
 * The bar is from 60 to 72: whole pixels at 16, 32 and 48.
 * `more` makes every stroke that much wider on both sides.
 */
function letter(more = 0) {
  const line = (x0, y0, x1, y1) => (y) => x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  const outside = line(8.5, -1, 43, 96.5);
  const inside = line(0, 17, 27.5, 96.5);
  return {
    outside: (y) => outside(y) + more,
    inside: (y) => Math.max(0, inside(y) - more),
    point: 17 + more * 2.9,
    bar: [60 - more, 72 + more],
  };
}

const at = (x, y) => `${+(middle + x).toFixed(3)} ${+y.toFixed(3)}`;

/** Where a side of the A crosses the circle, looking from the middle towards the top or the bottom. */
function crossing(side, towards) {
  let [near, far] = towards === "top" ? [middle, 0] : [middle, size];
  for (let i = 0; i < 50; i++) {
    const y = (near + far) / 2;
    if (Math.hypot(side(y), y - middle) < middle) near = y;
    else far = y;
  }
  return [side(near), near];
}

const arc = (x, y, sweep) => `A${middle} ${middle} 0 0 ${sweep} ${at(x, y)}`;

/** The sky: what's left of the circle around and inside the A. */
function sky() {
  const { outside, inside, point, bar } = letter();
  const [x1, y1] = crossing(outside, "top");
  const [x2, y2] = crossing(outside, "bottom");
  const [x3, y3] = crossing(inside, "bottom");
  return [
    `M${at(-x1, y1)}${arc(-x2, y2, 0)}Z`,
    `M${at(x1, y1)}${arc(x2, y2, 1)}Z`,
    `M${at(0, point)}L${at(inside(bar[0]), bar[0])}L${at(-inside(bar[0]), bar[0])}Z`,
    `M${at(-inside(bar[1]), bar[1])}L${at(inside(bar[1]), bar[1])}L${at(x3, y3)}${arc(-x3, y3, 1)}Z`,
  ].join("");
}

/** The A inside the circle. A bit wider than it looks, so nothing shows through between it and the sky on top. */
function round() {
  const { outside, inside, point, bar } = letter(0.3);
  const [x1, y1] = crossing(outside, "top");
  const [x2, y2] = crossing(outside, "bottom");
  const [x3, y3] = crossing(inside, "bottom");
  return [
    `M${at(-x1, y1)}${arc(x1, y1, 1)}L${at(x2, y2)}${arc(x3, y3, 1)}L${at(inside(bar[1]), bar[1])}`,
    `L${at(-inside(bar[1]), bar[1])}L${at(-x3, y3)}${arc(-x2, y2, 1)}Z`,
    `M${at(0, point)}L${at(-inside(bar[0]), bar[0])}L${at(inside(bar[0]), bar[0])}Z`,
  ].join("");
}

/** The A in a full square, for places that cut their own shape out of it, like a home screen. */
function square() {
  const { outside, inside, point, bar } = letter();
  return [
    `M${at(-outside(0), 0)}L${at(outside(0), 0)}L${at(outside(size), size)}L${at(inside(size), size)}`,
    `L${at(inside(bar[1]), bar[1])}L${at(-inside(bar[1]), bar[1])}L${at(-inside(size), size)}L${at(-outside(size), size)}Z`,
    `M${at(0, point)}L${at(-inside(bar[0]), bar[0])}L${at(inside(bar[0]), bar[0])}Z`,
  ].join("");
}

const svg = (width, height, inside) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${inside}</svg>\n`;

const gradient = `<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${size}"><stop stop-color="${blue}"/><stop offset="1" stop-color="${light}"/></linearGradient>`;

const icon = svg(size, size, `${gradient}<path fill="#fff" d="${round()}"/><path fill="url(#sky)" d="${sky()}"/>`);
const one = (colour) => svg(size, size, `<path fill="${colour}" d="${sky()}"/>`);
const tile = svg(size, size, `${gradient}<path fill="url(#sky)" d="M0 0h${size}v${size}H0z"/><path fill="#fff" d="${square()}"/>`);

// The name is the drawing that's at the bottom of every page.
const footer = await readFile(here("../src/components/Footer/AntoineRossi.tsx"), "utf8");
const name = (colour) => svg(1322, 166, `<path fill="${colour}" d="${footer.match(/ d="([^"]+)"/)[1]}"/>`);

const drawings = {
  icon,
  "icon-ink": one(ink),
  "icon-white": one("#fff"),
  "icon-square": tile,
  "name-ink": name(ink),
  "name-white": name("#fff"),
};

/** A drawing as a picture, this many pixels wide. */
const png = (drawing, width) => {
  const own = Number(drawing.match(/width="(\d+)"/)[1]);
  return sharp(Buffer.from(drawing), { density: (72 * width) / own }).resize({ width }).png({ compressionLevel: 9 });
};

/** An .ico with PNGs in it, which every browser since Internet Explorer 11 can read. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let start = head.length;
  pictures.forEach(({ width, data }, i) => {
    const entry = 6 + 16 * i;
    head.writeUInt8(width, entry);
    head.writeUInt8(width, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(data.length, entry + 8);
    head.writeUInt32LE(start, entry + 12);
    start += data.length;
  });
  return Buffer.concat([head, ...pictures.map(({ data }) => data)]);
}

await mkdir(files, { recursive: true });
for (const [file, drawing] of Object.entries(drawings)) {
  await writeFile(`${files}${file}.svg`, drawing);
  await png(drawing, file.startsWith("name") ? 2000 : 1024).toFile(`${files}${file}.png`);
}

// What browsers and phones ask for by name.
await writeFile(`${site}favicon.svg`, icon);
const small = await Promise.all([16, 32, 48].map(async (width) => ({ width, data: await png(icon, width).toBuffer() })));
await writeFile(`${site}favicon.ico`, ico(small));
await png(tile, 180).flatten().toFile(`${site}apple-touch-icon.png`);
for (const width of [192, 512]) {
  await png(icon, width).toFile(`${files}icon-${width}.png`);
  await png(tile, width).flatten().toFile(`${files}icon-square-${width}.png`);
}
const sized = (file, purpose) =>
  [192, 512].map((width) => ({ src: `/brand/${file}-${width}.png`, sizes: `${width}x${width}`, type: "image/png", purpose }));
const manifest = {
  name: "Antoine Rossi",
  start_url: "/",
  display: "browser",
  background_color: "#E1E7F0",
  icons: [...sized("icon", "any"), ...sized("icon-square", "maskable")],
};
await writeFile(`${site}site.webmanifest`, `${JSON.stringify(manifest, null, 2)}\n`);
