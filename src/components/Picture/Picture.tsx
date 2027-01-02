import clsx from "clsx";
import { motion, useScroll, useTransform } from "motion/react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import Image from "../Image";

type Props = {
  src: string;
  alt: string;
  description: string;
  width?: number;
  rotate?: number;
  invert?: boolean;
};

const look = "flex flex-col items-center justify-center gap-3 p-[15px] shadow-md rounded-[20px] bg-card border border-line";

const Inside = ({ src, alt, description }: Props) => (
  <>
    <div className="relative w-full aspect-4/3 inset-shadow-sm rounded-sm overflow-hidden">
      <Image fill src={src} alt={alt} />
    </div>
    <p className="opacity-80 text-sm">{description}</p>
  </>
);

/** Moves and turns with the scroll. */
function Scrolled(props: Props) {
  const { width = 18, rotate = 3, invert = false } = props;
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "65vh end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], [invert ? -300 : 300, 0]);
  const rotateVal = useTransform(scrollYProgress, [0, 1], [invert ? -rotate : rotate * (invert ? -3 : 3), rotate]);
  const opacityVal = useTransform(scrollYProgress, [0, 0.2, 1], [0, 1, 1]);

  return (
    <motion.div
      ref={ref}
      style={{
        width: `${width}rem`,
        maxWidth: "100%",
        rotate: rotateVal,
        translateX: x,
        opacity: opacityVal,
      }}
      className={look}
    >
      <Inside {...props} />
    </motion.div>
  );
}

/**
 * Slides in once, for touch screens. They scroll without waiting for JavaScript, so a picture that follows the
 * scroll is always a little behind and stutters. This one the browser moves by itself.
 */
function Slid(props: Props) {
  const { width = 18, rotate = 3, invert = false } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [here, setHere] = useState(false);

  useEffect(() => {
    // The box around it, because the picture itself starts outside the screen.
    const box = ref.current!;
    const watcher = new IntersectionObserver(
      async ([entry]) => {
        if (!entry!.isIntersecting) return;
        watcher.disconnect();
        // Unpacking a photo halfway through the slide would make it stutter again.
        const ready = box.querySelector("img")!.decode().catch(() => {});
        await Promise.race([ready, new Promise((late) => setTimeout(late, 500))]);
        setHere(true);
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    watcher.observe(box);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ width: `${width}rem`, maxWidth: "100%" }}>
      <div
        className={clsx("slides-in", look)}
        data-here={here || undefined}
        style={{ "--from": invert ? "-300px" : "300px", "--turn": `${rotate}deg` } as CSSProperties}
      >
        <Inside {...props} />
      </div>
    </div>
  );
}

export default function Picture(props: Props) {
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(matchMedia("(hover: none) and (pointer: coarse)").matches), []);
  return touch ? <Slid {...props} /> : <Scrolled {...props} />;
}
