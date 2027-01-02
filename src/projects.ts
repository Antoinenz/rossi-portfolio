import { createContext, use } from "react";
import { type Language, pick } from "./language.ts";
import { usual } from "./usual.ts";

/** One picture of a project. Files are projects/media/<slug>/<file>-<width>.webp, one for each width in `widths`. */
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
  /** See-through around the edges, like a phone in its frame, so it gets no border or corners of its own. */
  cut?: boolean;
};

export type Block = { heading: string } | { text: string } | { picture: Picture };

/** One project in projects/projects.json. `text` may hold [links](https://…) and nothing else. */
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
  /** The banner on phones, where only a small piece of the wide one would fit: 3 to 2, with what matters in the middle. */
  phone?: Picture;
  links: { label: string; href: string }[];
  /** There's nothing to download or open yet. Its page then says so on a grey button. */
  notYet?: true;
  story: Block[];
  /** Its own colour, for its page's background, links and buttons. White text has to be readable on it. */
  accent?: string;
  /** French for its words: the English on the left, as it is above. What's missing is shown in English. */
  fr?: Record<string, string>;
};

/** The project's own words in a language. */
export const inWords = (project: Project, language: Language) => (text: string) => pick(language, text, project.fr?.[text] ?? usual(text) ?? text);

const Projects = createContext<Project[]>([]);

export const ProjectsProvider = Projects.Provider;
export const useProjects = () => use(Projects);

export const pictureUrl = (project: Project, picture: Picture, width = picture.widths.at(-1)!) =>
  `/media/${project.slug}/${picture.file}-${width}.webp`;
export const pictureSet = (project: Project, picture: Picture) =>
  picture.widths.map((width) => `${pictureUrl(project, picture, width)} ${width}w`).join(", ");

/** Black, white and the greys between them. Text in such a colour doesn't look like a link. */
export function isGrey(accent: string) {
  const parts = [1, 3, 5].map((at) => parseInt(accent.slice(at, at + 2), 16));
  return Math.max(...parts) - Math.min(...parts) < 24;
}

const inMonths = (locale: string) => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
const months = { en: inMonths("en-NZ"), fr: inMonths("fr-FR") };
export const when = (date: string, language: Language = "en") =>
  date.length > 4 ? months[language].format(new Date(`${date}-01T00:00:00Z`)) : date;

/** Projects from the same month stay in the order of the file, and ones without a month come last in their year. */
export const newestFirst = (projects: Project[]) =>
  [...projects].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));

/** "Rust, Swift and WebKit" */
export const listed = (words: string[], language: Language = "en") =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} ${pick(language, "and", "et")} ${words.at(-1)}`;
