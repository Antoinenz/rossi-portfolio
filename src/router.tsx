import { createContext, type ReactNode, use, useEffect, useLayoutEffect, useRef, useState } from "react";
import { glideToTop, jump } from "./components/SmoothScroll";
import { grow } from "./grow";
import { addressIn, type Language, pick, split } from "./language";
import { isPage, match, type Route } from "./routes";
import { type Project, ProjectsProvider } from "./projects";
import { countVisit } from "./visits";

/** `page` is the address without its language. */
type Place = { path: string; page: string; language: Language; route: Route };
const Here = createContext<Place>(null!);
export const useHere = () => use(Here);

/** `t` picks the words, `to` gives one of our own addresses in the language of this page, and `other` is this page in the other one. */
export function useLanguage() {
  const { language, page } = useHere();
  const not: Language = language === "en" ? "fr" : "en";
  return {
    language,
    page,
    other: { language: not, href: addressIn(not, page) },
    t: <T,>(en: T, fr: T) => pick(language, en, fr),
    to: (address: string) => (address.startsWith("/") ? addressIn(language, address) : address),
  };
}

const clean = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

type Spot = { path: string; projects: Project[]; scroll?: { y: number } | { hash: string } };

/** How far down each page in this tab's history was. It survives a reload, because a phone throws pages away all the time. */
const heights = {
  all(): Record<string, number> {
    try {
      return JSON.parse(sessionStorage.getItem("heights") ?? "{}");
    } catch {
      return {};
    }
  },
  get: (entry: string) => heights.all()[entry],
  keep(entry: string) {
    const { [entry]: _, ...others } = heights.all();
    try {
      sessionStorage.setItem("heights", JSON.stringify(Object.fromEntries([...Object.entries(others).slice(-49), [entry, Math.round(scrollY)]])));
    } catch {
      // Storage is off or full: back then goes to the top.
    }
  },
};
/** The project a page is about, if it is. */
const projectOf = (path: string) => split(path).page.match(/^\/projects\/(.+)$/)?.[1];
const thisEntry = (): string => history.state?.entry ?? location.href;

let loading: Promise<Project[]> | undefined;
const load = () =>
  (loading ??= fetch("/projects.json")
    .then((answer) => {
      if (!answer.ok) throw new Error(`projects.json: ${answer.status}`);
      return answer.json();
    })
    .catch((error) => {
      loading = undefined;
      throw error;
    }));

/**
 * Plain links do the work: a click on one of our own pages swaps the page without a reload, so the
 * top bar stays where it is. Anything else, or anything that goes wrong, is a normal page load.
 */
export function Router({
  path,
  projects,
  children,
}: {
  path: string;
  projects: Project[];
  children: (here: Place) => ReactNode;
}) {
  const [spot, setSpot] = useState<Spot>({ path: clean(path), projects });
  const latest = useRef(spot);
  latest.current = spot;
  const here = { path: spot.path, ...split(spot.path), route: match(spot.path, spot.projects) };
  const { route, language } = here;

  useEffect(() => {
    let turn = 0;
    let entry = thisEntry();
    countVisit(latest.current.path, document.referrer);

    // The browser puts back a reload by itself, except when it was quicker than the page.
    const [arrived] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (arrived && arrived.type !== "navigate" && !scrollY && !location.hash) jump(heights.get(entry) ?? 0);

    const show = async (url: URL, scroll: Spot["scroll"], arrive?: () => void) => {
      const mine = ++turn;
      const to = clean(url.pathname);
      let list = latest.current.projects;
      if (!list.length && split(to).page.startsWith("/projects")) list = await load();
      // Somebody clicked something else in the meantime.
      if (mine !== turn) return;
      const was = latest.current.path;
      arrive?.();
      countVisit(to, "");
      const into = projectOf(to);
      const from = projectOf(was);
      grow(into && from ? undefined : (into ?? from), () => setSpot({ path: to, projects: list, scroll }));
    };

    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.("a");
      if (!link || link.target || link.hasAttribute("download") || link.origin !== location.origin) return;
      const url = new URL(link.href);
      if (!isPage(clean(url.pathname))) return;
      if (clean(url.pathname) === latest.current.path) {
        if (url.hash) return;
        // The page you're on: back to the top of it.
        event.preventDefault();
        if (location.hash) history.replaceState(history.state, "", url.pathname);
        glideToTop();
        return;
      }
      event.preventDefault();
      entry = thisEntry();
      heights.keep(entry);
      // The same page in the other language stays where it is.
      const same = split(clean(url.pathname)).page === split(latest.current.path).page;
      if (same) url.search = location.search;
      show(url, url.hash ? { hash: url.hash } : { y: same ? scrollY : 0 }, () => {
        history.scrollRestoration = "manual";
        entry = `${Date.now()}`;
        history.pushState({ entry }, "", url);
      }).catch(() => location.assign(url));
    };

    const back = (event: PopStateEvent) => {
      const url = new URL(location.href);
      if (clean(url.pathname) === latest.current.path) return;
      heights.keep(entry);
      entry = event.state?.entry ?? url.href;
      show(url, { y: heights.get(entry) ?? 0 }).catch(() => location.reload());
    };

    // A reload, or coming back from another site, is the browser's to put back.
    const leave = () => {
      heights.keep(entry);
      history.scrollRestoration = "auto";
    };

    // From the moment a finger or a mouse is on a link, so it's there at the click.
    const near = (event: PointerEvent) => {
      const href = (event.target as Element).closest?.("a")?.getAttribute("href");
      if (href && !latest.current.projects.length && split(href).page.startsWith("/projects")) load().catch(() => {});
    };

    document.addEventListener("pointerover", near);
    document.addEventListener("click", click);
    addEventListener("popstate", back);
    addEventListener("pagehide", leave);
    // The last thing a phone tells a page before it throws it away.
    const hidden = () => document.hidden && heights.keep(entry);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("pointerover", near);
      document.removeEventListener("click", click);
      removeEventListener("popstate", back);
      removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);

  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    document.title = route.title;
    document.documentElement.lang = language === "fr" ? "fr" : "en-NZ";
    const main = document.querySelector("main");
    main?.focus({ preventScroll: true });
    const to = spot.scroll;
    const target = to && "hash" in to && document.querySelector<HTMLElement>(to.hash);
    jump(target || (to && "y" in to ? to.y : 0));
  }, [spot]);

  return (
    <Here value={here}>
      <ProjectsProvider value={spot.projects}>{children(here)}</ProjectsProvider>
    </Here>
  );
}
