import boats700 from "../assets/pictures/boats-700.webp";
import boats from "../assets/pictures/boats.webp";
import catalogrPicture from "../assets/pictures/catalogr.webp";
import kestrelPicture from "../assets/pictures/kestrel.webp";
import moon700 from "../assets/pictures/moon-700.webp";
import moon from "../assets/pictures/moon.webp";
import picobotPicture from "../assets/pictures/picobot.webp";
import vitrinePicture from "../assets/pictures/vitrine.webp";
import autotypeLogo from "../assets/brand/autotype.svg";
import catalogrIcon from "../assets/brand/catalogr.webp";
import kestrelIcon from "../assets/brand/kestrel.webp";
import picobotLogo from "../assets/brand/picobot.svg";
import podesentarLogo from "../assets/brand/podesentar.svg";
import tachyonLogo from "../assets/brand/tachyon.webp";
import lightroom from "../assets/skills/lightroomclassic.svg";
import rust from "../assets/skills/rust.svg";
import swift from "../assets/skills/swift.svg";
import typescript from "../assets/skills/typescript.svg";
import type { IconName } from "./parts/Icon";

const email = "hello@rossi.nz";

export const links = {
  email: `mailto:${email}`,
  askForCv: `mailto:${email}?subject=${encodeURIComponent("your cv")}`,
  github: "https://github.com/Antoinenz",
  linkedin: "https://linkedin.com/in/antoinenzfr",
  instagram: "https://instagram.com/antoinenzfr",
  gallery: "https://portfolio.rossi.nz",
  tachyon: "https://tachyon-studios.com",
  podesentar: "https://podesentar.com",
  autotype: "https://autotype.tachyon-studios.com",
  picobot: "https://picobot.app",
} as const;

export const address = email;

export const runs = [
  { name: "tachyon studios", logo: tachyonLogo, href: links.tachyon },
  { name: "podesentar", logo: podesentarLogo, href: links.podesentar },
  { name: "picobot", logo: picobotLogo, href: links.picobot },
  { name: "autotype", logo: autotypeLogo, href: links.autotype },
];

export type Project = {
  name: string;
  kind: string;
  title: string;
  made: string;
  href: string;
  icon?: string;
  picture: string;
  /** Which part of the screenshot the card shows. */
  show: string;
};

export const projects: Project[] = [
  {
    name: "Kestrel",
    kind: "mac app",
    title: "a light, compact web browser for the mac",
    made: "rust, swift and webkit",
    href: `${links.github}/kestrel`,
    icon: kestrelIcon,
    picture: kestrelPicture,
    show: "0% 0%",
  },
  {
    name: "Catalogr",
    kind: "desktop",
    title: "a library of every drive, usb stick and sd card you own",
    made: "rust, for mac, windows and linux",
    href: `${links.github}/Catalogr`,
    icon: catalogrIcon,
    picture: catalogrPicture,
    show: "28% 12%",
  },
  {
    name: "Vitrine",
    kind: "self-hosted",
    title: "a photo gallery you run yourself. mine runs on it",
    made: "sveltekit",
    href: `${links.github}/Vitrine`,
    picture: vitrinePicture,
    show: "50% 60%",
  },
];

type SkillPicture = { kind: "picture"; src: string; width: number; height: number; alt: string; show: string };
type SkillList = { kind: "sites"; sites: { name: string; href: string }[] };

export type Skill = {
  id: string;
  name: string;
  field: string;
  logo?: string;
  icon?: IconName;
  text: string[];
  note: string;
  side: SkillPicture | SkillList;
};

