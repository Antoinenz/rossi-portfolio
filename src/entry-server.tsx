import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App } from "./App";
import type { Project } from "./projects";
import { match } from "./routes";

export { paths } from "./routes";

export const render = (path: string, projects: Project[]) => {
  const { title, description, sky, needsProjects } = match(path, projects);
  return {
    title,
    description,
    sky,
    // Only the pages that need the list carry it. The others fetch it when you get that far.
    projects: needsProjects ? projects : [],
    app: renderToString(
      <StrictMode>
        <App path={path} projects={needsProjects ? projects : []} />
      </StrictMode>,
    ),
  };
};
