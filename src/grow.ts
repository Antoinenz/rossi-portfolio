import { flushSync } from "react-dom";

/** The header of a project's page, or its picture in a list, when it's on the screen. */
const named = (slug: string) => {
  const all = [...document.querySelectorAll<HTMLElement>(`[data-cover="${slug}"]`)];
  return all.find((one) => {
    const { top, bottom, height } = one.getBoundingClientRect();
    return height > 0 && bottom > 0 && top < innerHeight;
  });
};

/** Whether the page is being swapped with a cover that grows or shrinks, so nothing else should come in by itself. */
export let growing = false;

/** Swaps the page while the cover of a project moves to its place on the next one. Without it, the swap is just at once. */
export function grow(slug: string | undefined, swap: () => void) {
  const from = slug && named(slug);
  if (!from || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();

  // The next page's own picture may still be on its way, so it starts with the one that's here.
  const picture = from.querySelector("img")?.currentSrc;
  let to: HTMLElement | undefined;
  from.style.viewTransitionName = "cover";
  growing = true;
  const transition = document.startViewTransition(() => {
    try {
      flushSync(swap);
      from.style.viewTransitionName = "";
      to = named(slug);
      if (!to) return;
      to.style.viewTransitionName = "cover";
      if (picture) Object.assign(to.style, { backgroundImage: `url("${picture}")`, backgroundSize: "cover", backgroundPosition: "50% 50%" });
    } finally {
      growing = false;
    }
  });
  transition.finished.finally(() => {
    if (to) to.style.viewTransitionName = "";
  });
}
