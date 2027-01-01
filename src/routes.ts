import type { ComponentType } from "react";
import { Archive } from "./pages/Archive";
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
  /** The colour at the very top, when it isn't the normal one. For the browser's own bar. */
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
  "/archive",
  ...projects.map((project) => `/projects/${project.slug}`),
];

/** What the top of a project's page looks like in the light theme: see .project in globals.css. */
const skyOf = (accent: string) =>
  `#${[1, 3, 5]
    .map((at) => {
      const part = parseInt(accent.slice(at, at + 2), 16);
      return Math.round(0.5 * part + 0.5 * (0.09 * part + 0.91 * 255))
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;

/**
 * Cheap enough to ask about any link: it doesn't look at whether the project exists.
 * What's under /archive/ are whole sites of their own, so those load like any other site.
 */
export const isPage = (path: string) => path === "/" || path === "/archive" || /^\/projects(\/[a-z0-9-]+)?$/.test(path);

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
  if (path === "/archive")
    return {
      ...blank,
      Page: Archive,
      title: "Archive · Antoine Rossi",
      description: "Older versions of rossi.nz from 2020 on, and the small web pages I made while learning.",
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
      sky: project.accent && skyOf(project.accent),
    };
  return {
    ...blank,
    Page: NotFound,
    found: false,
    title: "Nothing here · Antoine Rossi",
    description: "This page doesn't exist.",
  };
}
