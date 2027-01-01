import { AnimatePresence, motion } from "motion/react";
import { type KeyboardEvent, useRef, useState } from "react";
import { type Skill, skills } from "../content";
import { Icon } from "./Icon";

function Side({ skill }: { skill: Skill }) {
  if (skill.side.kind === "sites") {
    return (
      <ul className="sites">
        {skill.side.sites.map((site) => (
          <li key={site.href}>
            <a href={site.href}>{site.name}</a>
          </li>
        ))}
      </ul>
    );
  }
  const { src, width, height, alt, show } = skill.side;
  return (
    <div className="skill-picture">
      <img src={src} width={width} height={height} alt={alt} loading="lazy" style={{ objectPosition: show }} />
    </div>
  );
}

export function Skills() {
  const [at, setAt] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const skill = skills[at]!;

  const go = (event: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: skills.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = (to + skills.length) % skills.length;
    setAt(next);
    buttons.current[next]?.focus();
  };

  return (
    <section className="skills" aria-labelledby="skills-title">
      <h2 id="skills-title">What I use</h2>
      <div className="skill-row" role="tablist" aria-labelledby="skills-title" onKeyDown={go}>
        {skills.map((one, i) => (
          <button
            key={one.id}
            ref={(element) => {
              buttons.current[i] = element;
            }}
            type="button"
            role="tab"
            id={`skill-${one.id}`}
            aria-selected={i === at}
            aria-controls="skill-panel"
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
          >
            {one.logo ? <img src={one.logo} width={40} height={40} alt="" loading="lazy" /> : one.icon && <Icon name={one.icon} />}
            <strong>{one.name}</strong>
            <span>{one.field}</span>
          </button>
        ))}
      </div>
      <div className="skill-panel" role="tabpanel" id="skill-panel" aria-labelledby={`skill-${skill.id}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={skill.id}
            className="skill-detail"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.14, ease: "easeIn" } }}
            transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
          >
            <div className="skill-words">
              <h3>{skill.name}</h3>
              {skill.text.map((text) => (
                <p key={text}>{text}</p>
              ))}
              <p className="small">{skill.note}</p>
            </div>
            <Side skill={skill} />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
