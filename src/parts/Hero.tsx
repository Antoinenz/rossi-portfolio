import { type CSSProperties, type PointerEvent, useRef } from "react";
import portrait from "../../assets/pictures/portrait.webp";
import { links, runs } from "../content";
import { Icon, type IconName } from "./Icon";
import { Out } from "./Out";

/** What's on my desk, more or less. Place is in percent of the field, depth is how far it follows the pointer. */
const things: { icon: IconName; x: number; y: number; size: number; turn: number; depth: number }[] = [
  { icon: "photo_camera", x: 30, y: 22, size: 44, turn: -12, depth: 1 },
  { icon: "sd_card", x: 21, y: 40, size: 34, turn: 9, depth: 0.5 },
  { icon: "music_note", x: 31, y: 56, size: 40, turn: -6, depth: 0.8 },
  { icon: "terminal", x: 18, y: 68, size: 42, turn: 8, depth: 1 },
  { icon: "headphones", x: 30, y: 84, size: 36, turn: -10, depth: 0.6 },
  { icon: "cable", x: 10, y: 26, size: 32, turn: 14, depth: 0.8 },
  { icon: "wifi", x: 9, y: 54, size: 34, turn: -8, depth: 0.5 },
  { icon: "partly_cloudy_night", x: 20, y: 9, size: 38, turn: 4, depth: 0.7 },
  { icon: "keyboard", x: 8, y: 84, size: 36, turn: 6, depth: 0.9 },
  { icon: "pets", x: 70, y: 20, size: 42, turn: 12, depth: 0.7 },
  { icon: "memory", x: 80, y: 38, size: 38, turn: -8, depth: 1 },
  { icon: "dns", x: 69, y: 54, size: 38, turn: 6, depth: 0.5 },
  { icon: "flight", x: 82, y: 68, size: 42, turn: -14, depth: 0.9 },
  { icon: "directions_boat", x: 70, y: 84, size: 36, turn: 8, depth: 0.7 },
  { icon: "graphic_eq", x: 91, y: 24, size: 34, turn: -6, depth: 0.6 },
  { icon: "bakery_dining", x: 91, y: 54, size: 36, turn: 10, depth: 0.8 },
  { icon: "nightlight", x: 80, y: 8, size: 32, turn: -10, depth: 1 },
  { icon: "translate", x: 91, y: 84, size: 34, turn: 5, depth: 0.5 },
];

const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

export function Hero() {
  const field = useRef<HTMLDivElement>(null);

  const follow = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !field.current) return;
    field.current.style.setProperty("--px", String(event.clientX / innerWidth - 0.5));
    field.current.style.setProperty("--py", String(event.clientY / innerHeight - 0.5));
  };

  return (
    <section className="hero" onPointerMove={follow}>
      <div className="field" ref={field} aria-hidden="true">
        {things.map((thing, i) => (
          <span
            key={thing.icon}
            className="thing"
            style={vars({
              "--x": `${thing.x}%`,
              "--y": `${thing.y}%`,
              "--size": `${thing.size}px`,
              "--turn": `${thing.turn}deg`,
              "--depth": thing.depth,
              "--wait": `${0.2 + ((i * 7) % 18) * 0.045}s`,
            })}
          >
            <Icon name={thing.icon} />
          </span>
        ))}
      </div>

      <div className="capsule">
        <div className="disc" />
        <img
          src={portrait}
          width={760}
          height={927}
          fetchPriority="high"
          alt="Antoine smiling, in a dark grey suit with a paisley tie"
        />
      </div>

      <h1>
        <span className="line together">
          Yo, it’s <span className="sticker tight">Antoine Rossi</span>,
        </span>{" "}
        <span className="line">
          <span className="sticker light">photographer</span> <span className="together">&amp; full-stack dev</span>
        </span>
      </h1>
      <p className="intro">
        Kiwi and French, living in Auckland. I build <a href="/projects">small, fast things</a> you can run
        on your own machine, and take <Out href={links.gallery}>photos</Out> of the city, the sea and a cat.
      </p>
      <ul className="buttons">
        <li>
          <a className="button" href="/projects">
            <Icon name="grid_view" />
            Projects
          </a>
        </li>
        <li>
          <Out className="button main" href={links.cv}>
            <Icon name="description" />
            My CV
          </Out>
        </li>
        <li>
          <Out className="button" href={links.linkedin}>
            <Icon name="linkedin" />
            LinkedIn
          </Out>
        </li>
      </ul>
      <div className="runs">
        <p>I also run</p>
        <ul>
          {runs.map((site) => (
            <li key={site.name}>
              <Out href={site.href}>
                <span className="run-logo">
                  <img src={site.grey} width={28} height={28} alt="" />
                  <img src={site.logo} width={28} height={28} alt="" />
                </span>
                {site.name}
              </Out>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
