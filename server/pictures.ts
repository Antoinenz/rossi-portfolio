// From an upload, a link, a file on GitHub or base64 to the WebP files a page shows.
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp, { type SharpOptions } from "sharp";
import type { Picture } from "../src/projects.ts";
import { projectPicture } from "../scripts/project-picture.mjs";
import { Refused } from "./check.ts";
import type { Outside } from "./outside.ts";
import { inTurn } from "./turn.ts";
import type { Uploads } from "./uploads.ts";

export const mostBytes = 10 * 2 ** 20;
const mostPixels = 40_000_000;
const tooManyPixels = "that picture has more than 40 megapixels, make it smaller first";

export type Source = { upload?: string; link?: string; github?: { repo: string; path: string; ref?: string }; base64?: string };

const raw = (repo: string, ref: string, path: string) =>
  `https://raw.githubusercontent.com/${repo}/${[...ref.split("/"), ...path.split("/")].map(encodeURIComponent).join("/")}`;

/** GitHub's page about a picture isn't the picture. */
const direct = (link: string) => {
  const page = link.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/(?:blob|raw)\/([^?#]+)/);
  return page ? `https://raw.githubusercontent.com/${page[1]}/${page[2]}` : link;
};

export async function bytesOf({ upload, link, github, base64 }: Source, outside: Outside, uploads: Pick<Uploads, "get">): Promise<Buffer> {
  if ([upload, link, github, base64].filter((one) => one !== undefined).length !== 1)
    throw new Refused("give exactly one of upload, link, github or base64, that's where the picture comes from");

  if (upload !== undefined) return uploads.get(upload);
  if (base64 !== undefined) {
    const text = base64.replace(/^data:[^,]*,/, "").replace(/\s/g, "");
    if (!/^[\w+/-]+=*$/.test(text)) throw new Refused("base64: that isn't base64. Send only the encoded file, or use link or github");
    const bytes = Buffer.from(text, "base64");
    if (bytes.length > mostBytes) throw new Refused(`base64: bigger than ${mostBytes / 2 ** 20} MB, make the picture smaller first`);
    return bytes;
  }
  if (github) {
    const { repo, path, ref = "HEAD" } = github;
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Refused(`github, repo: has to be owner/name, like "Antoinenz/fidget"`);
    const clean = path.replace(/^\.?\//, "");
    if (!clean || [...clean.split("/"), ...ref.split("/")].some((part) => !part || part === "." || part === ".."))
      throw new Refused(`github, path: has to be the file's place in the repo, like "docs/screenshots/main.png"`);
    return outside.file(raw(repo, ref, clean), mostBytes);
  }
  if (!URL.canParse(link!)) throw new Refused(`link: "${link}" isn't an address, write it in full with https://`);
  return outside.file(direct(link!), mostBytes);
}

/**
 * sharp gets the picture as bytes, so an SVG has no folder to read other files from, and its renderer never
 * uses the network. This is so that one which needs them is refused instead of drawn with holes in it.
 */
function checkSvg(svg: string) {
  if (/<!ENTITY|<!DOCTYPE[^>]*\[|<(\w+:)?include\b|<\?xml-stylesheet|@import/i.test(svg))
    throw new Refused("this SVG loads things from elsewhere (an entity, an include or a stylesheet). Export it as a PNG");
  for (const [, place] of [...svg.matchAll(/(?:href|src)\s*=\s*["']\s*([^"']*)/gi), ...svg.matchAll(/url\(\s*["']?\s*([^"')]*)/gi)])
    if (place && !/^(#|data:image\/(png|jpe?g|webp|gif)[;,])/i.test(place))
      throw new Refused(`this SVG loads "${place.slice(0, 80)}", and only what's inside the file can be used. Export it as a PNG`);
}

const turn = inTurn();

export type Wanted = { slug: string; file: string; alt: string; caption?: string; show?: string };
export type Ready = { picture: Picture; folder: string; warnings: string[] };

/** Writes the picture in all its sizes into a folder of its own under `scratch`. Whoever asked takes it from there. */
export const prepare = (bytes: Buffer, { slug, file, alt, caption, show }: Wanted, scratch: string): Promise<Ready> =>
  turn(async () => {
    const warnings: string[] = [];
    const read: SharpOptions = { limitInputPixels: mostPixels };
    const { format, width, height } = await sharp(bytes, read)
      .metadata()
      .catch((error: Error) => {
        if (/pixel limit/i.test(error.message)) throw new Refused(tooManyPixels);
        throw new Refused("that isn't a picture that can be read. Use PNG, JPEG, WebP, AVIF, GIF or SVG, and link to the file itself");
      });
    if (!["png", "jpeg", "webp", "heif", "gif", "svg"].includes(format))
      throw new Refused(`${format} pictures don't work here, use PNG, JPEG, WebP, AVIF, GIF or SVG`);
    if (format === "svg") {
      const svg = bytes.toString("utf8");
      checkSvg(svg);
      if (/<text\b/i.test(svg))
        warnings.push("The SVG has text in it, and this server may not have its font. Check how it looks, or turn the text into outlines.");
      // A drawing has no size of its own, so it's drawn as big as the page can use.
      read.density = Math.min(100_000, Math.max(1, (72 * (file === "icon" ? 512 : 1400)) / Math.max(width, height)));
    } else if (width * height > mostPixels) throw new Refused(tooManyPixels);

    const folder = await mkdtemp(join(scratch, "picture-"));
    try {
      const picture: Picture = await projectPicture(bytes, slug, file, { alt, caption, show, to: folder, read });
      if (file === "icon" && picture.width < 128)
        warnings.push(`The icon is only ${picture.width} pixels wide and will look blurry. 256 or more is good.`);
      if (file !== "icon" && picture.width < 900)
        warnings.push(`"${file}" is only ${picture.width} pixels wide and may look blurry. 1400 or more is good.`);
      return { picture, folder: join(folder, slug), warnings };
    } catch (error) {
      await rm(folder, { recursive: true, force: true });
      if (error instanceof Error && /pixel limit|this icon is empty|unsupported|corrupt|premature/i.test(error.message))
        throw new Refused(`that picture can't be used: ${error.message}`);
      throw error;
    }
  });
