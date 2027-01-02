import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App } from "./App";
import { homepages, small } from "./archive";
import type { Project } from "./projects";
import { match } from "./routes";
import { facts, shareOf } from "./search";

export { split } from "./language";
export { paths } from "./routes";

/** The sites under /archive/, for the links that get shared to them. */
export const old = [...homepages, ...small].map(({ path, name, title = name, text, picture }) => ({ path, title, text, picture }));

export const render = (path: string, projects: Project[]) => {
  const { title, name, description, needsProjects, slug } = match(path, projects);
  const project = projects.find((one) => one.slug === slug);
  return {
    title,
    name,
    description,
    ...shareOf(path, project),
    /** Browsers colour their own bar with it, and some chat apps the edge of a shared link. */
    colours: project ? [project.accent] : ["#91B3E9", "#24468C"],
    facts: facts(path, projects),
    // Only the pages that need the list carry it. The others fetch it when you get that far.
    projects: needsProjects ? projects : [],
    app: renderToString(
      <StrictMode>
        <App path={path} projects={needsProjects ? projects : []} />
      </StrictMode>,
    ),
  };
};
