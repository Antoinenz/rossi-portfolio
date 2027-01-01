import { softSkills } from "../content";
import { Icon } from "./Icon";

export function SoftSkills() {
  return (
    <section className="soft" aria-labelledby="soft-title">
      <h2 id="soft-title">the soft skills bit</h2>
      <ul>
        {softSkills.map((skill) => (
          <li key={skill.title}>
            <h3>
              <Icon name={skill.icon} />
              {skill.title}
            </h3>
            <p>{skill.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
