// Whole sites of other projects, each at rossi.nz/<name>/. Every upload makes a new numbered folder, and the highest
// number is what visitors see. An empty folder means the site was taken off.
//   <data>/sites/<name>/00001/{index.html, …}
import { mkdir, mkdtemp, readdir, readFile, rename, rm, stat } from "node:fs/promises";
import { extname, join, posix } from "node:path";
import { extract } from "tar";
import type { Project } from "../src/projects.ts";
import { Refused, slugPattern } from "./check.ts";
import { before, type Site, types } from "./public.ts";
import { inTurn } from "./turn.ts";

const MB = 2 ** 20;
export const most = { packed: 100 * MB, unpacked: 250 * MB, files: 5000, name: 40, kept: 5 };

/**
 * The sites at /<name>/ that aren't uploads but programs of their own, which the proxy in front sends there. This program
 * never sees their visitors, so it only knows them from a project that links to one.
 */
export function elsewhere(projects: Project[], uploads: { name: string }[], address: string) {
  const found = new Map<string, { name: string; project: string }>();
  for (const { slug, links } of projects)
    for (const { href } of links) {
      const name = href.startsWith(`${address}/`) && href.slice(address.length).match(/^\/([a-z0-9-]+)\/?$/)?.[1];
      if (name && !ours.has(name) && !before[`/${name}`] && !uploads.some((one) => one.name === name)) found.set(name, { name, project: slug });
    }
  return [...found.values()];
}

/** Addresses the site has for itself, or could want one day. */
const ours = new Set("404 500 about admin api archive assets blog brand contact cv download en fr invite links mcp media mine now photos privacy projects sites upload uses visit visits www".split(" "));

export type Hosted = { name: string; number: number; at: string; files: number; size: number; listed: boolean };
type Found = { path: string; size: number };

const list = (folder: string) => readdir(folder).catch((): string[] => []);
const few = (paths: string[]) => paths.slice(0, 5).join(", ") + (paths.length > 5 ? ` and ${paths.length - 5} more` : "");

async function filesIn(folder: string, at = ""): Promise<Found[]> {
  const all: Found[] = [];
  for (const entry of await readdir(join(folder, at), { withFileTypes: true })) {
    const path = posix.join(at, entry.name);
    if (entry.isDirectory()) all.push(...(await filesIn(folder, path)));
    else all.push({ path, size: (await stat(join(folder, path))).size });
  }
  return all;
}

/** Unpacks only plain files and folders. Hidden ones stay out, a Mac adds some by itself. */
async function unpack(body: AsyncIterable<Uint8Array>, to: string) {
  let [packed, unpacked, files] = [0, 0, 0];
  const odd: string[] = [];
  async function* counted() {
    for await (const part of body) {
      packed += part.length;
      if (packed > most.packed) throw new Refused(`bigger than ${most.packed / MB} MB. Downloads belong in a GitHub release`);
      yield part;
    }
  }
  const fits = () => unpacked <= most.unpacked && files <= most.files;
  const wanted = (path: string, { type, size = 0 }: { type: string; size?: number }) => {
    if (path.split("/").some((part) => part.startsWith(".") && part !== ".")) return false;
    if (type === "Directory") return true;
    if (type !== "File" && type !== "OldFile") {
      odd.push(path);
      return false;
    }
    unpacked += size;
    files += 1;
    return fits();
  };
  try {
    await extract({ input: counted(), cwd: to, strict: true, preserveOwner: false, filter: wanted });
  } catch (error) {
    if (error instanceof Refused || typeof (error as NodeJS.ErrnoException).errno === "number") throw error;
    throw new Refused(`this doesn't unpack as a .tar.gz (${(error as Error).message})`);
  }
  if (!fits()) throw new Refused(`more than ${most.files} files, or ${most.unpacked / MB} MB when it's unpacked`);
  if (odd.length) throw new Refused(`only plain files and folders can go in, and these are links or something else: ${few(odd)}`);
}

