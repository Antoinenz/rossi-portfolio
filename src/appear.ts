import { type RefObject, useEffect } from "react";

/** How long a line waits for its picture before it comes in without it. */
const PATIENCE = 500;

/**
 * Lets something come up softly when you scroll down to it, with its picture already there if that's possible.
 * What is on the screen first, or above it, just stays. Without JavaScript nothing is ever hidden.
 */
export function useAppear(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const picture = element.querySelector("img");
    let timer = 0;
    let below = false;

    const come = () => {
      clearTimeout(timer);
      picture?.removeEventListener("load", come);
      picture?.removeEventListener("error", come);
      if (picture && !picture.complete) {
        // The picture fades in by itself later.
        element.dataset.picture = "late";
        picture.addEventListener("load", () => (element.dataset.picture = "here"), { once: true });
        picture.addEventListener("error", () => delete element.dataset.picture, { once: true });
      }
      delete element.dataset.below;
    };

    // Everything above the lower edge of the screen counts as seen, however fast somebody got past it.
    // It starts a little above that edge, or most of it would happen where nobody can see it.
    const seen = new IntersectionObserver(
      (entries) => {
        const { isIntersecting, boundingClientRect } = entries.at(-1)!;
        if (!isIntersecting && !below && boundingClientRect.top > innerHeight) {
          element.dataset.below = "";
          below = true;
        }
        if (!isIntersecting && below) return;
        seen.disconnect();
        if (!below) return;
        if (!picture || picture.complete) return come();
        picture.addEventListener("load", come);
        picture.addEventListener("error", come);
        timer = window.setTimeout(come, PATIENCE);
      },
      { rootMargin: "1000000px 0px -7% 0px" },
    );
    seen.observe(element);

    // Browsers on phones only start on a picture when it's nearly there, which is too late for a quick thumb.
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)?.isIntersecting) return;
        near.disconnect();
        if (picture) picture.loading = "eager";
      },
      { rootMargin: "150% 0px" },
    );
    near.observe(element);

    return () => {
      clearTimeout(timer);
      seen.disconnect();
      near.disconnect();
    };
  }, []);
}
