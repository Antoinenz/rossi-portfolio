import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App } from "./App";
import type { Project } from "./projects";
import { match } from "./routes";
import { facts, shareOf } from "./search";

export { paths } from "./routes";

export const render = (path: string, projects: Project[]) => {
  const { title, description, needsProjects, slug } = match(path, projects);
  const project = projects.find((one) => one.slug === slug);
  return {
    title,
    description,
    share: shareOf(project),
    shareAlt: project?.banner?.alt ?? "Antoine Rossi, smiling, next to his name",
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
