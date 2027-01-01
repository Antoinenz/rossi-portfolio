import { Icon } from "../parts/Icon";
import { Out } from "../parts/Out";
import { Badge, colours, Photo } from "../parts/projects/Look";
import { More } from "../parts/projects/More";
import { Story } from "../parts/projects/Story";
import { tools } from "../parts/projects/tools";
import { useProjects, when } from "../projects";

/** "Live" goes without saying. */
const states = { live: "", "in progress": "In progress", finished: "Finished" };

export function Project({ slug }: { slug: string }) {
  const projects = useProjects();
  const project = projects.find((one) => one.slug === slug)!;
  const { name, line, date, status, kind, made, banner, links, story } = project;

  return (
    <main className="sheet project" tabIndex={-1} style={colours(project)}>
      <div className={banner ? "project-banner" : "project-banner plain"}>
        {banner && <Photo project={project} picture={banner} alt="" sizes="(max-width: 920px) 100vw, 896px" first />}
      </div>

      <header className="project-top">
        <Badge project={project} size={128} />
        <h1>{name}</h1>
        <p>{line}</p>
        <ul className="pills">
          <li className="pill full">
            <time dateTime={date}>{when(date)}</time>
          </li>
          <li className="pill">{kind}</li>
          {states[status] && <li className="pill">{states[status]}</li>}
        </ul>
        <ul className="project-links">
          {links.map(({ label, href }, i) => (
            <li key={href}>
              <Out className={i ? "button" : "button main"} href={href}>
                <Icon name={/github\.com\/[^/]+\/[^/]+$/.test(href) ? "github" : /^Download/.test(label) ? "download" : "open_in_new"} />
                {label}
              </Out>
            </li>
          ))}
        </ul>
      </header>

      <section className="tools" aria-labelledby="tools-title">
        <h2 id="tools-title">Made with</h2>
        <ul>
          {made.map((tool) => {
            const known = tools[tool];
            return (
              <li key={tool}>
                {known ? (
                  <Out href={known.href}>
                    {known.logo && <Icon name={known.logo} />}
                    {tool}
                  </Out>
                ) : (
                  <span>{tool}</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <Story project={project} blocks={story} />
      <More projects={projects} slug={slug} />
    </main>
  );
}
