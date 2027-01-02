import clsx from "clsx";
import { type Filter, filtered, filters, setFilter, useFilter } from "../../filters";
import type { Project } from "../../projects";
import { useLanguage } from "../../router";

/** Looks like the top bar, one size smaller. */
export default function Filters({ projects }: { projects: Project[] }) {
  const { language, t } = useLanguage();
  const now = useFilter();
  const some = (Object.keys(filters) as Filter[]).filter((filter) => filtered(projects, filter).length);
  if (some.length < 2) return null;

  return (
    <div role="group" aria-label={t("Show", "Afficher")} className="flex flex-row w-fit -ml-1.5 bg-card rounded-full p-1.5 shadow-lg">
      {[undefined, ...some].map((filter) => (
        <button
          key={filter ?? "all"}
          type="button"
          aria-pressed={filter === now}
          onClick={() => setFilter(filter)}
          className={clsx(
            "relative after:absolute after:-inset-y-1.5 after:inset-x-0 px-3.5 max-[359px]:px-2.5 min-w-11 h-9 rounded-full font-medium text-sm md:text-base transition-all active:scale-90 hover:scale-105",
            filter === now ? "bg-foreground/7" : "hover:bg-foreground/7 opacity-65",
          )}
        >
          {filter ? filters[filter][language] : t("All", "Tout")}
        </button>
      ))}
    </div>
  );
}