export const skills: Skill[] = [
  {
    id: "rust",
    name: "Rust",
    field: "apps and servers",
    logo: rust,
    text: [
      "what most of my apps are written in. it starts fast, doesn’t need much memory, and you end up with one file to run.",
      "Catalogr, Chit, Fidget and my three tagging apps are all rust. so is OpenAir, an airplay 2 sender i wrote from scratch, protocol and all.",
    ],
    note: "pictured: Catalogr, drawing a real card case slot by slot.",
    side: {
      kind: "picture",
      src: catalogrPicture,
      width: 1200,
      height: 778,
      alt: "Catalogr showing a case of SD cards, slot by slot",
      show: "30% 20%",
    },
  },
  {
    id: "typescript",
    name: "TypeScript & React",
    field: "websites and web apps",
    logo: typescript,
    text: [
      "for anything that lives in a browser. picobot’s site is react, and so is the page you’re reading.",
      "i started with a website builder, moved to plain html, css and javascript, and ended up here.",
    ],
    note: "pictured: picobot.app.",
    side: {
      kind: "picture",
      src: picobotPicture,
      width: 1200,
      height: 750,
      alt: "The Picobot website, with three phones showing the chat app",
      show: "50% 40%",
    },
  },
  {
    id: "swift",
    name: "Swift",
    field: "mac and iphone apps",
    logo: swift,
    text: [
      "for when a mac app should feel like a mac app. Kestrel’s windows, tabs and menus are swift and appkit, with a rust core underneath.",
      "it’s made to be light and give you full control. it won’t play drm video.",
    ],
    note: "pictured: Kestrel, looking itself up.",
    side: {
      kind: "picture",
      src: kestrelPicture,
      width: 1200,
      height: 750,
      alt: "Kestrel open on the Wikipedia page about kestrels",
      show: "0% 0%",
    },
  },
  {
    id: "homelab",
    name: "homelab",
    field: "servers and networks",
    icon: "dns",
    text: [
      "two proxmox machines and a raspberry pi, overkill on purpose. every app gets a container of its own.",
      "when the main machine goes down, a spare laptop takes over most of these sites.",
    ],
    note: "all of these run on it. go and poke one.",
    side: {
      kind: "sites",
      sites: [
        { name: "portfolio.rossi.nz", href: links.gallery },
        { name: "podesentar.com", href: links.podesentar },
        { name: "picobot.app", href: links.picobot },
        { name: "tachyon-studios.com", href: links.tachyon },
        { name: "downloadanything.nz", href: "https://downloadanything.nz" },
      ],
    },
  },
  {
    id: "lightroom",
    name: "Lightroom Classic",
    field: "photo editing",
    logo: lightroom,
    text: [
      "where my photos get finished before they go in the gallery.",
      "the gallery itself is Vitrine, which i wrote because i wanted my photos on a site i run myself.",
    ],
    note: "pictured: the supermoon behind the sky tower.",
    side: {
      kind: "picture",
      src: moon,
      width: 1400,
      height: 934,
      alt: "A huge orange moon behind Auckland’s Sky Tower at night",
      show: "50% 40%",
    },
  },
];

export type Photo = {
  large: string;
  small: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

/** The first one is the tall one. */
export const photos: Photo[] = [
  {
    large: "/photos/sky-tower-1-900.webp",
    small: "/photos/sky-tower-1-900.webp",
    width: 900,
    height: 1350,
    alt: "The Sky Tower’s observation decks seen close up from below, against a blue sky",
    caption: "the sky tower, auckland",
  },
  {
    large: moon,
    small: moon700,
    width: 1400,
    height: 934,
    alt: "A huge orange moon behind Auckland’s Sky Tower at night",
    caption: "the supermoon, auckland",
  },
  {
    large: "/photos/noirmoutier-2-1400.webp",
    small: "/photos/noirmoutier-2-700.webp",
    width: 1400,
    height: 933,
    alt: "A long wooden pier under a pink evening sky, with small boats moored beside it",
    caption: "the pier, noirmoutier",
  },
  {
    large: "/photos/noirmoutier-4-1400.webp",
    small: "/photos/noirmoutier-4-700.webp",
    width: 1400,
    height: 933,
    alt: "Three red dinghies floating on grey-green water",
    caption: "three red dinghies, noirmoutier",
  },
  {
    large: boats,
    small: boats700,
    width: 1400,
    height: 934,
    alt: "Small wooden sailing boats moored on blue water at dusk",
    caption: "more boats, noirmoutier",
  },
];

export const education = [
  {
    year: "2027",
    place: "auckland, new zealand",
    title: "NCEA level 3",
    sub: "final year of school",
    text: "calculus, physics, computer science, french and media studies. i’m aiming for electrical engineering after that.",
  },
  {
    year: "2023 to 2025",
    place: "vendée, france",
    title: "diplôme national du brevet",
    sub: "the french middle school diploma",
    text: "maths, sciences, history and french, all taught and examined in french.",
  },
];

export type Job = {
  title: string;
  where: string;
  href?: string;
  when: string;
  text: string;
  logo?: string;
  icon?: IconName;
};

export const jobs: Job[] = [
  {
    title: "founder and developer",
    where: "tachyon studios",
    href: links.tachyon,
    when: "since 2023",
    text: "it started as a “company” i made up for a school project. now it’s a small hobbyist studio with public web apps, which i design, write, host and fix when they break.",
    logo: tachyonLogo,
  },
  {
    title: "front of house",
    where: "a french bakery and café in auckland",
    when: "since late 2025, casual",
    text: "serving customers, taking orders and payments, and keeping things moving when it’s busy. you can order in english or french.",
    icon: "bakery_dining",
  },
  {
    title: "web developer, self-taught",
    where: "rossi.nz",
    when: "since 2019",
    text: "my grandfather got me into coding. it went from a website builder to writing html, css and javascript by hand, then python, then servers of my own.",
    icon: "home",
  },
];

export const softSkills: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "translate",
    title: "two languages",
    text: "english and french, at school and at work. i’ve sat exams in both.",
  },
  {
    icon: "groups",
    title: "good with people",
    text: "i serve customers at the bakery, and i’m often behind a camera or a mixing desk at someone’s event.",
  },
  {
    icon: "build",
    title: "fixing my own mess",
    text: "i host what i make, so when something breaks at 11pm i’m the support team.",
  },
  {
    icon: "sell",
    title: "keeping it small",
    text: "one app that runs on your own machine, with no telemetry and no electron, unless there’s a really good reason.",
  },
];
