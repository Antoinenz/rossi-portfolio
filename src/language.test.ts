import { expect, test } from "vitest";
import { addressIn, pick, split } from "./language";
import { inWords, listed, type Project, when } from "./projects";

test("an address has a language and a page", () => {
  for (const [path, language, page] of [["/", "en", "/"], ["/projects/fidget", "en", "/projects/fidget"], ["/fr", "fr", "/"], ["/fr/projects", "fr", "/projects"], ["/friends", "en", "/friends"]] as const) {
    expect(split(path)).toEqual({ language, page });
    expect(addressIn(language, page)).toBe(path);
  }
});

test("French keeps its spaces on the line", () => {
  expect(pick("fr", "", "Des questions ? « Oui » : 72 %")).toBe("Des questions\u00a0? «\u00a0Oui\u00a0»\u00a0: 72\u00a0%");
  expect(pick("en", "Any questions?", "")).toBe("Any questions?");
});

test("a project's words are in French where they're known", () => {
  const words = inWords({ fr: { Kettle: "Bouilloire" } } as unknown as Project, "fr");
  expect(["Kettle", "Desktop app", "Open usb002.rossi.nz", "Download for Mac", "Code on GitHub", "Tagfill on GitHub", "Something else"].map(words)).toEqual([
    "Bouilloire",
    "Appli de bureau",
    "Ouvrir usb002.rossi.nz",
    "Télécharger pour Mac",
    "Le code sur GitHub",
    "Tagfill sur GitHub",
    "Something else",
  ]);
  expect(listed(["Rust", "Swift"], "fr")).toBe("Rust et Swift");
  expect(when("2026-12", "fr")).toBe("décembre 2026");
});
