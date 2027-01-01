import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { byMonth, listed, newestFirst, type Picture, type Project, when } from "./projects";

const data = fileURLToPath(new URL("../data/", import.meta.url));
const projects: Project[] = JSON.parse(readFileSync(`${data}projects.json`, "utf8"));

const light = (colour: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(colour.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [dark, bright] = [light(a), light(b)].sort((x, y) => x - y) as [number, number];
  return (bright + 0.05) / (dark + 0.05);
};

const picturesOf = ({ icon, banner, story }: Project) =>
  [icon, banner, ...story.map((block) => ("picture" in block ? block.picture : undefined))].filter(
    (picture) => picture !== undefined,
  );
const filesOf = (picture: Picture) => picture.widths.map((width) => `${picture.file}-${width}.webp`);

test("every project has its own address", () => {
  const slugs = projects.map(({ slug }) => slug);
  expect(new Set(slugs).size).toBe(slugs.length);
});

describe.each(projects.map((project) => [project.slug, project] as const))("%s", (slug, project) => {
  test("has everything its page needs", () => {
    expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(project.date).toMatch(/^20\d\d(-(0[1-9]|1[0-2]))?$/);
    expect(["live", "in progress", "finished"]).toContain(project.status);
    for (const words of [project.name, project.line, project.kind, ...project.made]) expect(words?.trim()).toBeTruthy();
    expect(project.made.length).toBeGreaterThan(0);
    expect(project.links.length).toBeGreaterThan(0);
    expect(project.story.length).toBeGreaterThan(0);
  });

  test("only links to https, once each", () => {
    const places = project.links.map(({ href }) => href);
    expect(new Set(places).size).toBe(places.length);
    for (const { label, href } of project.links) {
      expect(label).toBeTruthy();
      expect(new URL(href).protocol).toBe("https:");
    }
  });

  test("has all its pictures, and no others", () => {
    const pictures = picturesOf(project);
    for (const picture of pictures) {
      expect(picture.alt, `alt of ${picture.file}`).toBeTruthy();
      expect(picture.width).toBe(Math.max(...picture.widths));
      expect(picture.height).toBeGreaterThan(0);
    }
    const folder = `${data}media/${slug}`;
    const there = existsSync(folder) ? readdirSync(folder).sort() : [];
    expect(there).toEqual([...new Set(pictures.flatMap(filesOf))].sort());
  });

  test("has colours that text can be read on", () => {
    const { accent = "", sky = "" } = project;
    expect(accent).toMatch(/^#[0-9a-f]{6}$/);
    expect(sky).toMatch(/^#[0-9a-f]{6}$/);
    expect(contrast("#ffffff", accent), "white on the accent").toBeGreaterThanOrEqual(4.5);
    expect(contrast(accent, "#f9fbff"), "the accent on the sheet").toBeGreaterThanOrEqual(4.5);
    expect(contrast("#181a3c", sky), "the top bar's text on the sky").toBeGreaterThanOrEqual(4.5);
  });

  test("is written in plain words", () => {
    const all = JSON.stringify(project);
    expect(all).not.toMatch(/—|–|<\/?[a-z]/);
    // A link that isn't closed or isn't https would show up as brackets on the page.
    for (const block of project.story)
      if ("text" in block) expect(block.text.replace(/\[[^\]]+\]\(https:\/\/[^)\s]+\)/g, "")).not.toMatch(/[[\]]/);
  });
});

test("goes back in time by year and month", () => {
  const project = (slug: string, date: string) => ({ slug, date }) as Project;
  const list = [project("a", "2025"), project("b", "2026-03"), project("c", "2026-12"), project("d", "2026-12"), project("e", "2025-06")];
  expect(newestFirst(list).map(({ slug }) => slug)).toEqual(["c", "d", "b", "e", "a"]);
  expect(
    byMonth(list).map(({ year, months }) => [year, months.map(({ date, projects }) => [date, projects.length])]),
  ).toEqual([
    ["2026", [["2026-12", 2], ["2026-03", 1]]],
    ["2025", [["2025-06", 1], ["2025", 1]]],
  ]);
});

test("writes dates and lists the way people do", () => {
  expect(when("2026-12")).toBe("December 2026");
  expect(when("2023")).toBe("2023");
  expect(listed(["Rust"])).toBe("Rust");
  expect(listed(["Rust", "Swift", "WebKit"])).toBe("Rust, Swift and WebKit");
});
