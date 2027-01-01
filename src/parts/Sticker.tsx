import { motion } from "motion/react";
import type { ReactNode } from "react";

/** A word slapped onto the page. Used for one word per title, never for body text. */
export function Sticker({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <motion.span
      className={light ? "sticker light" : "sticker"}
      initial={{ opacity: 0, scale: 1.3, rotate: 2 }}
      whileInView={{ opacity: 1, scale: 1.04, rotate: -1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ type: "spring", bounce: 0.5, duration: 0.9 }}
    >
      {children}
    </motion.span>
  );
}
