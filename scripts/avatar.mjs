// The round picture in the top bar: the head from the portrait, in front of the blue of the home page.
// Usage: node scripts/avatar.mjs [room above the hair, in pixels of the portrait] [where to]
import sharp from "sharp";

const [room = "55", to = "assets/pictures/avatar.webp"] = process.argv.slice(2);
const side = 1000;
const portrait = sharp("assets/source/portrait-cut.png");
const { data, info } = await portrait.clone().raw().toBuffer({ resolveWithObject: true });
const solid = (x, y) => data[(y * info.width + x) * 4 + 3] > 128;
const columns = [...Array(info.width).keys()];

let hair = 0;
while (!columns.some((x) => solid(x, hair))) hair++;
const head = columns.filter((x) => solid(x, hair + 300));
const middle = (head[0] + head.at(-1)) / 2;

const face = await portrait
  .extract({ left: Math.round(middle - side / 2), top: hair - Number(room), width: side, height: side })
  .resize(256, 256)
  .png()
  .toBuffer();
const blue = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><defs><radialGradient id="g" cx="50%" cy="72%" r="62%"><stop offset=".3" stop-color="#003EA1"/><stop offset=".7" stop-color="#5D9BFF"/><stop offset="1" stop-color="#C9DBFA"/></radialGradient></defs><rect width="256" height="256" fill="url(#g)"/></svg>`;
await sharp(Buffer.from(blue)).composite([{ input: face }]).webp({ quality: 90 }).toFile(to);
