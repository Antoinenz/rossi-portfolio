import { flushSync } from "react-dom";

// A project's cover grows from the list into its page, and shrinks back. Everything that moves is a copy on top of the
// page, with the real one hidden until the copy is there. That way the size, the corners and what's cropped off all
// change together, and it's the same in every browser. View transitions only move flat pictures of them.

const corners = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"] as const;

/** The top bar is on 10, the page is under 3. */
const levels = { page: "4", cover: "5", icon: "6" };

/** Whether the page is being swapped with a cover that grows or shrinks, so nothing else should come in by itself. */
export let growing = false;

const onScreen = (element: Element) => {
  const { top, bottom, height } = element.getBoundingClientRect();
  return height > 0 && bottom > 0 && top < innerHeight;
};
/** The header of a project's page, or its picture in a list, when it's on the screen. */
const named = (slug: string) => [...document.querySelectorAll<HTMLElement>(`#root [data-cover="${slug}"]`)].find(onScreen);
/** The big icon on a project's page. */
const bigIcon = () => [...document.querySelectorAll<HTMLElement>("#root [data-icon]")].find(onScreen);

/** What's still on its way. Calling one puts it where it was going. */
const going = new Set<() => void>();
function until(animation: Animation, done: () => void) {
  const end = () => {
    if (!going.delete(end)) return;
    done();
    animation.cancel();
  };
  going.add(end);
  animation.finished.then(end, () => {});
}

const style = (element: HTMLElement, styles: Partial<CSSStyleDeclaration>) => Object.assign(element.style, styles);
const filling = { position: "absolute", inset: "0", width: "100%", height: "100%" };

/** Something that's only there to look at. */
function onTop(element: HTMLElement, styles: Partial<CSSStyleDeclaration>) {
  element.setAttribute("aria-hidden", "true");
  element.inert = true;
  style(element, { pointerEvents: "none", ...styles });
  document.body.append(element);
  return element;
}

