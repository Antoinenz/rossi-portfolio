// Gets a picture ready for a project's page: writes it as WebP in a few sizes and prints what to
// put in projects.json. A picture called "icon" becomes a small square.
// Usage: node scripts/project-picture.mjs <picture> <slug> <name> [--alt "…"] [--caption "…"] [--show "50% 0%"] [--to <folder>]
import { mkdir, readdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import sharp from "sharp";

const media = fileURLToPath(new URL("../projects/media", import.meta.url));
const sizes = { icon: [128, 256], picture: [480, 900, 1400] };

/**
 * Cuts off the empty edge and soft shadow that app icons come with. A logo that doesn't fill its square,
 * like a circle, goes on a white tile, so that it looks like the others.
 */
async function square(source) {
  const { data, info } = await source.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  let [left, top, right, bottom, solid] = [width, height, 0, 0, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < 200) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
      solid++;
    }
  if (!solid) throw new Error("this icon is empty");

  const size = Math.max(right - left, bottom - top);
  const cut = sharp(data, { raw: info }).extract({ left, top, width: right - left, height: bottom - top });
  // An app icon covers about 95% of its square: everything but the round corners.
  const room = solid / size ** 2 < 0.9 ? Math.round(size * 0.17) : 0;
  const background = room ? "#fff" : "#0000";
  const whole = await cut.resize({ width: size, height: size, fit: "contain", background }).png().toBuffer();
  if (!room) return whole;
  return sharp(whole)
    .extend({ top: room, bottom: room, left: room, right: room, background })
    .flatten({ background })
    .png()
    .toBuffer();
}

/** Whether all four corners are see-through. */
async function cutOut(source) {
  const { data, info } = await source.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  return [0, width - 1, (height - 1) * width, height * width - 1].every((at) => data[at * 4 + 3] === 0);
}

/**
 * @param {string | Buffer} input Path of the picture, or the picture itself.
 * @param {string} slug
 * @param {string} name
 * @param {{ alt?: string, caption?: string, show?: string, to?: string, read?: import("sharp").SharpOptions }} [options]
 *   `read` is how sharp opens it. Drawings (SVG) get 300 dots per inch without it.
 * @returns {Promise<import("../src/projects.ts").Picture>}
 */
export async function projectPicture(input, slug, name, { alt = "", caption, show, to = media, read } = {}) {
  for (const word of [slug, name])
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(word)) throw new Error(`"${word}" can only have small letters, numbers and dashes`);
  const icon = name === "icon";
  if (!icon && !alt) throw new Error("say what's in the picture with --alt");

  const source = sharp(input, { density: 300, ...read }).rotate();
  const cut = !icon && (await cutOut(source));
  const whole = icon ? await square(source) : await (cut ? source.trim() : source).png().toBuffer();
  const { width: full } = await sharp(whole).metadata();

  // Never bigger than it was: a small screenshot only gets the sizes it can fill.
  const wanted = icon ? sizes.icon : sizes.picture;
  const widths = [...new Set(wanted.map((width) => Math.min(width, full)))];

  const folder = join(to, slug);
  await mkdir(folder, { recursive: true });
  const old = (await readdir(folder)).filter((file) => new RegExp(`^${name}-\\d+\\.webp$`).test(file));
  await Promise.all(old.map((file) => rm(join(folder, file))));

  let height = 0;
  for (const width of widths) {
    const file = join(folder, `${name}-${width}.webp`);
    ({ height } = await sharp(whole).resize({ width }).webp({ quality: 80, effort: 5 }).toFile(file));
  }
  return { file: name, widths, width: widths.at(-1), height, alt, ...(caption && { caption }), ...(show && { show }), ...(cut && { cut }) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const option = { type: "string" };
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { alt: option, caption: option, show: option, to: option },
  });
  const [input, slug, name] = positionals;
  if (!name) {
    console.error('Usage: node scripts/project-picture.mjs <picture> <slug> <name> [--alt "…"] [--caption "…"] [--show "50% 0%"]');
    process.exit(1);
  }
  const picture = await projectPicture(resolve(input), slug, name, { ...values, to: values.to && resolve(values.to) });
  console.log(JSON.stringify(picture, null, 2));
}
