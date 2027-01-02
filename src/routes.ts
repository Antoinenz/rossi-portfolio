import type { ComponentType } from "react";
import { addressIn, type Language, split } from "./language";
import { Archive } from "./pages/Archive";
import { Brand } from "./pages/Brand";
import { Broken } from "./pages/Broken";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { Privacy } from "./pages/Privacy";
import { Project } from "./pages/Project";
import { Projects } from "./pages/Projects";
import { inWords, type Project as ProjectData } from "./projects";

export type Route = {
  Page: ComponentType<{ slug: string }>;
  slug: string;
  title: string;
  /** Shorter, for shared links, which already say whose site it is. */
  name: string;
  description: string;
  found: boolean;
  /** Whether the page needs the list of projects before it can be drawn. */
  needsProjects: boolean;
};

const blank = { slug: "", found: true, needsProjects: false };
type Words = Pick<Route, "title" | "name" | "description">;

/** What's under /archive/ are whole sites of their own, so those load like any other site. Under /brand/ are files. */
const pages: Record<string, Pick<Route, "Page"> & { needsProjects?: boolean } & Record<Language, Words>> = {
  "/": {
    Page: Home,
    en: {
      title: "Antoine Rossi - Photographer and full-stack dev in Auckland",
      name: "Antoine Rossi",
      description: "Antoine Rossi builds small, fast apps you can run on your own machine, and takes photos in Auckland, New Zealand.",
    },
    fr: {
      title: "Antoine Rossi - Photographe et dév full-stack à Auckland",
      name: "Antoine Rossi",
      description: "Antoine Rossi fait de petites applis rapides à faire tourner chez soi, et des photos à Auckland, en Nouvelle-Zélande.",
    },
  },
  "/projects": {
    Page: Projects,
    needsProjects: true,
    en: { title: "Antoine Rossi - Projects", name: "Things I’ve made", description: "Every app, website and tool I've made and still like, newest first." },
    fr: { title: "Antoine Rossi - Projets", name: "Ce que j’ai fait", description: "Les applis, les sites et les outils que j’ai faits et que j’aime encore, du plus récent au plus ancien." },
  },
  "/archive": {
    Page: Archive,
    en: {
      title: "Antoine Rossi - Archive",
      name: "rossi.nz since 2020",
      description: "Older versions of rossi.nz from 2020 on, and the small web pages I made while learning.",
    },
    fr: {
      title: "Antoine Rossi - Archives",
      name: "rossi.nz depuis 2020",
      description: "Les anciennes versions de rossi.nz depuis 2020, et les petites pages web que j’ai faites en apprenant.",
    },
  },
  "/brand": {
    Page: Brand,
    en: {
      title: "Antoine Rossi - Brand",
      name: "The brand of rossi.nz",
      description: "The icon, name, colours and fonts of rossi.nz, with files to download.",
    },
    fr: {
      title: "Antoine Rossi - Identité visuelle",
      name: "L’identité de rossi.nz",
      description: "L’icône, le nom, les couleurs et les polices de rossi.nz, avec des fichiers à télécharger.",
    },
  },
  "/privacy": {
    Page: Privacy,
    en: { title: "Antoine Rossi - Privacy", name: "Privacy on rossi.nz", description: "What rossi.nz counts about visits, and what it doesn’t keep." },
    fr: { title: "Antoine Rossi - Vie privée", name: "La vie privée sur rossi.nz", description: "Ce que rossi.nz compte sur les visites, et ce qu’il ne garde pas." },
  },
};

const lost: Record<Language, Words> = {
  en: { title: "Antoine Rossi - Nothing here", name: "Nothing here", description: "This page doesn't exist." },
  fr: { title: "Antoine Rossi - Rien ici", name: "Rien ici", description: "Cette page n’existe pas." },
};
const broken: Record<Language, Words> = {
  en: { title: "Antoine Rossi - Something broke", name: "Something broke", description: "The server tripped." },
  fr: { title: "Antoine Rossi - Quelque chose a cassé", name: "Quelque chose a cassé", description: "Le serveur a trébuché." },
};

/** Every page, in both languages. */
export const paths = (projects: ProjectData[]) => {
  const all = [...Object.keys(pages), ...projects.map((project) => `/projects/${project.slug}`)];
  return (["en", "fr"] as const).flatMap((language) => all.map((page) => addressIn(language, page)));
};

/** Cheap enough to ask about any link: it doesn't look at whether the project exists. */
export const isPage = (path: string) => {
  const { page } = split(path);
  return Object.hasOwn(pages, page) || /^\/projects\/[a-z0-9-]+$/.test(page);
};

export function match(path: string, projects: ProjectData[]): Route {
  const { language, page } = split(path);
  const one = Object.hasOwn(pages, page) ? pages[page] : undefined;
  if (one) return { ...blank, Page: one.Page, needsProjects: !!one.needsProjects, ...one[language] };

  const project = projects.find(({ slug }) => page === `/projects/${slug}`);
  if (project) {
    const line = inWords(project, language)(project.line);
    return {
      Page: Project,
      slug: project.slug,
      found: true,
      needsProjects: true,
      title: `${project.name} - ${line}`,
      name: project.name,
      description: line,
    };
  }
  if (page === "/500") return { ...blank, Page: Broken, found: false, ...broken[language] };
  return { ...blank, Page: NotFound, found: false, ...lost[language] };
}
