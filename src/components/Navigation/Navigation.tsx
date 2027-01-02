import clsx from "clsx";
import { useMotionValueEvent, useScroll } from "motion/react";
import { type SVGProps, useEffect, useState } from "react";
import avatar from "../../../assets/pictures/avatar.webp";
import { links } from "../../content";
import { useLanguage } from "../../router";
import GitHubIcon from "../Icons/GitHub";
import GridIcon from "../Icons/Grid";
import HomeIcon from "../Icons/Home";
import LinkedInIcon from "../Icons/LinkedIn";
import { Archive } from "../Icons/papicons";

/** As big as the icons beside it. */
const ArchiveIcon = (props: SVGProps<SVGSVGElement>) => <Archive viewBox="1.33 1.33 21.34 21.34" {...props} />;

const nav = [
  { title: { en: "Home", fr: "Accueil" }, href: "/", icon: HomeIcon },
  { title: { en: "Projects", fr: "Projets" }, href: "/projects", icon: GridIcon, sub: true },
  { title: { en: "Archive", fr: "Archives" }, href: "/archive", icon: ArchiveIcon, sub: true },
];

const Navigation = () => {
  const { language, page, t, to } = useLanguage();
  const { scrollY } = useScroll();
  const [hasScrolled, setHasScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setHasScrolled(latest > 10);
  });
  useEffect(() => setHasScrolled(window.scrollY > 10), []);

  return (
    <div className="w-full flex items-center justify-center">
      <nav
        aria-label={t("Main", "Principale")}
        style={{ viewTransitionName: "top-bar" }}
        className={clsx(
          "fixed top-1 md:top-2 flex flex-row md:gap-1 bg-card rounded-full p-1.5 h-12 -mb-12 md:-mb-14 z-10 transition-all ease-(--bezier-jiggle) duration-270",
          hasScrolled ? "shadow-xl/15 lg:top-3" : "shadow-lg lg:top-6 md:h-14",
        )}
      >
        <div
          className={clsx(
            "transition-all ease-(--bezier-jiggle) duration-270 flex items-center gap-2 pr-1",
            hasScrolled ? "lg:w-42" : "w-fit md:pl-1 lg:w-45",
          )}
        >
          <a href={to("/")} aria-label={t("Antoine Rossi, home", "Antoine Rossi, accueil")} className="relative after:absolute after:-inset-1 flex items-center gap-3">
            <img src={avatar} alt="" width={128} height={128} className="rounded-full min-w-9 w-9 aspect-square" />
            <p className="font-bold leading-tight text-md whitespace-nowrap hidden lg:block">Antoine Rossi</p>
          </a>
        </div>

        {nav.map((item) => {
          const active = item.sub ? page.startsWith(item.href) : item.href === page;
          return (
            <a
              key={item.href}
              href={to(item.href)}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "relative after:absolute after:-inset-y-1 after:inset-x-0 font-medium text-md leading-tight px-3.5 max-[379px]:px-2.5 max-[359px]:px-1.5 h-full flex items-center justify-center gap-1.5 max-[359px]:gap-1 rounded-full cursor-pointer transition-all active:scale-90 hover:scale-105",
                active ? "bg-foreground/7" : "hover:bg-foreground/7 opacity-65",
                hasScrolled ? "" : "lg:px-5 lg:gap-2",
              )}
            >
              <item.icon fill="var(--foreground)" className="w-6 h-6 max-[359px]:w-5 max-[359px]:h-5" />
              <p className="text-sm md:text-base"> {item.title[language]}</p>
            </a>
          );
        })}

        <div
          className={clsx(
            "w-22 transition-all ease-(--bezier-jiggle) duration-270 items-center justify-end gap-4 p-1 px-4 hidden md:flex",
            hasScrolled ? "" : "lg:w-45",
          )}
        >
          <a
            href={links.github}
            target="_blank"
            rel="noopener"
            aria-label="GitHub"
            className="relative after:absolute after:-inset-2.5 opacity-65 hover:opacity-100 transition-all ease-(--bezier-jiggle) duration-270"
          >
            <GitHubIcon fill="var(--foreground)" className="w-6 h-6" />
          </a>
          <a
            href={links.linkedin}
            target="_blank"
            rel="noopener"
            aria-label="LinkedIn"
            className="relative after:absolute after:-inset-2.5 opacity-65 hover:opacity-100 transition-all ease-(--bezier-jiggle) duration-270"
          >
            <LinkedInIcon fill="var(--foreground)" className="w-6 h-6" />
          </a>
        </div>
      </nav>
    </div>
  );
};

export default Navigation;
