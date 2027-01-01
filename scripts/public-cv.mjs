// Makes the CV for the website from the private one: same page, without the
// phone number, the age, and the names that say where to find him in the week.
// Usage: CHROME=/path/to/chrome node scripts/public-cv.mjs <checkout of Antoinenz/cv>
import { execFileSync } from "node:child_process";
import { copyFile, cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = resolve(process.argv[2] ?? "../cv");
const { parse, stringify } = createRequire(join(source, "package.json"))("yaml");
const work = await mkdtemp(join(tmpdir(), "public-cv-"));

try {
  await cp(source, work, { recursive: true, filter: (path) => !/\/(\.git|output|letters|build)$/.test(path) });
  // The letters stay out, but the renderer looks for the folder.
  await mkdir(join(work, "letters"));
  await copyFile(
    fileURLToPath(new URL("../assets/source/cv-photo.png", import.meta.url)),
    join(work, "assets/photo.png"),
  );
  const cv = parse(await readFile(join(source, "cv.yaml"), "utf8"));

  delete cv.profile.birthdate;
  cv.contact = cv.contact.filter((row) => row.type !== "phone" && row.type !== "age");

  for (const item of cv.sections.flatMap((section) => section.items)) {
    if (item.org === "La Tropézienne") {
      Object.assign(item, { org: "French bakery and café", meta: "Auckland · since late 2025" });
      delete item.link;
      delete item.logo;
    }
    if (item.titleBold === "Takapuna Grammar School") {
      Object.assign(item, { title: "NCEA", titleBold: "Level 3" });
      delete item.logo;
    }
    if (item.titleBold === "Brevet") {
      Object.assign(item, { school: "Vendée, France", sub: "2023–25" });
      delete item.logo;
    }
    // Its repo is private, so the link would go nowhere.
    if (item.link === "github.com/Antoinenz/stems") {
      item.tag = "Not public yet";
      delete item.link;
    }
  }

  await writeFile(join(work, "cv.yaml"), stringify(cv));
  execFileSync(process.execPath, ["src/render.mjs"], { cwd: work, stdio: "inherit" });
  await copyFile(join(work, "output/cv.pdf"), fileURLToPath(new URL("../public/cv.pdf", import.meta.url)));
} finally {
  await rm(work, { recursive: true });
}
