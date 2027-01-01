import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { byMonth, listed, type Project, when } from "../../projects";
import { Sticker } from "../Sticker";
import { Badge, colours, Photo } from "./Look";

const line = <line x1="50%" x2="50%" y1="0" y2="100%" />;

/** These are on the screen from the start, so they come in with CSS and don't wait for JavaScript. */
const above = 3;

const arrive = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -40px 0px" },
  transition: { type: "spring", bounce: 0.28, duration: 0.7 },
} as const;

function Row({ project, early }: { project: Project; early: boolean }) {
  const { slug, banner, name, kind, made } = project;
  return (
    <li>
      <motion.a
        className={early ? "row early" : "row"}
        href={`/projects/${slug}`}
        style={colours(project)}
        {...(early ? {} : arrive)}
      >
        <span className="row-picture">
          {banner ? (
            <Photo
              project={project}
              picture={banner}
              alt=""
              sizes="(max-width: 560px) calc(100vw - 64px), 220px"
              lazy={!early}
            />
          ) : (
            <span className="plate">
              <Badge project={project} size={64} lazy={!early} />
            </span>
          )}
        </span>
        <span className="row-words">
          <span className="row-top">
            <Badge project={project} size={20} lazy={!early} />
            <strong>{name}</strong>
            <span>{kind}</span>
          </span>
          <span className="row-title">{project.line}</span>
          <span className="row-made">{listed(made)}</span>
        </span>
      </motion.a>
    </li>
  );
}

/** Newest at the top, back in time as you scroll, with a stop on the line for each month. */
export function Timeline({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [passed, setPassed] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.85"] });
  const clipPath = useTransform(scrollYProgress, (drawn) => `inset(0 0 ${((1 - drawn) * 100).toFixed(2)}% 0)`);

  useMotionValueEvent(scrollYProgress, "change", (drawn) => {
    const box = ref.current!.getBoundingClientRect();
    const end = box.top + box.height * drawn;
    const stops = [...ref.current!.querySelectorAll(".stop")];
    setPassed(stops.filter((stop) => stop.getBoundingClientRect().top < end).length);
  });

  let stop = 0;
  let row = 0;
  return (
    <div className="timeline" ref={ref}>
      <svg className="rail" aria-hidden="true">
        {line}
      </svg>
      <motion.svg className="rail drawn" aria-hidden="true" style={{ clipPath }}>
        {line}
      </motion.svg>
      {byMonth(projects).map(({ year, months }) => (
        <section key={year} aria-labelledby={`year-${year}`}>
          <h2 id={`year-${year}`}>
            <Sticker>{year}</Sticker>
          </h2>
          {months.map(({ date, projects: made }) => (
            <div className="month" key={date}>
              {date.length > 4 && (
                <h3 className={stop++ < passed ? "stop passed" : "stop"}>{when(date).replace(/ \d+$/, "")}</h3>
              )}
              <ul>
                {made.map((project) => (
                  <Row key={project.slug} project={project} early={row++ < above} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
