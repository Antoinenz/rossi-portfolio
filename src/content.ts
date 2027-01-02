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
import type { Language } from "./language";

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

type Words = Record<Language, string>;
type Card = { slug: string; name: string; type: Words; title: Words; info: Words; icon: string; banner: string };

/** The three on the home page. */
export const cards: Card[] = [
  {
    slug: "kestrel",
    name: "Kestrel",
    type: { en: "Mac app", fr: "App Mac" },
    title: { en: "A light, compact web browser for the Mac", fr: "Un navigateur léger et compact pour Mac" },
    info: { en: "Rust, Swift and WebKit", fr: "Rust, Swift et WebKit" },
    icon: kestrelIcon,
    banner: kestrelPicture,
  },
  {
    slug: "catalogr",
    name: "Catalogr",
    type: { en: "Desktop", fr: "Bureau" },
    title: { en: "A library of all your drives and SD cards", fr: "L’inventaire de tes disques et cartes SD" },
    info: { en: "Rust and GPUI", fr: "Rust et GPUI" },
    icon: catalogrIcon,
    banner: catalogrPicture,
  },
  {
    slug: "vitrine",
    name: "Vitrine",
    type: { en: "Self-hosted", fr: "Chez soi" },
    title: { en: "A photo gallery you run yourself, like I do", fr: "Une galerie photo à héberger soi-même" },
    info: { en: "SvelteKit", fr: "SvelteKit" },
    icon: vitrineIcon,
    banner: vitrinePicture,
  },
];

export type Photo = { large: string; small: string; alt: Words };

export const photos: [tall: Photo, moon: Photo, pier: Photo, dinghies: Photo, boats: Photo] = [
  {
    large: skyTower,
    small: skyTower,
    alt: {
      en: "The Sky Tower’s observation decks seen close up from below, against a blue sky",
      fr: "Les étages panoramiques de la Sky Tower vus de près, d’en bas, sur un ciel bleu",
    },
  },
  {
    large: moon,
    small: moon700,
    alt: {
      en: "A huge orange moon behind Auckland’s Sky Tower at night",
      fr: "Une énorme lune orange derrière la Sky Tower d’Auckland, la nuit",
    },
  },
  {
    large: noirmoutier2,
    small: noirmoutier2Small,
    alt: {
      en: "A long wooden pier on Noirmoutier under a pink evening sky, with small boats moored beside it",
      fr: "Une longue estacade en bois à Noirmoutier sous un ciel rose, le soir, avec de petits bateaux amarrés à côté",
    },
  },
  {
    large: noirmoutier4,
    small: noirmoutier4Small,
    alt: {
      en: "Three red dinghies floating on grey-green water in Noirmoutier",
      fr: "Trois annexes rouges sur une eau gris-vert à Noirmoutier",
    },
  },
  {
    large: boats,
    small: boats700,
    alt: {
      en: "Small wooden sailing boats moored on blue water at dusk in Noirmoutier",
      fr: "De petits voiliers en bois au mouillage sur une eau bleue, à la tombée du jour à Noirmoutier",
    },
  },
];