/** Where a cover is on the screen, how round each corner is and how far its picture is zoomed in. */
function measured(box: HTMLElement) {
  const { left, top, width, height } = box.getBoundingClientRect();
  const look = getComputedStyle(box);
  // A line in the list is a bit bigger under the mouse, and its corners with it.
  const scale = width / (box.offsetWidth || width);
  const picture = box.querySelector("img");
  return {
    frame: {
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${left}px, ${top}px)`,
      ...Object.fromEntries(corners.map((corner) => [corner, `${parseFloat(look[corner]) * scale}px`])),
    },
    width,
    picture,
    source: picture?.getAttribute("src"),
    zoom: picture ? picture.getBoundingClientRect().width / width : 1,
    position: picture ? getComputedStyle(picture).objectPosition : "50% 50%",
    ring: getComputedStyle(box, "::after").boxShadow,
  };
}

/** A copy of the page that's about to go, to fade out over the next one. Without the cover and the icon, they go on by themselves. */
function pageNow(slug: string) {
  const page = document.querySelector("main")?.closest("#root > *");
  const sky = document.querySelector(".gradient-bg");
  if (!page) return;
  const copy = document.createElement("div");
  const inside = document.createElement("div");
  style(copy, { position: "fixed", inset: "0", overflow: "hidden", contain: "strict", background: "var(--background)", zIndex: levels.page });
  style(inside, { position: "absolute", top: `${-scrollY}px`, left: "0", width: "100%" });
  if (sky) copy.append(sky.cloneNode());
  copy.append(inside);
  inside.append(page.cloneNode(true));
  for (const picture of copy.querySelectorAll("img")) picture.decoding = "sync";
  for (const gone of copy.querySelectorAll<HTMLElement>(`[data-cover="${slug}"], [data-icon]`)) gone.style.visibility = "hidden";
  return copy;
}

/** A copy of the icon, in the same spot on the screen. */
function iconNow(icon: HTMLElement) {
  const { left, top, width, height } = icon.getBoundingClientRect();
  const copy = icon.cloneNode(true) as HTMLElement;
  copy.style.setProperty("--accent", getComputedStyle(icon).getPropertyValue("--accent"));
  for (const picture of copy.querySelectorAll("img")) picture.decoding = "sync";
  return (scroll: number) =>
    onTop(copy, {
      position: "absolute",
      left: `${left}px`,
      top: `${top + scroll}px`,
      width: `${width}px`,
      height: `${height}px`,
      margin: "0",
      transition: "none",
      visibility: "visible",
      zIndex: levels.icon,
    });
}

/** Comes up from behind the edge of the cover, goes a bit too far and settles. */
const spring: Keyframe[] = Array.from({ length: 41 }, (_, step) => {
  const time = (step / 40) * 8;
  const left = step === 40 ? 0 : Math.exp(-0.78 * time) * (Math.cos(1.45 * time) + 0.54 * Math.sin(1.45 * time));
  return { transform: `translateY(${left * 60}%) scale(${1 - left * 0.75})`, opacity: Math.min(1, step / 6) };
});

/** Swaps the page while the cover of a project moves to its place on the next one. Without one on the screen, the swap is just at once. */
export function grow(slug: string | undefined, swap: () => void) {
  for (const end of [...going]) end();
  const from = slug && named(slug);
  if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();

  const start = measured(from);
  // The next page's own picture may still be on its way, so it starts with the one that's here.
  const here = start.picture?.currentSrc;
  const oldPage = pageNow(slug);
  const oldIcon = bigIcon();
  const leaving = oldIcon && iconNow(oldIcon);

  growing = true;
  try {
    flushSync(swap);
  } finally {
    growing = false;
  }

  if (oldPage) {
    onTop(oldPage, {});
    until(oldPage.animate({ opacity: [1, 0] }, { duration: 240, easing: "ease-out", fill: "both" }), () => oldPage.remove());
  }
  if (leaving) {
    const icon = leaving(scrollY);
    until(
      icon.animate({ transform: ["none", "translateY(25%) scale(0.4)"], opacity: [1, 0] }, { duration: 190, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "both" }),
      () => icon.remove(),
    );
  }

  const to = named(slug);
  if (!to) return;

  // It doesn't get bigger under the mouse until the copy is there.
  style(to, { visibility: "hidden", scale: "1", transition: "none" });
  const end = measured(to);
  const bigger = end.width > start.width;
  const timing: KeyframeAnimationOptions = { duration: bigger ? 560 : 460, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "both" };

  const cover = document.createElement("div");
  const inside = document.createElement("div");
  style(inside, filling);
  cover.append(inside);
  if (here) {
    const picture = Object.assign(new Image(), { src: here, alt: "", decoding: "sync" });
    style(picture, { ...filling, objectFit: "cover", objectPosition: start.position });
    inside.append(picture);
  }
  // A bigger file of the same picture, or the other one that was made for that place.
  if (end.picture && (bigger || end.source !== start.source)) {
    const next = (end.picture.closest("picture") ?? end.picture).cloneNode(true) as HTMLElement;
    const picture = next instanceof HTMLImageElement ? next : next.querySelector("img")!;
    picture.loading = "eager";
    style(picture, { ...filling, opacity: "0", visibility: "visible", transform: "none", transition: "none" });
    picture.addEventListener("load", () => picture.animate({ opacity: [0, 1] }, { duration: 200, fill: "forwards" }), { once: true });
    inside.append(next);
  }
  for (const [ring, opacity] of [[start.ring, [1, 0]], [end.ring, [0, 1]]] as const) {
    if (ring === "none") continue;
    const edge = document.createElement("div");
    style(edge, { ...filling, borderRadius: "inherit", boxShadow: ring });
    cover.append(edge);
    edge.animate({ opacity: [...opacity] }, timing);
  }
  onTop(cover, {
    position: "absolute",
    // With the page, in case somebody scrolls already.
    top: `${scrollY}px`,
    left: "0",
    overflow: "hidden",
    background: getComputedStyle(to).getPropertyValue("--accent"),
    zIndex: levels.cover,
  });
  inside.animate({ transform: [`scale(${start.zoom})`, `scale(${end.zoom})`] }, timing);
  until(cover.animate([start.frame, end.frame], timing), () => {
    // Under the real picture, for when that one isn't there yet.
    if (here && !end.picture?.complete) style(to, { backgroundImage: `url("${here}")`, backgroundSize: "cover", backgroundPosition: start.position });
    to.style.visibility = "";
    cover.remove();
    requestAnimationFrame(() => style(to, { scale: "", transition: "" }));
  });

  const newIcon = bigIcon();
  if (!newIcon) return;
  const icon = iconNow(newIcon)(scrollY);
  style(newIcon, { visibility: "hidden", transition: "none" });
  until(icon.animate(spring, { duration: 900, delay: 130, fill: "both" }), () => {
    newIcon.style.visibility = "";
    icon.remove();
    requestAnimationFrame(() => (newIcon.style.transition = ""));
  });
}
