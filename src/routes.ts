import type { ComponentType } from "react";
import { Archive } from "./pages/Archive";
import { Brand } from "./pages/Brand";
import { Broken } from "./pages/Broken";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { Project } from "./pages/Project";
import { Projects } from "./pages/Projects";
import type { Project as ProjectData } from "./projects";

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

export const home = {
  title: "Antoine Rossi - Photographer and full-stack dev in Auckland",
  name: "Antoine Rossi",
  description:
    "Antoine Rossi builds small, fast apps you can run on your own machine, and takes photos in Auckland, New Zealand.",
};

const blank = { slug: "", found: true, needsProjects: false };

export const paths = (projects: ProjectData[]) => [
  "/",
  "/projects",
  "/archive",
  "/brand",
  ...projects.map((project) => `/projects/${project.slug}`),
];

/**
 * Cheap enough to ask about any link: it doesn't look at whether the project exists.
 * What's under /archive/ are whole sites of their own, so those load like any other site. Under /brand/ are files.
 */
export const isPage = (path: string) => ["/", "/archive", "/brand"].includes(path) || /^\/projects(\/[a-z0-9-]+)?$/.test(path);

export function match(path: string, projects: ProjectData[]): Route {
  if (path === "/") return { ...blank, ...home, Page: Home };
  if (path === "/projects")
    return {
      ...blank,
      Page: Projects,
      needsProjects: true,
      title: "Antoine Rossi - Projects",
      name: "Things I’ve made",
      description: "Every app, website and tool I've made and still like, newest first.",
    };
  if (path === "/archive")
    return {
      ...blank,
      Page: Archive,
      title: "Antoine Rossi - Archive",
      name: "rossi.nz since 2020",
      description: "Older versions of rossi.nz from 2020 on, and the small web pages I made while learning.",
    };
  if (path === "/brand")
    return {
      ...blank,
      Page: Brand,
      title: "Antoine Rossi - Brand",
      name: "The brand of rossi.nz",
      description: "The icon, name, colours and fonts of rossi.nz, with files to download.",
    };
  const project = projects.find(({ slug }) => path === `/projects/${slug}`);
  if (project)
    return {
      Page: Project,
      slug: project.slug,
      found: true,
      needsProjects: true,
      title: `${project.name} - ${project.line}`,
      name: project.name,
      description: project.line,
    };
  if (path === "/500") return { ...blank, Page: Broken, found: false, title: "Antoine Rossi - Something broke", name: "Something broke", description: "The server tripped." };
  return {
    ...blank,
    Page: NotFound,
    found: false,
    title: "Antoine Rossi - Nothing here",
    name: "Nothing here",
    description: "This page doesn't exist.",
  };
}
