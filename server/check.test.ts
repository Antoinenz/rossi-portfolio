import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import type { Project } from "../src/projects.ts";
import { linksOf, problems } from "./check.ts";

const projects: Project[] = JSON.parse(readFileSync(new URL("../projects/projects.json", import.meta.url), "utf8"));

const good: Project = {
  slug: "kettle-timer",
  name: "Kettle timer",
  line: "Tells you when the water is hot",
  date: "2026-12",
  status: "live",
  kind: "Mac app",
  made: ["Swift"],
  links: [{ label: "Code on GitHub", href: "https://github.com/Antoinenz/kettle-timer" }],
  story: [{ text: "I kept forgetting the kettle. Now it [rings](https://example.com/bell)." }],
  accent: "#0c7460",
};

test.each(projects.map((project) => [project.slug, project] as const))("%s, which is in the repo, is fine", (_, project) => {
  expect(problems(project)).toEqual([]);
});

test.each<[string, Partial<Project>, RegExp]>([
  ["a slug with capitals", { slug: "Kettle" }, /^slug: small letters/],
  ["a slug that leaves the folder", { slug: "../kettle" }, /^slug: small letters/],
  ["no name", { name: " " }, /^name: is empty/],
  ["a name that's too long", { name: "k".repeat(33) }, /^name: 33 characters, and 32 is the most/],
  ["a date with a day", { date: "2026-12-04" }, /^date: .* has to be YYYY-MM/],
  ["a month that doesn't exist", { date: "2026-13" }, /^date: .* has to be YYYY-MM/],
  ["a date in the future", { date: "2099" }, /^date: 2099 is in the future/],
  ["a status it doesn't know", { status: "done" as "live" }, /^status: has to be one of live, in progress, finished/],
  ["French for something it doesn't say", { fr: { "Not there": "Pas là" } }, /^fr, "Not there": that isn't a text/],
  ["French with another link", { fr: { [(good.story[0] as { text: string }).text]: "Elle [sonne](https://example.com/other)." } }, /same links as the English/],
  ["French with a long dash", { fr: { "Tells you when the water is hot": "L’eau — chaude" } }, /em or en dash/],
  ["no tools", { made: [] }, /^made: needs 1 to 6/],
  ["too many links", { links: [1, 2, 3, 4, 5].map((n) => ({ label: `Open ${n}`, href: `https://example.com/${n}` })) }, /^links: 4 is the most/],
  ["an http link", { links: [{ label: "Open", href: "http://example.com" }] }, /has to start with https/],
  ["a link that isn't one", { links: [{ label: "Open", href: "example.com" }] }, /isn't an address/],
  ["a link into the home network", { links: [{ label: "Open", href: "https://general.example.ts.net:8444" }] }, /can't be opened from outside/],
  ["a link to an IP address", { links: [{ label: "Open", href: "https://192.168.1.4/" }] }, /can't be opened from outside/],
  ["a link with a password", { links: [{ label: "Open", href: "https://me:secret@example.com" }] }, /name or password in its address/],
  ["an em dash", { line: "Hot water — now" }, /^line: has an em or en dash/],
  ["an en dash", { story: [{ text: "Takes 2–3 minutes." }] }, /^story, block 1: has an em or en dash/],
  ["HTML", { story: [{ text: "It is <b>hot</b>." }] }, /has HTML in it/],
  ["an IP address in the text", { story: [{ text: "It runs on 192.168.1.20 at home." }] }, /has an IP address/],
  ["an internal host name", { story: [{ text: "It runs on kitchen.lan at home." }] }, /private network/],
  ["a paragraph that's too long", { story: [{ text: "a".repeat(401) }] }, /^story, block 1: 401 characters/],
  ["two paragraphs in one block", { story: [{ text: "One.\n\nTwo." }] }, /line break/],
  ["a broken link in the text", { story: [{ text: "See [this](http://example.com)." }] }, /square brackets only work as a link/],
  ["only a heading", { story: [{ heading: "Hot" }] }, /needs at least one paragraph/],
  ["a colour by name", { accent: "green" }, /^accent: "green" has to be a colour like/],
  ["a picture without alt", { banner: { file: "pot", widths: [480], width: 480, height: 300, alt: "" } }, /picture "pot": needs alt/],
  ["a banner for phones and no other", { phone: { file: "pot", widths: [480], width: 480, height: 320, alt: "A pot" } }, /phone: is only for phones/],
  ["a crop that isn't one", { banner: { file: "pot", widths: [480], width: 480, height: 300, alt: "A pot", show: "top" } }, /two percentages/],
])("refuses %s", (_, change, message) => {
  const wrong = problems({ ...good, ...change });
  expect(wrong).toHaveLength(1);
  expect(wrong[0]).toMatch(message);
});

test("offers an accent that works instead of one that doesn't", () => {
  const [wrong] = problems({ ...good, accent: "#7a7a7a" });
  const offered = wrong!.match(/(#[0-9a-f]{6}) works/)![1];
  expect(problems({ ...good, accent: offered })).toEqual([]);
});

test("says everything that's wrong at once", () => {
  expect(problems({ ...good, name: "", date: "soon", accent: "#ffffff" })).toHaveLength(3);
});

test("knows the links in buttons and in the text", () => {
  expect(linksOf(good)).toEqual(["https://github.com/Antoinenz/kettle-timer", "https://example.com/bell"]);
});
