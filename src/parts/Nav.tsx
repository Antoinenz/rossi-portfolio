import { type MouseEvent, useEffect, useState } from "react";
import avatar from "../../assets/pictures/avatar.webp";
import { links } from "../content";
import { Icon, type IconName } from "./Icon";

const tabs: { id: string; label: string; icon: IconName }[] = [
  { id: "top", label: "home", icon: "home" },
  { id: "projects", label: "projects", icon: "apps" },
  { id: "photos", label: "photos", icon: "photo_camera" },
  { id: "cv", label: "cv", icon: "description" },
];

/** Which tab you're in, if any. Plenty of the page sits between them, and then none is lit. */
function usePlace() {
  const [place, setPlace] = useState({ id: "top", scrolled: false });
  useEffect(() => {
    const look = () => {
      const line = innerHeight * 0.4;
      const [, ...sections] = tabs.map(({ id }) => ({ id, box: document.getElementById(id)!.getBoundingClientRect() }));
      const inside = sections.find(({ box }) => box.top < line && box.bottom > line);
      const id = inside?.id ?? (sections[0]!.box.top >= line ? "top" : "");
      const scrolled = scrollY > 10;
      setPlace((now) => (now.id === id && now.scrolled === scrolled ? now : { id, scrolled }));
    };
    look();
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => {
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
    };
  }, []);
  return place;
}

/** #top is the whole sheet, which starts below the edge of the window. */
const toTheTop = (event: MouseEvent) => {
  event.preventDefault();
  history.pushState(null, "", "#top");
  scrollTo({ top: 0 });
};

export function Nav() {
  const { id: here, scrolled } = usePlace();
  return (
    <header className={scrolled ? "nav tight" : "nav"}>
      <a className="nav-who" href="#top" onClick={toTheTop} aria-label="antoine rossi, back to the top">
        <img src={avatar} width={112} height={112} alt="" />
        <span>antoine rossi</span>
      </a>
      <nav aria-label="sections">
        <ul>
          {tabs.map((tab) => (
            <li key={tab.id}>
              <a
                href={`#${tab.id}`}
                aria-current={here === tab.id ? "true" : undefined}
                onClick={tab.id === "top" ? toTheTop : undefined}
              >
                <Icon name={tab.icon} />
                {tab.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <ul className="nav-out">
        <li>
          <a href={links.github} aria-label="github">
            <Icon name="github" />
          </a>
        </li>
        <li>
          <a href={links.linkedin} aria-label="linkedin">
            <Icon name="linkedin" />
          </a>
        </li>
      </ul>
    </header>
  );
}
