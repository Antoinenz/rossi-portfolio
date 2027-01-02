// The download buttons. /download/<slug> goes straight to the file for the computer that asks, and
// /download/<slug>.json says what there is. Files and versions come from the project's releases on GitHub.
import { type Downloads, type News, releases, type System, systems } from "../src/downloads.ts";
import type { Project } from "../src/projects.ts";
import type { Outside } from "./outside.ts";

/** `count` is how often GitHub sent it, which is also every time an app updates itself. */
type File = { name: string; size: number; href: string; count?: number };
export type Release = { version: string; at: string; files: File[]; news?: News };

const releasesOf = ({ links }: Pick<Project, "links">) => links.find(({ href }) => releases.test(href))?.href;

/** What a browser says it runs on. Phones and tablets get nothing: none of these files open there. */
export function systemOf(agent = ""): System | undefined {
  if (/android|iphone|ipad|ipod|mobile|cros/i.test(agent)) return;
  if (/windows/i.test(agent)) return "windows";
  if (/macintosh|mac os x/i.test(agent)) return "mac";
  if (/linux|x11/i.test(agent)) return "linux";
}

/** Best first. Anything that matches none of them isn't for people to open. */
const fits: Record<System, RegExp[]> = {
  mac: [/universal\.dmg$/, /\.dmg$/, /(mac|darwin|osx).*\.zip$/],
  windows: [/setup.*\.exe$/, /\.msi$/, /\.exe$/, /(^|[-_.])win(dows|32|64)?[-_.].*\.zip$/],
  linux: [/\.appimage$/, /linux.*\.tar\.gz$/, /\.deb$/],
};
const arm = /aarch64|arm64|armv8/i;

/** The file for a system. `only` is a project's kind, for a .zip that doesn't say what it's for. */
export function pick(files: File[], system: System, { agent = "", only = "" } = {}): File | undefined {
  // Programs that run on a server, for the app to talk to.
  const apps = files.filter(({ name }) => !/(server|service|daemon)/i.test(name));
  const onArm = arm.test(agent);
  // Ubuntu and Debian say so in some browsers, and they open a .deb by themselves.
  const order = system === "linux" && /ubuntu|debian/i.test(agent) ? [/\.deb$/, ...fits.linux] : fits[system];
  for (const rule of order) {
    const all = apps.filter(({ name }) => rule.test(name.toLowerCase()));
    const found =
      system === "mac" ? all[0] : (all.find(({ name }) => arm.test(name) === onArm) ?? (system === "windows" ? all[0] : undefined));
    if (found) return found;
  }
  if (system === "mac" && /^mac app$/i.test(only)) return apps.find(({ name }) => /\.zip$/i.test(name));
}

/** The first sentence of what each bullet in the notes of a release says, without its markup. */
export function newsFrom(notes: string, date: string): News | undefined {
  const bullets: string[] = [];
  let skip = false;
  let open = false;
  for (const line of notes.split(/\r?\n/)) {
    if (/^#/.test(line)) skip = /install|download|checksum|contributor/i.test(line);
    const [, bullet] = line.match(/^[-*] +(.+)/) ?? [];
    if (bullet && !skip) bullets.push(bullet);
    // Long bullets go on on the next line.
    else if (open && /^ +\S/.test(line)) bullets[bullets.length - 1] += ` ${line.trim()}`;
    open = !skip && (!!bullet || (open && /^ +\S/.test(line)));
  }
  const all = bullets
    .map((bullet) =>
      bullet
        // GitHub writes these itself.
        .replace(/ by @\S+ in https:\S+$/, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/\*\*|`/g, "")
        .replace(/ +[—–] +/g, ", ")
        .replace(/(?<=\w)'(?=\w)/g, "’")
        .replace(/(?<=[.!?])\s+(?=[A-Z]).*$/s, "")
        .replace(/\.$/, "")
        .trim(),
    )
    .filter((line) => line && line.length <= 240);
  if (!all.length) return;
  const lines = [...new Set(all)].slice(0, 5);
  return { date, lines, more: lines.length < bullets.length };
}

const fresh = 30 * 60_000;
const again = 2 * 60_000;

/** `now` is for tests. */
export function openDownloads(projects: () => Project[], outside: Pick<Outside, "file">, now = Date.now) {
  const known = new Map<string, { at: number; release?: Release; asking?: Promise<void> }>();

  async function ask(repo: string) {
    const answer = JSON.parse((await outside.file(`https://api.github.com/repos/${repo}/releases/latest`, 2 ** 21, 5)).toString());
    const files = (answer.assets as { name: string; size: number; browser_download_url: string; download_count?: number }[])
      .map(({ name, size, browser_download_url: href, download_count: count = 0 }) => ({ name, size, href, count }))
      .filter(({ href }) => href.startsWith(`https://github.com/`));
    return { version: String(answer.tag_name).replace(/^v(?=\d)/, ""), at: String(answer.published_at ?? ""), files, news: newsFrom(String(answer.body ?? ""), String(answer.published_at)) };
  }

  /** GitHub answers 60 questions an hour, so an answer is kept for half an hour. An old one is better than none. */
  async function latest(repo: string): Promise<Release | undefined> {
    const one = known.get(repo) ?? { at: -Infinity };
    known.set(repo, one);
    if (now() > one.at) {
      one.asking ??= ask(repo)
        .then(
          (release) => void Object.assign(one, { release, at: now() + fresh }),
          (error) => {
            console.error(`releases of ${repo}: ${(error as Error).message}`);
            one.at = now() + again;
          },
        )
        .finally(() => delete one.asking);
      if (!one.release) await one.asking;
    }
    return one.release;
  }

  const find = async (slug: string) => {
    const project = projects().find((one) => one.slug === slug);
    const page = project && releasesOf(project);
    if (!page) return;
    return { page, kind: project.kind, release: await latest(page.match(releases)![1]!) };
  };

  return {
    /** Undefined when this project has nothing to download. Without files when GitHub doesn't say. */
    async list(slug: string, agent?: string): Promise<Downloads | undefined> {
      const found = await find(slug);
      if (!found) return;
      const { page, kind, release } = found;
      const files: Downloads["files"] = {};
      for (const system of systems) {
        const file = pick(release?.files ?? [], system, { agent, only: kind });
        if (file) files[system] = { name: file.name, size: file.size };
      }
      return { version: release?.version ?? "", page, files, ...(release?.news && { news: release.news }) };
    },

    /** The newest release itself, for the admin page. Undefined without one, or when GitHub doesn't say. */
    release: async (slug: string) => (await find(slug))?.release,

    /** Where the button goes: the file, or the page with all of them when none fits. */
    async address(slug: string, agent?: string, wanted?: string): Promise<string | undefined> {
      const found = await find(slug);
      if (!found) return;
      const system = systems.find((one) => one === wanted) ?? systemOf(agent);
      return (system && pick(found.release?.files ?? [], system, { agent, only: found.kind })?.href) ?? found.page;
    },
  };
}

export type OpenDownloads = ReturnType<typeof openDownloads>;
