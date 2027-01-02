import home2020 from "../assets/archive/2020.webp";
import home2023 from "../assets/archive/2023.webp";
import home2025 from "../assets/archive/2025.webp";
import home2026 from "../assets/archive/2026.webp";
import changeLog from "../assets/archive/change-log.webp";
import clock from "../assets/archive/clock.webp";
import encryptit from "../assets/archive/encryptit.webp";
import imageStyler from "../assets/archive/image-styler.webp";
import invite from "../assets/archive/invite.webp";
import mindReader from "../assets/archive/mind-reader.webp";
import pageNotFound from "../assets/archive/page-not-found.webp";
import surf from "../assets/archive/surf.webp";
import surface from "../assets/archive/surface.webp";
import timeAlive from "../assets/archive/time-alive.webp";
import videoCompressor from "../assets/archive/video-compressor.webp";

/** The sites themselves are in archive/ at the top of the repo. Two are there but not in here: see its README. */
export type Old = { path: string; name: string; text: string; /** The text in French. */ fr: string; picture: string; date?: string; /** For shared links. */ title?: string };

export const homepages: Old[] = [
  {
    path: "/archive/homepage/2026/",
    name: "2026",
    title: "antoinerossi.nz in 2026",
    text: "The portfolio I had at antoinerossi.nz, with a timeline of everything I’d made.",
    fr: "Mon portfolio à l’époque d’antoinerossi.nz, avec une frise de tout ce que j’avais fait.",
    picture: home2026,
  },
  {
    path: "/archive/homepage/2025/",
    name: "2025",
    title: "rossi.nz in 2025",
    text: "A playground for my small web projects. Click the quote to get another one.",
    fr: "Un terrain de jeu pour mes petits projets web. Clique sur la citation pour en avoir une autre.",
    picture: home2025,
  },
  {
    path: "/archive/homepage/2023/",
    name: "2023",
    title: "rossi.nz in 2023",
    text: "Same site, but tachyon studios exists by now and sells video games for $2.49.",
    fr: "Le même site, sauf que tachyon studios existe déjà et vend des jeux vidéo à 2,49 $.",
    picture: home2023,
  },
  {
    path: "/archive/homepage/2020/",
    name: "2020",
    title: "rossi.nz in 2020",
    text: "The oldest one I still have. Bugatti is the bunny, and ringtones were $5, cash.",
    fr: "Le plus vieux que j’ai gardé. Bugatti, c’est le lapin, et les sonneries étaient à 5 $, en liquide.",
    picture: home2020,
  },
];

export const small: Old[] = [
  {
    path: "/archive/video-compressor/",
    name: "Video Compressor",
    text: "Gets a video under 10 MB, so you can send it on Discord.",
    fr: "Fait passer une vidéo sous les 10 Mo, pour pouvoir l’envoyer sur Discord.",
    picture: videoCompressor,
    date: "2025-06",
  },
  {
    path: "/archive/encryptit/",
    name: "encryptit",
    text: "Locks files with a password, and opens them again. They never leave your computer.",
    fr: "Verrouille des fichiers avec un mot de passe, et les rouvre. Ils ne quittent jamais ton ordinateur.",
    picture: encryptit,
    date: "2025-05",
  },
  {
    path: "/archive/mind-reader/",
    name: "Mind Reader",
    text: "A Windows app that tells you which number you’re thinking of. It’s never been wrong.",
    fr: "Une appli Windows qui te dit à quel nombre tu penses. Elle ne s’est jamais trompée.",
    picture: mindReader,
    date: "2025-05",
  },
  {
    path: "/archive/page-not-found/",
    name: "Page not found",
    text: "An overcomplicated way to say that a page doesn’t exist.",
    fr: "Une façon bien trop compliquée de dire qu’une page n’existe pas.",
    picture: pageNotFound,
    date: "2025-03",
  },
  {
    path: "/archive/invite/",
    name: "Invite",
    text: "Invitations, inspired by Apple Invites. I never finished it, and it’s in French.",
    fr: "Des invitations, inspirées d’Apple Invites. Je ne l’ai jamais fini, et il est en français.",
    picture: invite,
    date: "2025-02",
  },
  {
    path: "/archive/image-styler/",
    name: "Image Styler",
    text: "Blurs a picture or rounds its corners. My first page with CSS animations.",
    fr: "Floute une image ou arrondit ses coins. Ma première page avec des animations CSS.",
    picture: imageStyler,
    date: "2024-12",
  },
  {
    path: "/archive/time-alive/",
    name: "Time Alive",
    text: "Give it a date of birth and it tells you how long it’s been, in days, hours or seconds.",
    fr: "Donne une date de naissance et il te dit combien de temps a passé, en jours, en heures ou en secondes.",
    picture: timeAlive,
    date: "2024-12",
  },
  {
    path: "/archive/clock/",
    name: "Clock",
    text: "One of my first JavaScript pages. You can change the font and colours, and some of it doesn’t work.",
    fr: "Une de mes premières pages en JavaScript. On peut changer la police et les couleurs, et une partie ne marche pas.",
    picture: clock,
    date: "2024-07",
  },
  {
    path: "/archive/surf/",
    name: "Surf",
    text: "The wind forecast for Les Sables d’Olonne, and a camera on the beach. There used to be three.",
    fr: "La météo du vent aux Sables d’Olonne, et une caméra sur la plage. Il y en avait trois avant.",
    picture: surf,
    date: "2024-06",
  },
  {
    path: "/archive/change-log/",
    name: "Changelog",
    text: "What I’d changed on the homepage, and what I was planning to.",
    fr: "Ce que j’avais changé sur la page d’accueil, et ce que je comptais changer.",
    picture: changeLog,
    date: "2023-11",
  },
  {
    path: "/archive/surface/",
    name: "Microsoft Surface",
    text: "A shop page for laptops I don’t sell. The videos and the sales talk are Microsoft’s.",
    fr: "Une page de vente pour des ordinateurs que je ne vends pas. Les vidéos et le baratin sont de Microsoft.",
    picture: surface,
    date: "2023-06",
  },
];
