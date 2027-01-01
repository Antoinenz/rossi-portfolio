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
  /** Which part is left where it gets cropped, as in CSS: "50% 0%" is the middle of the top. */
  show?: string;
};

export type Block = { heading: string } | { text: string } | { picture: Picture };

/** One project in data/projects.json. `text` may hold [links](https://…) and nothing else. */
export type Project = {
  slug: string;
  name: string;
  /** What it is, in one line. */
  line: string;
  /** When I started it: "2026-12", or "2023" when the month isn't known. */
  date: string;
  status: "live" | "in progress" | "finished";
  kind: string;
  made: string[];
  /** From the project's own repo. Without one, it gets a tile with its first letter. */
  icon?: Picture;
  /** Goes on top of its page, and next to its name in the list. Without one, both are its own colours. */
  banner?: Picture;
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

/** Projects from the same month stay in the order of the file, and ones without a month come last in their year. */
export const newestFirst = (projects: Project[]) =>
  [...projects].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));

export type Month = { date: string; projects: Project[] };
export type Year = { year: string; months: Month[] };

export function byMonth(projects: Project[]): Year[] {
  const years: Year[] = [];
  for (const project of newestFirst(projects)) {
    const name = project.date.slice(0, 4);
    let year = years.at(-1);
    if (year?.year !== name) years.push((year = { year: name, months: [] }));
    let month = year.months.at(-1);
    if (month?.date !== project.date) year.months.push((month = { date: project.date, projects: [] }));
    month.projects.push(project);
  }
  return years;
}

/** "Rust, Swift and WebKit" */
export const listed = (words: string[]) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
