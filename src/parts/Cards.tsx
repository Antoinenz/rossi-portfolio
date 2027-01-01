import { links, projects } from "../content";
import { Icon } from "./Icon";

export function Cards() {
  return (
    <section className="cards" id="projects" aria-labelledby="projects-title">
      <h2 className="hidden" id="projects-title">
        Projects
      </h2>
      <ul>
        {projects.map((project) => (
          <li key={project.name}>
            <a className="card" href={project.href}>
              <span className="card-picture">
                <img
                  src={project.picture}
                  width={project.width}
                  height={project.height}
                  alt=""
                  loading="lazy"
                  style={{ objectPosition: project.show }}
                />
              </span>
              <span className="card-words">
                <span className="card-top">
                  {project.icon ? (
                    <img src={project.icon} width={20} height={20} alt="" loading="lazy" />
                  ) : (
                    <Icon name="photo_camera" />
                  )}
                  <strong>{project.name}</strong>
                  <span>{project.kind}</span>
                </span>
                <span className="card-title">{project.title}</span>
                <span className="card-made">{project.made}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="after">
        The rest of them are <a href={`${links.github}?tab=repositories`}>on my GitHub</a>.
      </p>
    </section>
  );
}
