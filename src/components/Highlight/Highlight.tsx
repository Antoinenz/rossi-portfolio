import clsx from "clsx";
import { motion } from "motion/react";
import type { ReactNode } from "react";

const Highlight = ({ children, className, delay }: { children: ReactNode; className?: string; delay?: number }) => {
  return (
    <motion.span
      initial={{ scale: 1.3, opacity: 0 }}
      viewport={{ amount: 0.5, margin: "-10%", once: true }}
      whileInView={{ scale: 1.07, rotate: -1, translateY: -2, opacity: 1 }}
      transition={{ duration: 0.9, type: "spring", bounce: 0.5, delay }}
      className={clsx("vl-highlight", className)}
    >
      {children}
    </motion.span>
  );
};

export default Highlight;
