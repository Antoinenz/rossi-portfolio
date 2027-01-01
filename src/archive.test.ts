import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { homepages, small } from "./archive";
import { isPage } from "./routes";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const files = (folder: string): string[] =>
  readdirSync(folder).flatMap((name) => {
    const path = `${folder}/${name}`;
    return statSync(path).isDirectory() ? files(path) : path;
  });
const pages = files(`${root}archive`).filter((path) => path.endsWith(".html"));

test("every old site in the list is there", () => {
  for (const { path } of [...homepages, ...small]) expect(existsSync(`${root}${path.slice(1)}index.html`), path).toBe(true);
});

test("old sites load as their own sites, and the list as a page of this one", () => {
  expect(isPage("/archive")).toBe(true);
  for (const { path } of [...homepages, ...small]) expect(isPage(path), path).toBe(false);
});

test("every old page stays out of search results and has a way back", () => {
  for (const page of pages) {
    const html = readFileSync(page, "utf8");
    expect(html, page).toContain('<meta name="robots" content="noindex">');
    expect(html, page).toContain('<a class="rossi-back" href="/archive">');
  }
});

test("every file an old page asks for is there", () => {
  for (const page of pages) {
    const html = readFileSync(page, "utf8").replace(/<!--[\s\S]*?-->/g, "");
    for (const [, to] of html.matchAll(/<(?:link|script|img)\b[^>]*?\s(?:href|src)="([^"#]+)"/g)) {
      if (!to) continue;
      const at = to.startsWith("/") ? `${root}${to.slice(1)}` : fileURLToPath(new URL(to, `file://${page}`));
      expect(existsSync(at), `${to} in ${page}`).toBe(true);
    }
  }
});

test("nothing private and no trackers", () => {
  const words = /hotmail|googletagmanager|gtag\(|discord\.(gg|com)|AIza[\w-]{20}|\b021[ -]?\d{3}|birthDate|\bage 10\b|kit\.fontawesome|docs\.google/i;
  for (const path of files(`${root}archive`).filter((path) => /\.(html|css|js|tsv)$/.test(path)))
    expect(readFileSync(path, "utf8").match(words)?.[0], path).toBeUndefined();
});
