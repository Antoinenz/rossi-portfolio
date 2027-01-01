import { createContext, use } from "react";

/** One picture of a project. Files are data/media/<slug>/<file>-<width>.webp, one for each width in `widths`. */
export type Picture = {
  file: string;
  widths: number[];
  /** Size of the biggest file. */
  width: number;
  height: number;
  /** What's in it, for people who can't see it. */
  alt: string;
  caption?: string;
};

export type Block = { heading: string } | { text: string } | { picture: Picture };

/** One project in data/projects.json. `text` may hold [links](https://…) and nothing else. */
export type Project = {
  slug: string;
  name: string;
  /** What it is, in one line. */
  line: string;
  /** When it first came out, or when I started it: "2026-12", or "2023" when the month isn't known. */
  date: string;
  status: "live" | "in progress" | "finished";
  kind: string;
  made: string[];
  /** From the project's own repo. */
  icon?: Picture;
  /** Goes on top of its page, and next to its name in the list. */
  banner: Picture;
  links: { label: string; href: string }[];
  story: Block[];
  /** Colours of its page: the sky behind it, and one that white text can sit on. */
  sky?: string;
  accent?: string;
};

const Projects = createContext<Project[]>([]);

export const ProjectsProvider = Projects.Provider;
export const useProjects = () => use(Projects);

export const pictureUrl = (project: Project, picture: Picture, width = picture.widths.at(-1)!) =>
  `/media/${project.slug}/${picture.file}-${width}.webp`;
export const pictureSet = (project: Project, picture: Picture) =>
  picture.widths.map((width) => `${pictureUrl(project, picture, width)} ${width}w`).join(", ");

const months = new Intl.DateTimeFormat("en-NZ", { month: "long", year: "numeric", timeZone: "UTC" });
export const when = (date: string) => (date.length > 4 ? months.format(new Date(`${date}-01T00:00:00Z`)) : date);
