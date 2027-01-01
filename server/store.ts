// Keeps the projects. Each change makes a new numbered folder with everything in it, data and pictures, and the
// highest number is what's on the site:
//   <data>/versions/00001/{projects.json, media/<slug>/…, change.json}
//   <data>/drafts   half-made versions, emptied at every start
// A version is never written to again. Pictures that didn't change are the same file on disk as in the version before.
import { cp, link, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Project } from "../src/projects.ts";
import { filesOf, picturesOf, problems, Refused } from "./check.ts";
import { inTurn } from "./turn.ts";

export type Change = { number: number; at: string; project: string; what: string };
export type Draft = { projects: Project[]; media: string };
/** Changes the draft and says to which project and in what way. */
export type Edit = (draft: Draft) => Promise<{ project: string; what: string }>;
/** Writes the site for a version somewhere out of sight, and gives back what puts it in place. */
export type Publish = (data: string) => Promise<() => Promise<void>>;

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
const readJson = async (path: string) => JSON.parse(await readFile(path, "utf8"));
const list = (folder: string) => readdir(folder).catch((): string[] => []);

/** The same files under another folder, without using more disk. */
export async function linkFolder(from: string, to: string) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const [old, fresh] = [join(from, entry.name), join(to, entry.name)];
    if (entry.isDirectory()) await linkFolder(old, fresh);
    else await link(old, fresh);
  }
}

/** Makes sure every picture of a project is there, and takes out the ones it no longer uses. */
async function settle(media: string, slug: string, project: Project | undefined) {
  const folder = join(media, slug);
  const wanted = new Set(project ? picturesOf(project).flatMap(filesOf) : []);
  const there = await list(folder);
  const missing = [...wanted].filter((file) => !there.includes(file));
  if (missing.length) throw new Error(`${slug} has no ${missing.join(", ")}`);
  if (!wanted.size) return rm(folder, { recursive: true, force: true });
  for (const file of there) if (!wanted.has(file)) await rm(join(folder, file));
}

export async function openStore({ dir, seed, publish }: { dir: string; seed: string; publish: Publish }) {
  const versions = join(dir, "versions");
  const drafts = join(dir, "drafts");
  const folderOf = (number: number) => join(versions, String(number).padStart(5, "0"));
  const turn = inTurn();

  await rm(drafts, { recursive: true, force: true });
  await mkdir(drafts, { recursive: true });
  await mkdir(versions, { recursive: true });

  /** Writes what's left of a version, then the site, and only then makes both count. */
  async function commit(draft: string, projects: Project[], change: Change) {
    await writeFile(join(draft, "projects.json"), json(projects), { flush: true });
    await writeFile(join(draft, "change.json"), json(change), { flush: true });
    const putInPlace = await publish(draft);
    await rename(draft, folderOf(change.number));
    await putInPlace();
  }

  const now = () => new Date().toISOString();
  const numbers = (await readdir(versions)).filter((name) => /^\d+$/.test(name)).map(Number);
  if (numbers.length) await (await publish(folderOf(Math.max(...numbers))))();
  else {
    const draft = await mkdtemp(join(drafts, "version-"));
    await cp(join(seed, "media"), join(draft, "media"), { recursive: true });
    await commit(draft, await readJson(join(seed, "projects.json")), {
      number: 1,
      at: now(),
      project: "",
      what: "Started with the projects from the repo",
    });
    numbers.push(1);
  }

  const changes: Change[] = [];
  for (const number of numbers.sort((a, b) => a - b)) changes.push(await readJson(join(folderOf(number), "change.json")));
  let projects: Project[] = await readJson(join(folderOf(changes.at(-1)!.number), "projects.json"));

  return {
    drafts,
    changes: (): readonly Change[] => changes,
    projects: (): Project[] => structuredClone(projects),
    /** The projects and pictures right before a change. */
    async before(number: number): Promise<Draft> {
      const at = changes.findIndex((change) => change.number === number);
      const folder = folderOf(changes[at - 1]!.number);
      return { projects: await readJson(join(folder, "projects.json")), media: join(folder, "media") };
    },

    change: (edit: Edit): Promise<Change> =>
      turn(async () => {
        const latest = changes.at(-1)!.number;
        const draft = await mkdtemp(join(drafts, "version-"));
        try {
          const media = join(draft, "media");
          await linkFolder(join(folderOf(latest), "media"), media);
          const next = structuredClone(projects);
          const { project: slug, what } = await edit({ projects: next, media });

          const project = next.find((one) => one.slug === slug);
          const wrong = project ? problems(project) : [];
          if (wrong.length) throw new Refused(wrong.join("\n"));
          await settle(media, slug, project);

          const change = { number: latest + 1, at: now(), project: slug, what };
          await commit(draft, next, change);
          projects = next;
          changes.push(change);
          return change;
        } catch (error) {
          await rm(draft, { recursive: true, force: true });
          throw error;
        }
      }),

    /** Waits for the changes that are under way. */
    settled: () => turn(async () => {}),
  };
}

export type Store = Awaited<ReturnType<typeof openStore>>;
