import { projects } from "../content";
import { Icon } from "./Icon";
import { Rise } from "./Rise";

/** A laptop shows only the top of them, and that has to be there to tell you there's more. */
const atOnce = { once: true, amount: 0 };

export function Cards() {
  return (
    <section className="cards" aria-labelledby="projects-title">
      <h2 className="hidden" id="projects-title">
        Projects
      </h2>
      <ul>
        {projects.map((project, i) => (
          <Rise key={project.slug} order={i} viewport={atOnce}>
            <a className="card" href={`/projects/${project.slug}`}>
              <span className="card-picture">
                <img
                  src={project.picture}
                  width={project.width}
                  height={project.height}
                  alt=""
                  style={{ objectPosition: project.show }}
                />
              </span>
              <span className="card-words">
                <span className="card-top">
                  {project.icon ? (
                    <img src={project.icon} width={20} height={20} alt="" />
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
          </Rise>
        ))}
      </ul>
      <p className="after">
        The rest are on <a href="/projects">the projects page</a>.
      </p>
    </section>
  );
}