/** What the page asks for at the top of rossi.nz, where its files aren't, and files it asks for that aren't there. */
async function inspect(folder: string, name: string, files: Found[], taken: (path: string) => Promise<boolean>) {
  const there = new Set(files.map(({ path }) => path));
  const [outside, missing] = [new Set<string>(), new Set<string>()];
  for (const { path, size } of files) {
    if (!/\.(html|css)$/.test(path) || size > 5 * MB) continue;
    const text = (await readFile(join(folder, path), "utf8")).replace(/<!--[\s\S]*?-->/g, "");
    const asked = path.endsWith(".css")
      ? text.matchAll(/url\(\s*["']?([^"')\s]+)/g)
      : text.matchAll(/<(?:link|script|img|source|video|audio|iframe)\b[^>]*?\s(?:href|src|poster)=["']([^"'#?]+)/g);
    for (const [, to = ""] of asked) {
      if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(to)) continue;
      let full: string;
      try {
        full = decodeURIComponent(posix.resolve("/", name, posix.dirname(path), to.replace(/[?#].*/, "")));
      } catch {
        continue;
      }
      if (!extname(full)) continue;
      if (!full.startsWith(`/${name}/`)) {
        if (!(await taken(full))) outside.add(full);
      } else if (!there.has(full.slice(name.length + 2))) missing.add(full);
    }
  }
  if (outside.size)
    throw new Refused(
      `it asks for files at the top of rossi.nz, and it will be in /${name}/: ${few([...outside])}. ` +
        `Build it for that address (Vite: base: "/${name}/"), or use links without a slash in front`,
    );

  const home = await readFile(join(folder, "index.html"), "utf8");
  const other = [...new Set(files.map(({ path }) => extname(path)).filter((end) => !types[end]))];
  return [
    ...(missing.size ? [`it asks for files that aren't in it: ${few([...missing])}`] : []),
    ...(other.length ? [`visitors don't get files that end in ${other.map((end) => end || "nothing").join(", ")} (see types in server/public.ts)`] : []),
    ...(/<title>\s*\S/.test(home) ? [] : ["index.html has no title"]),
    ...(/name=["']description["']/.test(home) ? [] : ["index.html has no description, and search engines show that"]),
    ...(/property=["']og:image["']/.test(home) ? [] : ["index.html has no og:image, so a shared link has no picture"]),
    ...(/property=["']og:image["'][^>]+content=["'](?!https?:)/.test(home) ? ["og:image has to be a whole address, with https:// in front"] : []),
  ];
}

type Parts = {
  data: string;
  drafts: string;
  /** Whether the main site has a file there already. */
  taken: (path: string) => Promise<boolean>;
  /** Called after every change. */
  changed: () => Promise<void>;
};

export async function openHosted({ data, drafts, taken, changed }: Parts) {
  const root = join(data, "sites");
  const turn = inTurn();
  const live = new Map<string, { site: Site; about: Hosted }>();
  const folderOf = (name: string, number: number) => join(root, name, String(number).padStart(5, "0"));
  const numbersOf = async (name: string) =>
    (await list(join(root, name))).filter((one) => /^\d+$/.test(one)).map(Number).sort((a, b) => a - b);

  /** Puts the highest number in place, or takes the site off if that one is empty. */
  async function look(name: string) {
    const number = (await numbersOf(name)).at(-1);
    const folder = number === undefined ? "" : folderOf(name, number);
    const home = folder && (await readFile(join(folder, "index.html"), "utf8").catch(() => ""));
    if (!home) return void live.delete(name);
    const files = await filesIn(folder);
    live.set(name, {
      site: { folder, tags: new Map() },
      about: {
        name,
        number: number!,
        at: (await stat(folder)).mtime.toISOString(),
        files: files.length,
        size: files.reduce((sum, { size }) => sum + size, 0),
        listed: !/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(home),
      },
    });
  }

  /** Puts a finished folder on top of the others, and lets go of the oldest. */
  async function add(name: string, folder: string) {
    const numbers = await numbersOf(name);
    await mkdir(join(root, name), { recursive: true });
    await rename(folder, folderOf(name, (numbers.at(-1) ?? 0) + 1));
    await look(name);
    await changed();
    for (const old of numbers.slice(0, Math.max(0, numbers.length + 1 - most.kept))) await rm(folderOf(name, old), { recursive: true });
  }

  const known = (name: string) => {
    const found = live.get(name);
    if (!found) throw new Refused(`there is no site at /${name}/, list_sites has them all`);
    return found.about;
  };

  await mkdir(root, { recursive: true });
  for (const name of await list(root)) await look(name);

  return {
    /** The site with that name, for the public side. */
    find: (name: string) => live.get(name)?.site,
    list: () => [...live.values()].map(({ about }) => about).sort((a, b) => a.name.localeCompare(b.name)),

    async put(name: string, body: AsyncIterable<Uint8Array>): Promise<{ about: Hosted; warnings: string[] }> {
      if (!slugPattern.test(name) || name.length > most.name)
        throw new Refused(`"${name}" can't be an address. Use small letters, numbers and dashes, at most ${most.name} characters`);
      if (ours.has(name) || before[`/${name}`] || (!live.has(name) && ((await taken(`/${name}.html`)) || (await taken(`/${name}`)))))
        throw new Refused(`/${name} belongs to the site itself, choose another name`);
      const folder = await mkdtemp(join(drafts, "site-"));
      try {
        await unpack(body, folder);
        const files = await filesIn(folder);
        if (!files.some(({ path }) => path === "index.html")) {
          const inner = files.find(({ path }) => /^[^/]+\/index\.html$/.test(path))?.path.split("/")[0];
          throw new Refused(inner ? `index.html is in ${inner}/, and has to be at the top. Pack what's in the folder: tar -C ${inner} -czf - .` : "there is no index.html at the top");
        }
        const warnings = await inspect(folder, name, files, taken);
        return await turn(async () => {
          await add(name, folder);
          return { about: known(name), warnings };
        });
      } finally {
        await rm(folder, { recursive: true, force: true });
      }
    },

    /** Back to the upload before this one. Also brings back a site that was taken off. */
    undo: (name: string) =>
      turn(async () => {
        const numbers = slugPattern.test(name) ? await numbersOf(name) : [];
        if (!numbers.length) throw new Refused(`there is no site at /${name}/, list_sites has them all`);
        if (numbers.length === 1) throw new Refused(`this is the only upload of /${name}/ that's left. remove_site takes it off`);
        await rm(folderOf(name, numbers.at(-1)!), { recursive: true });
        await look(name);
        await changed();
        return live.get(name)?.about;
      }),

    remove: (name: string) =>
      turn(async () => {
        known(name);
        await add(name, await mkdtemp(join(drafts, "site-")));
      }),
  };
}

export type HostedSites = Awaited<ReturnType<typeof openHosted>>;
