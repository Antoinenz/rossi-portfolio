import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import cabins from "../../assets/pictures/cabins.webp";
import map from "../map.json";
import { Polaroid } from "./Polaroid";
import { Sticker } from "./Sticker";

/** Rings three times when you get to it, then stays quiet. */
function Pin({ className }: { className: string }) {
  return (
    <span className={`pin ${className}`} aria-hidden="true">
      <motion.span
        initial={{ opacity: 0 }}
        whileInView={{ opacity: [1, 0], scale: [1, 3] }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: "easeOut", repeat: 2 }}
      />
    </span>
  );
}

/** Hidden until it's drawn: a round line with no length still shows up as a dot. */
const arrow = {
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: { once: true },
  transition: { pathLength: { duration: 0.6, delay: 0.4, ease: "easeOut" }, opacity: { duration: 0.01, delay: 0.4 } },
} as const;

/** From one pin to the other, wherever this screen puts them. */
function curve(section: HTMLElement) {
  const box = section.getBoundingClientRect();
  const [from, to] = ["vendee", "akl"].map((name) => {
    const pin = section.querySelector(`.pin.${name}`)!.getBoundingClientRect();
    return { x: pin.x + pin.width / 2 - box.x, y: pin.y + pin.height / 2 - box.y };
  }) as [{ x: number; y: number }, { x: number; y: number }];
  const across = to.x - from.x;
  const up = to.y - from.y;
  const points = [from.x + across * 0.35, from.y, from.x + across * 0.8, to.y - up * 0.27, to.x, to.y];
  return `M${from.x} ${from.y} C ${points.map((n) => n.toFixed(1)).join(" ")}`;
}

export function TwoHomes() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.9"] });
  const drawn = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [route, setRoute] = useState("");

  useEffect(() => {
    const section = ref.current!;
    const watch = new ResizeObserver(() => setRoute(curve(section)));
    watch.observe(section);
    return () => watch.disconnect();
  }, []);

  return (
    <section className="homes" ref={ref} aria-labelledby="homes-title">
      <div className="homes-words">
        <h2 id="homes-title">
          <Sticker>Kia ora</Sticker> et bonjour
        </h2>
        <p>
          I spent two years at school in France, then moved home to Auckland. That’s 18,905 km, and you can’t
          move a lot further than that without starting to come back.
        </p>
        <p>Then I got a job at a French bakery, so I’m not sure it worked.</p>
      </div>

      {route && (
        <svg className="route" aria-hidden="true">
          <mask id="route-drawn" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <motion.path
              d={route}
              fill="none"
              stroke="#fff"
              strokeWidth="8"
              style={{ pathLength: still ? 1 : drawn }}
            />
          </mask>
          <path className="route-line" d={route} mask="url(#route-drawn)" />
        </svg>
      )}

      <div className="land nz">
        <svg viewBox="0 0 567.3 800" role="img" aria-label="Map of New Zealand, with a pin on Auckland">
          <path d={map.nz} />
        </svg>
        <Pin className="akl" />
        <p className="label">
          I live here
          <svg viewBox="0 0 60 40" aria-hidden="true">
            <motion.path d="M4 10 C 18 30, 34 32, 52 22 M42 16 L 53 21 L 46 32" {...arrow} />
          </svg>
        </p>
      </div>

      <div className="land fr">
        <svg viewBox="0 0 304.5 300" role="img" aria-label="Map of France, with a pin on the Vendée coast">
          <path d={map.fr} />
        </svg>
        <Pin className="vendee" />
        <p className="label">
          <svg viewBox="0 0 60 40" aria-hidden="true">
            <motion.path d="M56 30 C 42 8, 24 6, 8 18 M18 24 L 7 19 L 13 8" {...arrow} />
          </svg>
          <span>
            I lived here, <span className="together">2023 to 2025</span>
          </span>
        </p>
      </div>

      <Polaroid
        className="small"
        src={cabins}
        width={640}
        height={960}
        side="left"
        tilt={-4}
        alt="A row of white wooden beach cabins in soft pink evening light"
        caption="Beach cabins on Noirmoutier."
      />
    </section>
  );
}
