import { expect, test } from "vitest";
import projects from "../projects/projects.json";
import { type Filter, filtered, filters } from "./filters";
import type { Project } from "./projects";

const list = projects as unknown as Project[];

test("every project is under at least one filter, and every filter has some", () => {
  for (const project of list) expect((Object.keys(filters) as Filter[]).some((filter) => filtered([project], filter).length), project.kind).toBe(true);
  for (const filter of Object.keys(filters) as Filter[]) expect(filtered(list, filter).length, filter).toBeGreaterThan(0);
  expect(filtered(list)).toBe(list);
});

test("one that runs on both is under both", () => {
  const both = [{ kind: "Mac and iPhone" }] as Project[];
  expect([filtered(both, "desktop"), filtered(both, "phone"), filtered(both, "web")].map((some) => some.length)).toEqual([1, 1, 0]);
});
