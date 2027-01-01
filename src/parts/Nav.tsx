import { useEffect, useState } from "react";
import avatar from "../../assets/pictures/avatar.webp";
import { links } from "../content";
import { useHere } from "../router";
import { Icon, type IconName } from "./Icon";
import { Out } from "./Out";

/** Only pages that exist. */
const pages: { path: string; label: string; icon: IconName }[] = [
  { path: "/", label: "Home", icon: "home" },
  { path: "/projects", label: "Projects", icon: "grid_view" },
  { path: "/archive", label: "Archive", icon: "archive" },
];

function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const look = () => {
      setScrolled(scrollY > 10);
      // What Safari shows when you pull past either end of the page.
      const half = (document.documentElement.scrollHeight - innerHeight) / 2;
      document.documentElement.classList.toggle("low", scrollY > half);
    };
    look();
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => {
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
    };
  }, []);
  return scrolled;
}

export function Nav() {
  const { path: here } = useHere();
  const scrolled = useScrolled();
  return (
    <header className={scrolled ? "nav tight" : "nav"}>
      <a className="nav-who" href="/" aria-label="Antoine Rossi, home">
        <img src={avatar} width={112} height={112} alt="" />
        <span>Antoine Rossi</span>
      </a>
      <nav aria-label="Pages">
        <ul>
          {pages.map(({ path, label, icon }) => {
            const inside = path !== "/" && here.startsWith(`${path}/`);
            return (
              <li key={path}>
                <a href={path} aria-current={here === path ? "page" : inside ? "true" : undefined}>
                  <Icon name={icon} />
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <ul className="nav-out">
        <li>
          <Out href={links.github} aria-label="GitHub">
            <Icon name="github" />
          </Out>
        </li>
        <li>
          <Out href={links.linkedin} aria-label="LinkedIn">
            <Icon name="linkedin" />
          </Out>
        </li>
      </ul>
    </header>
  );
}
