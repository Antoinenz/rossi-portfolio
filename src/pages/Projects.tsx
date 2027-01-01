import { Icon } from "../parts/Icon";
import { Timeline } from "../parts/projects/Timeline";
import { useProjects } from "../projects";

export function Projects() {
  const projects = useProjects();
  return (
    <main className="sheet projects" tabIndex={-1}>
      <header className="projects-top">
        <h1>
          <Icon name="grid_view" />
          Projects
        </h1>
        <p>
          Apps, websites and tools I’ve made, newest first. Most of them are free and open source, so you can read the
          code or run them yourself.
        </p>
      </header>
      {projects.length ? <Timeline projects={projects} /> : <p>Nothing in here yet. Come back in a bit.</p>}
    </main>
  );
}
