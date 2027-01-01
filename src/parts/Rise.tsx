import { type HTMLMotionProps, motion } from "motion/react";

type Props = HTMLMotionProps<"li"> & {
  /** Staggers the ones that sit side by side. */
  order?: number;
};

const spring = (order: number) => ({
  initial: { opacity: 0, y: 36, scale: 0.95 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, amount: 0.15 },
  transition: { type: "spring", bounce: 0.3, duration: 0.8, delay: order * 0.07 } as const,
});

/** A list item that springs up into place, once, when you get to it. */
export function Rise({ order = 0, ...rest }: Props) {
  return <motion.li {...spring(order)} {...rest} />;
}

/** The same, for something that isn't in a list. */
export function RiseBox({ order = 0, ...rest }: HTMLMotionProps<"div"> & { order?: number }) {
  return <motion.div {...spring(order)} {...rest} />;
}
