// What the tools do, without anything about MCP in it.
import { mkdir, readdir, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Block, Picture, Project } from "../src/projects.ts";
import { linksOf, pictureProblems, picturesOf, Refused, textsOf, withoutFrench } from "./check.ts";
import type { Outside } from "./outside.ts";
import { bytesOf, prepare, type Source } from "./pictures.ts";
import { type Change, type Edit, linkFolder, type Store } from "./store.ts";
import type { Uploads } from "./uploads.ts";

/** A picture the project already has, by name. What's left out stays as it is, and "" takes a caption or crop off. */
export type PictureRef = { file: string; alt?: string; caption?: string; show?: string };
export type BlockIn = { heading: string } | { text: string } | { picture: PictureRef };
export type Fields = Partial<Omit<Project, "slug" | "icon" | "banner" | "phone" | "story" | "notYet">> & {
  story?: BlockIn[];
  not_yet?: boolean;
  icon?: PictureRef | null;
  banner?: PictureRef | null;
  phone?: PictureRef | null;
};
export type NewProject = Required<Omit<Project, "icon" | "banner" | "phone" | "story" | "fr" | "notYet">> & { story: BlockIn[]; not_yet?: boolean; fr?: Record<string, string> };
export type NewPicture = Source & {
  slug: string;
  place: "icon" | "banner" | "phone" | "story";
  name?: string;
  alt?: string;
  caption?: string;
  show?: string;
  after_block?: number;
};
export type Done = { change: Change; project?: Project; warnings: string[] };

const order = ["slug", "name", "line", "date", "status", "kind", "made", "icon", "banner", "phone", "links", "notYet", "story", "accent", "fr"] as const;
const inOrder = (project: Project) =>
  Object.fromEntries(order.flatMap((key) => (project[key] === undefined ? [] : [[key, project[key]]]))) as unknown as Project;

const colour = (value: string) => value.trim().toLowerCase();
const listed = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);

function find(projects: Project[], slug: string): Project {
  const project = projects.find((one) => one.slug === slug);
  if (project) return project;
  throw new Refused(`there is no project "${slug}". These are there: ${projects.map((one) => one.slug).join(", ")}. A new one starts with add_project`);
}

/** French for texts that aren't there any more goes with them. */
function tidied(project: Project): Project {
  const texts = textsOf(project);
  const left = Object.entries(project.fr ?? {}).filter(([text, french]) => texts.has(text) && french);
  const { fr: _, ...rest } = project;
  return left.length ? { ...rest, fr: Object.fromEntries(left) } : rest;
}

function put(projects: Project[], project: Project) {
  projects[projects.findIndex(({ slug }) => slug === project.slug)] = inOrder(tidied(project));
}

function withWords(picture: Picture, { alt, caption, show }: Omit<PictureRef, "file">): Picture {
  const { caption: oldCaption, show: oldShow, ...rest } = picture;
  const words = caption ?? oldCaption;
  const part = show ?? oldShow;
  return { ...rest, alt: alt ?? picture.alt, ...(words && { caption: words }), ...(part && { show: part }) };
}

/** The picture a reference is about, looking first in the place it's for. */
function known(project: Project, ref: PictureRef, first: (Picture | undefined)[]): Picture {
  const picture = [...first, ...picturesOf(project)].find((one) => one?.file === ref.file);
  if (picture) return withWords(picture, ref);
  const names = [...new Set(picturesOf(project).map(({ file }) => file))];
  throw new Refused(
    `${project.name} has no picture "${ref.file}"${names.length ? `, only ${listed(names)}` : ""}. Send a new one with add_picture first`,
  );
}

const inStory = (project: Project) => project.story.flatMap((block) => ("picture" in block ? [block.picture] : []));

const storyFrom = (project: Project, blocks: BlockIn[]): Block[] =>
  blocks.map((block) => ("picture" in block ? { picture: known(project, block.picture, inStory(project)) } : block));

