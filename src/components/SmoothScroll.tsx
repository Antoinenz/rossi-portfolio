import Lenis from "lenis";
import { useEffect } from "react";

let lenis: Lenis | null = null;

/** Jumps there at once, also when a wheel scroll is still gliding. */
export const jump = (to: number | HTMLElement) => {
  if (lenis) lenis.scrollTo(to, { immediate: true, force: true });
  else if (typeof to === "number") scrollTo({ top: to, behavior: "instant" });
  else to.scrollIntoView({ behavior: "instant" });
};

export const glideToTop = () => {
  if (lenis) lenis.scrollTo(0);
  else scrollTo({ top: 0, behavior: "instant" });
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
