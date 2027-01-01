import { education, jobs, links } from "../content";
import { Icon } from "./Icon";

export function Education() {
  return (
    <section className="education" aria-labelledby="education-title">
      <h2 id="education-title">Education</h2>
      <ul>
        {education.map((school) => (
          <li key={school.year}>
            <p className="year">{school.year}</p>
            <p className="place">
              <Icon name="school" />
              {school.place}
            </p>
            <h3>{school.title}</h3>
            <p className="small">{school.sub}</p>
            <p>{school.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Experience() {
  return (
    <section className="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      <ul>
        {jobs.map((job) => (
          <li key={job.where}>
            <div className={job.logo ? "tile" : "tile drawn"}>
              {job.logo ? (
                <img src={job.logo} width={112} height={112} alt="" loading="lazy" />
              ) : (
                job.icon && <Icon name={job.icon} />
              )}
            </div>
            <div>
              <h3>{job.title}</h3>
              <p className="where">{job.href ? <a href={job.href}>{job.where}</a> : job.where}</p>
              <p className="small">{job.when}</p>
              <p>{job.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="ask">
        Need it on paper?
        <a className="button main" href={links.cv}>
          <Icon name="description" />
          Open my CV (PDF)
        </a>
      </p>
    </section>
  );
}
