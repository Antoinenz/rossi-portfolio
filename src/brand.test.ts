import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { dark, icons, light, names } from "./brand";
import { isPage } from "./routes";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

test("every file on the brand page is there", () => {
  for (const { file } of [...icons, ...names])
    for (const kind of ["svg", "png"]) expect(existsSync(here(`../public/brand/${file}.${kind}`)), `${file}.${kind}`).toBe(true);
});

test("the colours on the brand page are the ones the site uses", () => {
  const css = readFileSync(here("./globals.css"), "utf8").toUpperCase();
  for (const { name, hex } of [...light, ...dark]) expect(css, name).toContain(hex);
});

test("the brand page is a page, and its files are files", () => {
  expect(isPage("/brand")).toBe(true);
  expect(isPage("/brand/icon.svg")).toBe(false);
});

test("the icons that index.html asks for are there", () => {
  const html = readFileSync(here("../index.html"), "utf8");
  const files = [...html.matchAll(/<link rel="(?:apple-touch-)?icon" href="\/([^"]+)"/g)].map(([, file]) => file);
  expect(files).toEqual(["favicon.ico", "favicon.svg", "apple-touch-icon.png"]);
  for (const file of files) expect(existsSync(here(`../public/${file}`)), file).toBe(true);
});

test("the words on every colour can be read", () => {
  const brightness = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const part = parseInt(hex.slice(at, at + 2), 16) / 255;
      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const { name, hex, dark: night } of [...light, ...dark]) {
    const [low, high] = [brightness(hex), brightness(night ? "#FFFFFF" : "#26214D")].sort((a, b) => a - b);
    expect((high + 0.05) / (low + 0.05), name).toBeGreaterThan(4.5);
  }
});
