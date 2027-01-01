import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

type Props = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** The edge of the sheet it slides in from and hangs over. */
  side: "left" | "right";
  tilt: number;
  className?: string;
};

export function Polaroid({ src, width, height, alt, caption, side, tilt, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 0.6"] });
  const x = useTransform(scrollYProgress, [0, 1], [side === "left" ? "-50%" : "50%", "0%"]);
  const rotate = useTransform(scrollYProgress, [0, 1], [tilt * 3, tilt]);
  const opacity = useTransform(scrollYProgress, [0, 0.2], [0, 1]);

  return (
    <div ref={ref} className={`polaroid-place ${side} ${className}`}>
      <motion.figure className="polaroid" style={still ? { rotate: tilt } : { x, rotate, opacity }}>
        <img src={src} width={width} height={height} alt={alt} loading="lazy" />
        <figcaption>{caption}</figcaption>
      </motion.figure>
    </div>
  );
}
