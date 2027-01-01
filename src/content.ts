import boats700 from "../assets/pictures/boats-700.webp";
import boats from "../assets/pictures/boats.webp";
import catalogrPicture from "../assets/pictures/catalogr.webp";
import kestrelPicture from "../assets/pictures/kestrel.webp";
import moon700 from "../assets/pictures/moon-700.webp";
import moon from "../assets/pictures/moon.webp";
import picobotPicture from "../assets/pictures/picobot.webp";
import vitrinePicture from "../assets/pictures/vitrine-card.webp";
import autotypeLogo from "../assets/brand/autotype.svg";
import autotypeGrey from "../assets/brand/autotype-grey.svg";
import catalogrIcon from "../assets/brand/catalogr.webp";
import kestrelIcon from "../assets/brand/kestrel.webp";
import picobotLogo from "../assets/brand/picobot.svg";
import picobotGrey from "../assets/brand/picobot-grey.svg";
import podesentarLogo from "../assets/brand/podesentar.svg";
import podesentarGrey from "../assets/brand/podesentar-grey.svg";
import tachyonLogo from "../assets/brand/tachyon.webp";
import tachyonGrey from "../assets/brand/tachyon-grey.webp";
import lightroom from "../assets/skills/lightroomclassic.svg";
import rust from "../assets/skills/rust.svg";
import swift from "../assets/skills/swift.svg";
import typescript from "../assets/skills/typescript.svg";
import type { IconName } from "./parts/Icon";

const email = "hello@rossi.nz";

export const links = {
  email: `mailto:${email}`,
  cv: "/cv.pdf",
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
  { name: "Tachyon Studios", logo: tachyonLogo, grey: tachyonGrey, href: links.tachyon },
  { name: "Podesentar", logo: podesentarLogo, grey: podesentarGrey, href: links.podesentar },
  { name: "Picobot", logo: picobotLogo, grey: picobotGrey, href: links.picobot },
  { name: "Autotype", logo: autotypeLogo, grey: autotypeGrey, href: links.autotype },
];

export type Project = {
  name: string;
  kind: string;
  title: string;
  made: string;
  href: string;
  icon?: string;
  picture: string;
  width: number;
  height: number;
  /** Which part of the screenshot is left when a phone crops it to a narrow strip. */
  show: string;
};

export const projects: Project[] = [
  {
    name: "Kestrel",
    kind: "Mac app",
    title: "A light, compact web browser for the Mac",
    made: "Rust, Swift and WebKit",
    href: `${links.github}/kestrel`,
    icon: kestrelIcon,
    picture: kestrelPicture,
    width: 1200,
    height: 750,
    show: "79% 0%",
  },
  {
    name: "Catalogr",
    kind: "Desktop",
    title: "A library of all your drives and SD cards",
    made: "Rust and GPUI",
    href: `${links.github}/Catalogr`,
    icon: catalogrIcon,
    picture: catalogrPicture,
    width: 1200,
    height: 778,
    show: "27% 0%",
  },
  {
    name: "Vitrine",
    kind: "Self-hosted",
    title: "A photo gallery you run yourself, like I do",
    made: "SvelteKit",
    href: `${links.github}/Vitrine`,
    picture: vitrinePicture,
    width: 840,
    height: 510,
    show: "52% 0%",
  },
];

type SkillPicture = { kind: "picture"; src: string; width: number; height: number; alt: string; show: string };
type SkillList = { kind: "sites"; sites: { name: string; href: string }[] };

export type Skill = {
  id: string;
  /** Short enough for one line on its card. */
  name: string;
  title?: string;
  field: string;
  logo?: string;
  icon?: IconName;
  text: string[];
  link?: { label: string; href: string };
  side: SkillPicture | SkillList;
};

