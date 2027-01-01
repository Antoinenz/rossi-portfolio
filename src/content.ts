import autotypeLogo from "../assets/brand/autotype.svg";
import catalogrIcon from "../assets/brand/catalogr.webp";
import kestrelIcon from "../assets/brand/kestrel.webp";
import picobotLogo from "../assets/brand/picobot.webp";
import podesentarLogo from "../assets/brand/podesentar.webp";
import tachyonLogo from "../assets/brand/tachyon.webp";
import vitrineIcon from "../assets/brand/vitrine.svg";
import boats700 from "../assets/pictures/boats-700.webp";
import boats from "../assets/pictures/boats.webp";
import catalogrPicture from "../assets/pictures/catalogr.webp";
import kestrelPicture from "../assets/pictures/kestrel.webp";
import moon700 from "../assets/pictures/moon-700.webp";
import moon from "../assets/pictures/moon.webp";
import noirmoutier2 from "../assets/pictures/noirmoutier-2-1400.webp";
import noirmoutier2Small from "../assets/pictures/noirmoutier-2-700.webp";
import noirmoutier4 from "../assets/pictures/noirmoutier-4-1400.webp";
import noirmoutier4Small from "../assets/pictures/noirmoutier-4-700.webp";
import skyTower from "../assets/pictures/sky-tower-1-900.webp";
import vitrinePicture from "../assets/pictures/vitrine.webp";

export const address = "hello@rossi.nz";

export const links = {
  email: `mailto:${address}`,
  cv: "/cv.pdf",
  github: "https://github.com/Antoinenz",
  linkedin: "https://linkedin.com/in/antoinenzfr",
  gallery: "https://portfolio.rossi.nz",
  tachyon: "https://tachyon-studios.com",
  podesentar: "https://podesentar.com",
  autotype: "https://autotype.tachyon-studios.com",
  picobot: "https://picobot.app",
} as const;

export const runs = [
  { name: "Tachyon Studios", logo: tachyonLogo, href: links.tachyon },
  { name: "Podesentar", logo: podesentarLogo, href: links.podesentar },
  { name: "Picobot", logo: picobotLogo, href: links.picobot },
  { name: "Autotype", logo: autotypeLogo, href: links.autotype },
];

/** The three on the home page. */
export const cards = [
  {
    href: "/projects/kestrel",
    name: "Kestrel",
    type: "Mac app",
    title: "A light, compact web browser for the Mac",
    info: "Rust, Swift and WebKit",
    icon: kestrelIcon,
    banner: kestrelPicture,
  },
  {
    href: "/projects/catalogr",
    name: "Catalogr",
    type: "Desktop",
    title: "A library of all your drives and SD cards",
    info: "Rust and GPUI",
    icon: catalogrIcon,
    banner: catalogrPicture,
  },
  {
    href: "/projects/vitrine",
    name: "Vitrine",
    type: "Self-hosted",
    title: "A photo gallery you run yourself, like I do",
    info: "SvelteKit",
    icon: vitrineIcon,
    banner: vitrinePicture,
  },
];

export type Photo = { large: string; small: string; alt: string };

export const photos: [tall: Photo, moon: Photo, pier: Photo, dinghies: Photo, boats: Photo] = [
  {
    large: skyTower,
    small: skyTower,
    alt: "The Sky Tower’s observation decks seen close up from below, against a blue sky",
  },
  {
    large: moon,
    small: moon700,
    alt: "A huge orange moon behind Auckland’s Sky Tower at night",
  },
  {
    large: noirmoutier2,
    small: noirmoutier2Small,
    alt: "A long wooden pier on Noirmoutier under a pink evening sky, with small boats moored beside it",
  },
  {
    large: noirmoutier4,
    small: noirmoutier4Small,
    alt: "Three red dinghies floating on grey-green water in Noirmoutier",
  },
  {
    large: boats,
    small: boats700,
    alt: "Small wooden sailing boats moored on blue water at dusk in Noirmoutier",
  },
];
