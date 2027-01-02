import { expect, test } from "vitest";
import projects from "../projects/projects.json";
import type { Project } from "./projects";
import { paths } from "./routes";
import { facts } from "./search";

const list = projects as unknown as Project[];

test("the home page, the list and every project have facts for search engines", () => {
  const told = paths(list).filter((path) => facts(path, list));
  const english = ["/projects", ...list.map(({ slug }) => `/projects/${slug}`)];
  expect(told).toEqual(["/", ...english, "/fr", ...english.map((path) => `/fr${path}`)]);
});

test("the facts leave out what the pages leave out", () => {
  const all = JSON.stringify(paths(list).map((path) => facts(path, list)));
  expect(all).not.toMatch(/birth|school|telephone|bakery|worksFor/i);
});
