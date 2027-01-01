import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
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

const arrow = {
  initial: { pathLength: 0 },
  whileInView: { pathLength: 1 },
  viewport: { once: true },
  transition: { duration: 0.6, delay: 0.4, ease: "easeOut" },
} as const;

export function TwoHomes() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.9"] });
  const drawn = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="homes" ref={ref} aria-labelledby="homes-title">
      <div className="homes-words">
        <h2 id="homes-title">
          <Sticker>kia ora</Sticker> et bonjour
        </h2>
        <p>
          i spent two years at school in france, then moved home to auckland. that’s 18,905 km, and you can’t
          move a lot further than that without starting to come back.
        </p>
        <p>then i got a job at a french bakery, so i’m not sure it worked.</p>
      </div>

      <svg className="route" viewBox="0 0 896 760" aria-hidden="true">
        <mask id="route-drawn">
          <motion.path
            d="M124 639 C 340 636, 610 520, 734 191"
            fill="none"
            stroke="#fff"
            strokeWidth="8"
            style={{ pathLength: still ? 1 : drawn }}
          />
        </mask>
        <path className="route-line" d="M124 639 C 340 636, 610 520, 734 191" mask="url(#route-drawn)" />
      </svg>

      <div className="land nz">
        <svg viewBox="0 0 567.3 800" role="img" aria-label="map of New Zealand, with a pin on Auckland">
          <path d={map.nz} />
        </svg>
        <Pin className="akl" />
        <p className="label">
          i live here
          <svg viewBox="0 0 60 40" aria-hidden="true">
            <motion.path d="M4 10 C 18 30, 34 32, 52 22 M42 16 L 53 21 L 46 32" {...arrow} />
          </svg>
        </p>
      </div>

      <div className="land fr">
        <svg viewBox="0 0 304.5 300" role="img" aria-label="map of France, with a pin on the Vendée coast">
          <path d={map.fr} />
        </svg>
        <Pin className="vendee" />
        <p className="label">
          <svg viewBox="0 0 60 40" aria-hidden="true">
            <motion.path d="M56 30 C 42 8, 24 6, 8 18 M18 24 L 7 19 L 13 8" {...arrow} />
          </svg>
          i lived here, 2023 to 2025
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
        caption="beach cabins on noirmoutier."
      />
    </section>
  );
}
