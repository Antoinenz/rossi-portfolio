import Lenis from "lenis";
import { useEffect } from "react";

let lenis: Lenis | null = null;

/** Jumps there at once, also when a wheel scroll is still gliding. */
export const jump = (to: number | HTMLElement) => {
  if (typeof to === "number") scrollTo({ top: to, behavior: "instant" });
  else to.scrollIntoView({ behavior: "instant" });
  // It still has the height of the page before, and would stop there.
  lenis?.resize();
  lenis?.scrollTo(scrollY, { immediate: true, force: true });
};

export const glideToTop = () => scrollTo({ top: 0, behavior: lenis ? "smooth" : "instant" });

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
