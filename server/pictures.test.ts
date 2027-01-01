import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, expect, test } from "vitest";
import { projectPicture } from "../scripts/project-picture.mjs";
import { openOutside } from "./outside.ts";
import { bytesOf, prepare } from "./pictures.ts";
import { openUploads } from "./uploads.ts";

let scratch: string;
beforeAll(async () => void (scratch = await mkdtemp(join(tmpdir(), "rossi-pictures-"))));
afterAll(() => rm(scratch, { recursive: true }));

const svg = (inside: string, size = 'width="24" height="24"') =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ${size}>${inside}</svg>`);
const red = '<rect width="24" height="24" fill="#f00"/>';
const wanted = { slug: "kettle", file: "main", alt: "A kettle" };
const plain = (width: number, height: number, format: "png" | "jpeg" | "tiff" = "png") =>
  sharp({ create: { width, height, channels: 3, background: "#08f" } }).toFormat(format).toBuffer();

test("cuts a picture to the sizes the page uses", async () => {
  const { picture, folder, warnings } = await prepare(await plain(1600, 1000), { ...wanted, caption: "Hot.", show: "0% 0%" }, scratch);
  expect(picture).toEqual({ file: "main", widths: [480, 900, 1400], width: 1400, height: 875, alt: "A kettle", caption: "Hot.", show: "0% 0%" });
  expect((await readdir(folder)).sort()).toEqual(["main-1400.webp", "main-480.webp", "main-900.webp"]);
  expect(warnings).toEqual([]);
});

test("a picture without a background keeps its own outline, without the empty edge around it", async () => {
  const empty = { create: { width: 600, height: 800, channels: 4 as const, background: "#0000" } };
  const phone = await sharp(empty).composite([{ input: await plain(500, 700), left: 40, top: 50 }]).png().toBuffer();
  expect((await prepare(phone, wanted, scratch)).picture).toMatchObject({ cut: true, width: 500, height: 700 });
});

test("draws a small SVG big enough, and says when a photo is too small", async () => {
  expect((await prepare(svg(red), { ...wanted, file: "icon" }, scratch)).picture).toMatchObject({ widths: [128, 256], height: 256 });
  expect((await prepare(svg(red), wanted, scratch)).picture.width).toBe(1400);
  expect((await prepare(await plain(300, 200), wanted, scratch)).warnings).toEqual([expect.stringContaining("only 300 pixels wide")]);
});

test.each([
  ["a page instead of a picture", Buffer.from("<!doctype html><p>hello"), /isn't a picture that can be read/],
  ["an SVG with a file in it", svg('<image href="file:///etc/hostname" width="9" height="9"/>'), /loads "file:\/\/\/etc\/hostname"/],
  ["an SVG with a file beside it", svg('<image xlink:href="secret.png" width="9" height="9"/>'), /loads "secret\.png"/],
  ["an SVG with a web address", svg('<image href="https://example.com/a.png" width="9" height="9"/>'), /loads "https/],
  ["an SVG with a font from elsewhere", svg("<style>@font-face{src:url(https://example.com/a)}</style>"), /loads "https/],
  ["an SVG with an entity", Buffer.from(`<!DOCTYPE svg [<!ENTITY a SYSTEM "file:///etc/hostname">]>${svg("<text>&a;</text>")}`), /loads things from elsewhere|isn't a picture/],
  ["an SVG with an include", svg('<xi:include xmlns:xi="http://www.w3.org/2001/XInclude" href="/etc/hostname" parse="text"/>'), /loads things from elsewhere/],
])("refuses %s", async (_, bytes, message) => {
  await expect(prepare(bytes, wanted, scratch)).rejects.toThrow(message);
});

test("refuses kinds and sizes that are too much", async () => {
  await expect(prepare(await plain(10, 10, "tiff"), wanted, scratch)).rejects.toThrow(/tiff pictures don't work/);
  await expect(prepare(await plain(8000, 5001), wanted, scratch)).rejects.toThrow(/40 megapixels/);
});

// The check on what's in an SVG could miss a clever one. Then the renderer still has nothing to read from.
test("an SVG that gets past the checks still can't see files", async () => {
  const secret = join(scratch, "secret.png");
  await writeFile(secret, await plain(24, 24));
  for (const href of [`file://${secret}`, secret, "secret.png"]) {
    const sneaky = svg(`${red}<image href="${href}" width="24" height="24"/>`);
    await projectPicture(sneaky, "kettle", "sneaky", { alt: "x", to: scratch });
    const { dominant } = await sharp(join(scratch, "kettle/sneaky-100.webp")).stats();
    expect(dominant.b).toBeLessThan(40);
    expect(dominant.r).toBeGreaterThan(200);
  }
});

const nobody = openOutside({ find: async () => [] });
const none = openUploads();
test.each([
  [{}, /exactly one/],
  [{ link: "https://a.example/b", base64: "aGk=" }, /exactly one/],
  [{ upload: "abc" }, /there is no "abc"/],
  [{ base64: "not base64!" }, /isn't base64/],
  [{ github: { repo: "Antoinenz", path: "a.png" } }, /has to be owner\/name/],
  [{ github: { repo: "Antoinenz/fidget", path: "../../other/repo/a.png" } }, /file's place in the repo/],
  [{ link: "a.png" }, /isn't an address/],
])("refuses the source %j", async (source, message) => {
  await expect(bytesOf(source, nobody, none)).rejects.toThrow(message);
});

test("knows where GitHub keeps the picture itself", async () => {
  const from: string[] = [];
  const github = { ...nobody, file: async (link: string) => (from.push(link), Buffer.from("")) };
  await bytesOf({ link: "https://github.com/Antoinenz/fidget/blob/main/docs/a%20b.png?raw=true" }, github, none);
  await bytesOf({ github: { repo: "Antoinenz/fidget", path: "docs/a b.png" } }, github, none);
  await bytesOf({ github: { repo: "Antoinenz/fidget", path: "/docs/a.png", ref: "feat/new" } }, github, none);
  expect(from).toEqual([
    "https://raw.githubusercontent.com/Antoinenz/fidget/main/docs/a%20b.png",
    "https://raw.githubusercontent.com/Antoinenz/fidget/HEAD/docs/a%20b.png",
    "https://raw.githubusercontent.com/Antoinenz/fidget/feat/new/docs/a.png",
  ]);
});