export const skills: Skill[] = [
  {
    id: "rust",
    name: "Rust",
    field: "Desktop apps",
    logo: rust,
    text: [
      "What most of my apps are written in. It starts fast, doesn’t need much memory, and you end up with one file to run.",
      "Catalogr, Chit, Fidget and my three tagging apps are all Rust. So is OpenAir, an AirPlay 2 sender I wrote from scratch, protocol and all.",
    ],
    link: { label: "Catalogr on GitHub", href: `${links.github}/Catalogr` },
    side: {
      kind: "picture",
      src: catalogrPicture,
      width: 1200,
      height: 778,
      alt: "Catalogr showing a case of SD cards, slot by slot",
      show: "27% 20%",
    },
  },
  {
    id: "typescript",
    name: "TypeScript",
    title: "TypeScript and React",
    field: "Web apps",
    logo: typescript,
    text: [
      "For anything that lives in a browser. Picobot’s site is React, and so is the page you’re reading.",
      "Behind it there’s usually a small server of my own, in Rust or in Node.",
    ],
    link: { label: "Open picobot.app", href: links.picobot },
    side: {
      kind: "picture",
      src: picobotPicture,
      width: 800,
      height: 740,
      alt: "The Picobot website, with three phones showing the chat app",
      show: "50% 0%",
    },
  },
  {
    id: "swift",
    name: "Swift",
    field: "Mac and iPhone",
    logo: swift,
    text: [
      "For when a Mac app should feel like a Mac app. Kestrel’s windows, tabs and menus are Swift and AppKit, with a Rust core underneath.",
      "It’s made to be light and give you full control.",
    ],
    link: { label: "Kestrel on GitHub", href: `${links.github}/kestrel` },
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
    name: "Homelab",
    field: "My servers",
    icon: "dns",
    text: [
      "Two Proxmox machines and a Raspberry Pi, overkill on purpose. Every app gets a container of its own.",
      "When the main machine goes down, a spare laptop takes over most of these sites.",
      "All of these run on it. Go and poke one.",
    ],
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
    name: "Lightroom",
    title: "Lightroom Classic",
    field: "Photo editing",
    logo: lightroom,
    text: [
      "Where my photos get finished before they go in the gallery.",
      "The gallery itself is Vitrine, which I wrote because I wanted my photos on a site I run myself.",
    ],
    link: { label: "Open my gallery", href: links.gallery },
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
    caption: "The Sky Tower, Auckland",
  },
  {
    large: moon,
    small: moon700,
    width: 1400,
    height: 934,
    alt: "A huge orange moon behind Auckland’s Sky Tower at night",
    caption: "The supermoon, Auckland",
  },
  {
    large: "/photos/noirmoutier-2-1400.webp",
    small: "/photos/noirmoutier-2-700.webp",
    width: 1400,
    height: 933,
    alt: "A long wooden pier under a pink evening sky, with small boats moored beside it",
    caption: "The pier, Noirmoutier",
  },
  {
    large: "/photos/noirmoutier-4-1400.webp",
    small: "/photos/noirmoutier-4-700.webp",
    width: 1400,
    height: 933,
    alt: "Three red dinghies floating on grey-green water",
    caption: "Three red dinghies, Noirmoutier",
  },
  {
    large: boats,
    small: boats700,
    width: 1400,
    height: 934,
    alt: "Small wooden sailing boats moored on blue water at dusk",
    caption: "More boats, Noirmoutier",
  },
];

export const education = [
  {
    year: "2027",
    place: "Auckland, New Zealand",
    title: "NCEA level 3",
    sub: "Final year of school",
    text: "Calculus, physics, computer science, French and media studies. I’m aiming for electrical engineering after that.",
  },
  {
    year: "2023 to 2025",
    place: "Vendée, France",
    title: "Diplôme national du brevet",
    sub: "The French middle school diploma",
    text: "Maths, sciences, history and French, all taught and examined in French.",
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
    title: "Founder and developer",
    where: "Tachyon Studios",
    href: links.tachyon,
    when: "Since 2023",
    text: "It started as a “company” I made up for a school project. Now it’s a small hobbyist studio with public web apps, which I design, write, host and fix when they break.",
    logo: tachyonLogo,
  },
  {
    title: "Front of house",
    where: "A French bakery and café in Auckland",
    when: "Since late 2025, casual",
    text: "Serving customers, taking orders and payments, and keeping things moving when it’s busy. You can order in English or French.",
    icon: "bakery_dining",
  },
  {
    title: "Web developer, self-taught",
    where: "rossi.nz",
    when: "Since 2019",
    text: "It started in a website builder. Then came HTML, CSS and JavaScript by hand, then Python, then servers of my own.",
    icon: "home",
  },
];

export const softSkills: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "translate",
    title: "Two languages",
    text: "English and French, at school and at work. I’ve sat exams in both.",
  },
  {
    icon: "groups",
    title: "Good with people",
    text: "I serve customers at the bakery, and I’m often behind a camera or a mixing desk at someone’s event.",
  },
  {
    icon: "build",
    title: "Fixing my own mess",
    text: "I host what I make, so when something breaks at 11pm I’m the support team.",
  },
  {
    icon: "sell",
    title: "Keeping it small",
    text: "One app that runs on your own machine, with no telemetry and no Electron, unless there’s a really good reason.",
  },
];
