import { softSkills } from "../content";
import { Icon } from "./Icon";
import { Rise } from "./Rise";

export function SoftSkills() {
  return (
    <section className="soft" aria-labelledby="soft-title">
      <h2 id="soft-title">The soft skills bit</h2>
      <ul>
        {softSkills.map((skill, i) => (
          <Rise key={skill.title} order={i % 2}>
            <h3>
              <Icon name={skill.icon} />
              {skill.title}
            </h3>
            <p>{skill.text}</p>
          </Rise>
        ))}
      </ul>
    </section>
  );
}