export function openEdits(store: Store, outside: Outside, uploads: Pick<Uploads, "get">) {
  const linkWarnings = (project: Project, before?: Project) => {
    const old = new Set(before ? linksOf(before) : []);
    return outside.check(linksOf(project).filter((link) => !old.has(link)));
  };

  async function change(edit: Edit, warnings: string[] = []): Promise<Done> {
    let before: Project | undefined;
    const done = await store.change(async (draft) => {
      const all = structuredClone(draft.projects);
      const result = await edit(draft);
      before = all.find(({ slug }) => slug === result.project);
      return result;
    });
    const project = store.projects().find(({ slug }) => slug === done.project);
    const english = project ? withoutFrench(project) : [];
    if (english.length)
      warnings.push(`The French page still has these in English, send them with update_project in fr: ${JSON.stringify(english)}`);
    return { change: done, project, warnings: [...warnings, ...(project ? await linkWarnings(project, before) : [])] };
  }

  return {
    add: ({ story, not_yet, ...fields }: NewProject) =>
      change(async ({ projects }) => {
        if (projects.some(({ slug }) => slug === fields.slug))
          throw new Refused(`"${fields.slug}" is already on the site. Change it with update_project, or pick another slug`);
        const project: Project = { ...fields, ...(not_yet && { notYet: true }), accent: colour(fields.accent), story: [] };
        // Projects from the same month are shown in the order of the list, so the newest goes first.
        projects.unshift(inOrder({ ...project, story: storyFrom(project, story) }));
        return { project: project.slug, what: `Added ${project.name}` };
      }),

    update: (slug: string, { story, icon, banner, phone, fr, not_yet, ...fields }: Fields) => {
      const warnings: string[] = [];
      return change(async ({ projects }) => {
        const old = find(projects, slug);
        const project: Project = { ...old, ...fields };
        if (fields.accent) project.accent = colour(fields.accent);
        if (not_yet) project.notYet = true;
        else if (not_yet === false) delete project.notYet;
        if (story) project.story = storyFrom(old, story);
        for (const [place, ref] of Object.entries({ icon, banner, phone }) as ["icon" | "banner" | "phone", PictureRef | null | undefined][]) {
          if (ref === null) delete project[place];
          else if (ref) project[place] = known(old, ref, [old[place]]);
        }
        // Without a wide one there is nothing for it to stand in for.
        if (!project.banner && !phone) delete project.phone;
        if (project.icon && project.icon.file !== "icon")
          throw new Refused("icon: can only be the picture called icon. Send a new one with add_picture and place icon");

        if (fr) {
          const texts = textsOf(project);
          const odd = Object.keys(fr).filter((text) => !texts.has(text));
          if (odd.length)
            throw new Refused(`fr: these aren't texts of ${old.name}: ${JSON.stringify(odd)}. The left side has to be the English exactly as get_project gives it`);
          project.fr = { ...old.fr, ...fr };
        }
        Object.assign(project, { fr: tidied(project).fr });

        const changed = order.filter((key) => JSON.stringify(project[key]) !== JSON.stringify(old[key]));
        if (!changed.length) throw new Refused(`nothing to change, ${old.name} already looks like that`);
        put(projects, project);

        const left = new Set(picturesOf(project).map(({ file }) => file));
        const gone = [...new Set(picturesOf(old).map(({ file }) => file))].filter((file) => !left.has(file));
        if (gone.length)
          warnings.push(`Nothing uses ${listed(gone.map((file) => `"${file}"`))} any more, so ${gone.length > 1 ? "those pictures are" : "that picture is"} gone from the site. Undo brings it back.`);
        // French that only went because its English did isn't worth a mention.
        const told = changed.filter((key) => key !== "fr" || fr).map((key) => (key === "fr" ? "the French" : key));
        return { project: slug, what: `Changed ${listed(told)} of ${project.name}` };
      }, warnings);
    },

    remove: (slug: string) =>
      change(async ({ projects }) => {
        const { name } = find(projects, slug);
        projects.splice(projects.findIndex((one) => one.slug === slug), 1);
        return { project: slug, what: `Removed ${name}` };
      }),

    async addPicture({ slug, place, name, alt, caption, show, after_block: after, ...source }: NewPicture): Promise<Done> {
      const { name: title } = find(store.projects(), slug);
      if (place === "icon" && name !== undefined && name !== "icon") throw new Refused(`name: an icon is always called "icon", leave name out`);
      if (place !== "icon" && !name) throw new Refused(`name: give the picture a short name, like "main-window". It becomes part of its address`);
      if (place !== "icon" && name === "icon") throw new Refused(`name: "icon" is only for the icon, call this one something else`);
      if (after !== undefined && place !== "story") throw new Refused("after_block: only works with place story");
      if (caption && place !== "story") throw new Refused("caption: only pictures in the story show one, leave it out");
      const file = place === "icon" ? "icon" : name!;
      const words = { file, alt: alt ?? (place === "icon" ? `${title}’s icon` : ""), ...(caption && { caption }), ...(show && { show }) };
      const wrong = pictureProblems(words);
      if (wrong.length) throw new Refused(wrong.join("\n"));

      const { picture, folder, warnings } = await prepare(await bytesOf(source, outside, uploads), { slug, ...words }, store.drafts);
      try {
        return await change(async ({ projects, media }) => {
          const project = find(projects, slug);
          const replaces = picturesOf(project).some((one) => one.file === file);
          const fresh = (old: Picture) => (old.file === file ? { ...withWords(picture, { caption: old.caption, show: old.show }), alt: picture.alt } : old);

          if (project.icon) project.icon = fresh(project.icon);
          if (project.banner) project.banner = fresh(project.banner);
          if (project.phone) project.phone = fresh(project.phone);
          project.story = project.story.map((block) => ("picture" in block ? { picture: fresh(block.picture) } : block));

          if (place === "icon") project.icon = picture;
          if (place === "banner") project.banner = picture;
          if (place === "phone") project.phone = picture;
          if (place === "story") {
            if (after !== undefined && after > project.story.length)
              throw new Refused(`after_block: the story has ${project.story.length} blocks, so ${project.story.length} is the most. 0 puts the picture at the top`);
            const at = project.story.findIndex((block) => "picture" in block && block.picture.file === file);
            const block = { picture };
            if (at >= 0 && after === undefined) project.story[at] = block;
            else {
              project.story.splice(after ?? project.story.length, 0, block);
              if (at >= 0) project.story.splice(at < after! ? at : at + 1, 1);
            }
          }
          put(projects, project);

          const target = join(media, slug);
          await mkdir(target, { recursive: true });
          // Moving puts a new file in the old one's place. Writing into it would change earlier versions too.
          for (const one of await readdir(folder)) await rename(join(folder, one), join(target, one));
          const where = place === "story" ? "in the story" : place === "phone" ? "as the banner on phones" : `as the ${place}`;
          const did = replaces ? "Replaced" : "Added";
          return { project: slug, what: place === "icon" ? `${did} the icon of ${title}` : `${did} picture "${file}" ${where} of ${title}` };
        }, warnings);
      } finally {
        await rm(dirname(folder), { recursive: true, force: true });
      }
    },

    removePicture: (slug: string, name: string) =>
      change(async ({ projects }) => {
        const project = find(projects, slug);
        known(project, { file: name }, []);
        if (project.icon?.file === name) delete project.icon;
        if (project.banner?.file === name) delete project.banner;
        if (project.phone?.file === name || !project.banner) delete project.phone;
        project.story = project.story.filter((block) => !("picture" in block && block.picture.file === name));
        put(projects, project);
        return { project: slug, what: `Removed picture "${name}" from ${project.name}` };
      }),

    /** Puts one project back to how it was before a change. The others stay as they are. */
    async undo(number: number): Promise<Done> {
      const warnings: string[] = [];
      return change(async ({ projects, media }) => {
        const changes = store.changes();
        const target = changes.find((one) => one.number === number);
        if (!target) throw new Refused(`there is no change ${number}, the last one is ${changes.at(-1)!.number}. history lists them`);
        if (!target.project) throw new Refused("that's the start, there is nothing before it");
        const slug = target.project;

        const before = await store.before(number);
        const at = before.projects.findIndex((one) => one.slug === slug);
        const old = before.projects[at];
        const now = projects.findIndex((one) => one.slug === slug);
        if (now >= 0) projects.splice(now, 1);
        else if (!old) throw new Refused(`change ${number} is already undone, ${slug} isn't on the site`);
        await rm(join(media, slug), { recursive: true, force: true });
        if (old) {
          // Back in front of whatever came after it then, as the order decides who's first within a month.
          const next = before.projects.slice(at + 1).find(({ slug }) => projects.some((one) => one.slug === slug));
          projects.splice(now >= 0 ? now : next ? projects.findIndex(({ slug }) => slug === next.slug) : projects.length, 0, old);
          if (picturesOf(old).length) await linkFolder(join(before.media, slug), join(media, slug));
        }

        const later = changes.filter((one) => one.project === slug && one.number > number);
        if (later.length)
          warnings.push(`This also took back what came after it on the same project: ${later.map((one) => `change ${one.number} (${one.what})`).join(", ")}.`);
        return { project: slug, what: `Undid change ${number} (${target.what})` };
      }, warnings);
    },
  };
}

export type Edits = ReturnType<typeof openEdits>;
