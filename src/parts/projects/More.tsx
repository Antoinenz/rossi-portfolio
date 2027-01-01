import { newestFirst, type Project } from "../../projects";
import { Icon } from "../Icon";
import { Badge, colours } from "./Look";

/** Previous and next as in the list, where the newest comes first. */
function Neighbour({ project, newer }: { project: Project; newer: boolean }) {
  return (
    <a className={newer ? "neighbour newer" : "neighbour older"} href={`/projects/${project.slug}`} style={colours(project)}>
      <Icon name={newer ? "arrow_back" : "arrow_forward"} />
      <Badge project={project} size={44} lazy />
      <span>
        <span>{newer ? "Previous project" : "Next project"}</span>
        <strong>{project.name}</strong>
      </span>
    </a>
  );
}

export function More({ projects, slug }: { projects: Project[]; slug: string }) {
  const list = newestFirst(projects);
  const at = list.findIndex((one) => one.slug === slug);
  const newer = list[at - 1];
  const older = list[at + 1];
  return (
    <nav className="more" aria-label="More projects">
      {newer && <Neighbour project={newer} newer />}
      {older && <Neighbour project={older} newer={false} />}
      <a className="button" href="/projects">
        <Icon name="grid_view" />
        All projects
      </a>
    </nav>
  );
}
