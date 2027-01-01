import { useProjects, when } from "../projects";

export function Projects() {
  const projects = useProjects();
  return (
    <main className="sheet" tabIndex={-1}>
      <h1>Projects</h1>
      <ul>
        {projects.map((project) => (
          <li key={project.slug}>
            <a href={`/projects/${project.slug}`}>{project.name}</a> {when(project.date)}
            <p>{project.line}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
