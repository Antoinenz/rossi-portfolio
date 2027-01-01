import type { ComponentType } from "react";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { Project } from "./pages/Project";
import { Projects } from "./pages/Projects";
import type { Project as ProjectData } from "./projects";

export type Route = {
  Page: ComponentType<{ slug: string }>;
  slug: string;
  title: string;
  description: string;
  found: boolean;
  /** Whether the page needs the list of projects before it can be drawn. */
  needsProjects: boolean;
  sky?: string;
};

export const home = {
  title: "Antoine Rossi, photographer and full-stack dev in Auckland",
  description:
    "Antoine Rossi builds small, fast apps you can run on your own machine, and takes photos in Auckland, New Zealand.",
};

const blank = { slug: "", found: true, needsProjects: false };

export const paths = (projects: ProjectData[]) => [
  "/",
  "/projects",
  ...projects.map((project) => `/projects/${project.slug}`),
];

/** Cheap enough to ask about any link: it doesn't look at whether the project exists. */
export const isPage = (path: string) => path === "/" || /^\/projects(\/[a-z0-9-]+)?$/.test(path);

export function match(path: string, projects: ProjectData[]): Route {
  if (path === "/") return { ...blank, ...home, Page: Home };
  if (path === "/projects")
    return {
      ...blank,
      Page: Projects,
      needsProjects: true,
      title: "Projects · Antoine Rossi",
      description: "Every app, website and tool I've made and still like, newest first.",
    };
  const project = projects.find(({ slug }) => path === `/projects/${slug}`);
  if (project)
    return {
      Page: Project,
      slug: project.slug,
      found: true,
      needsProjects: true,
      title: `${project.name} · Antoine Rossi`,
      description: project.line,
      sky: project.sky,
    };
  return {
    ...blank,
    Page: NotFound,
    found: false,
    title: "Nothing here · Antoine Rossi",
    description: "This page doesn't exist.",
  };
}
