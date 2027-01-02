import clsx from "clsx";
import { type Filter, filtered, filters, setFilter, useFilter } from "../../filters";
import type { Project } from "../../projects";
import { useLanguage } from "../../router";

/** Up, a bit back, and still. */
const pop: Keyframe[] = [{ scale: "1" }, { scale: "1.16", offset: 0.35 }, { scale: "0.96", offset: 0.7 }, { scale: "1" }];

/** One at most is on. Pressing that one again shows everything. */
export default function Filters({ projects }: { projects: Project[] }) {
  const { language, t } = useLanguage();
  const now = useFilter();
  const some = (Object.keys(filters) as Filter[]).filter((filter) => filtered(projects, filter).length);
  if (some.length < 2) return null;

  return (
    <div role="group" aria-label={t("Show only", "N’afficher que")} className="flex flex-row flex-wrap justify-center md:justify-start gap-2 max-[359px]:gap-1.5">
      {some.map((filter) => {
        const on = filter === now;
        return (
          <button
            key={filter}
            type="button"
            aria-pressed={on}
            onClick={({ currentTarget }) => {
              setFilter(on ? undefined : filter);
              if (!matchMedia("(prefers-reduced-motion: reduce)").matches) currentTarget.animate(pop, { duration: 380, easing: "ease-out" });
            }}
            className="group relative after:absolute after:-inset-y-1 after:inset-x-0 h-10 px-4 max-[359px]:px-2.5 rounded-full font-semibold text-sm md:text-base transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <span
              aria-hidden="true"
              className={clsx(
                "absolute inset-0 rounded-full border overflow-hidden transition-colors duration-200",
                "before:absolute before:-inset-px before:rounded-full before:bg-foreground before:transition-[scale,opacity] before:duration-300 before:ease-[cubic-bezier(0.22,1,0.36,1)]",
                on
                  ? "border-foreground before:scale-100 before:opacity-100"
                  : "border-foreground/65 group-hover:bg-foreground/7 before:scale-50 before:opacity-0",
              )}
            />
            <span className={clsx("relative transition-colors duration-200", on ? "text-paper" : "text-foreground/75")}>{filters[filter][language]}</span>
          </button>
        );
      })}
    </div>
  );
}
