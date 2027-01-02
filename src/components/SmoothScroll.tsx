import Lenis from "lenis";
import { useEffect } from "react";

let lenis: Lenis | null = null;

/** Ends a glide. Scrolling to where it already thinks it is doesn't: then it goes on, all the way down the next page. */
const halt = () => {
  lenis?.stop();
  lenis?.start();
};

/** Jumps there at once, also when a wheel scroll is still gliding. */
export const jump = (to: number | HTMLElement) => {
  halt();
  if (typeof to === "number") scrollTo({ top: to, behavior: "instant" });
  else to.scrollIntoView({ behavior: "instant" });
  // It still has the height of the page before, and would stop there.
  lenis?.resize();
};

export const glideToTop = () => {
  halt();
  scrollTo({ top: 0, behavior: lenis ? "smooth" : "instant" });
};

export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mine = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });
    lenis = mine;

    let rafId = 0;
    const raf = (time: number) => {
      mine.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      mine.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
