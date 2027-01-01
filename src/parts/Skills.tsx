import { type KeyboardEvent, useRef, useState } from "react";
import { type Skill, skills } from "../content";
import { Icon } from "./Icon";
import { Out } from "./Out";
import { RiseBox } from "./Rise";

function Side({ skill }: { skill: Skill }) {
  if (skill.side.kind === "sites") {
    return (
      <ul className="sites">
        {skill.side.sites.map((site) => (
          <li key={site.href}>
            <Out href={site.href}>{site.name}</Out>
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
          <RiseBox key={one.id} order={i} role="presentation">
            <button
              ref={(element) => {
                buttons.current[i] = element;
              }}
              type="button"
              role="tab"
              id={`skill-${one.id}`}
              aria-selected={i === at}
              aria-controls={`about-${one.id}`}
              tabIndex={i === at ? 0 : -1}
              onClick={() => setAt(i)}
            >
              {one.logo ? <img src={one.logo} width={48} height={48} alt="" loading="lazy" /> : one.icon && <Icon name={one.icon} />}
              <strong>{one.name}</strong>
              <span>{one.field}</span>
            </button>
          </RiseBox>
        ))}
      </div>
      {/* All of them are on the page, in one pile: the next one covers the last, so nothing ever goes blank. */}
      <div className="skill-pile">
        {skills.map((one, i) => (
          <div
            key={one.id}
            className={i === at ? "skill-detail on" : "skill-detail"}
            role="tabpanel"
            id={`about-${one.id}`}
            aria-labelledby={`skill-${one.id}`}
          >
            <div className="skill-words">
              <h3>{one.title ?? one.name}</h3>
              {one.text.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {one.link && (
                <Out className="button" href={one.link.href}>
                  <Icon name="open_in_new" />
                  {one.link.label}
                </Out>
              )}
            </div>
            <Side skill={one} />
          </div>
        ))}
      </div>
    </section>
  );
}
