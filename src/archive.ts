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
export type Old = { path: string; name: string; text: string; picture: string; date?: string; /** For shared links. */ title?: string };

export const homepages: Old[] = [
  {
    path: "/archive/homepage/2026/",
    name: "2026",
    title: "antoinerossi.nz in 2026",
    text: "The portfolio I had at antoinerossi.nz, with a timeline of everything I’d made.",
    picture: home2026,
  },
  {
    path: "/archive/homepage/2025/",
    name: "2025",
    title: "rossi.nz in 2025",
    text: "A playground for my small web projects. Click the quote to get another one.",
    picture: home2025,
  },
  {
    path: "/archive/homepage/2023/",
    name: "2023",
    title: "rossi.nz in 2023",
    text: "Same site, but tachyon studios exists by now and sells video games for $2.49.",
    picture: home2023,
  },
  {
    path: "/archive/homepage/2020/",
    name: "2020",
    title: "rossi.nz in 2020",
    text: "The oldest one I still have. Bugatti is the bunny, and ringtones were $5, cash.",
    picture: home2020,
  },
];

export const small: Old[] = [
  {
    path: "/archive/video-compressor/",
    name: "Video Compressor",
    text: "Gets a video under 10 MB, so you can send it on Discord.",
    picture: videoCompressor,
    date: "June 2025",
  },
  {
    path: "/archive/encryptit/",
    name: "encryptit",
    text: "Locks files with a password, and opens them again. They never leave your computer.",
    picture: encryptit,
    date: "May 2025",
  },
  {
    path: "/archive/mind-reader/",
    name: "Mind Reader",
    text: "Type a number and it tells you which number you’re thinking of. It’s never been wrong.",
    picture: mindReader,
    date: "May 2025",
  },
  {
    path: "/archive/page-not-found/",
    name: "Page not found",
    text: "An overcomplicated way to say that a page doesn’t exist.",
    picture: pageNotFound,
    date: "March 2025",
  },
  {
    path: "/archive/invite/",
    name: "Invite",
    text: "Invitations, inspired by Apple Invites. I never finished it, and it’s in French.",
    picture: invite,
    date: "February 2025",
  },
  {
    path: "/archive/image-styler/",
    name: "Image Styler",
    text: "Blurs a picture or rounds its corners. My first page with CSS animations.",
    picture: imageStyler,
    date: "December 2024",
  },
  {
    path: "/archive/time-alive/",
    name: "Time Alive",
    text: "Give it a date of birth and it tells you how long it’s been, in days, hours or seconds.",
    picture: timeAlive,
    date: "December 2024",
  },
  {
    path: "/archive/clock/",
    name: "Clock",
    text: "One of my first JavaScript pages. You can change the font and colours, and some of it doesn’t work.",
    picture: clock,
    date: "July 2024",
  },
  {
    path: "/archive/surf/",
    name: "Surf",
    text: "The wind forecast for Les Sables d’Olonne, and a camera on the beach. There used to be three.",
    picture: surf,
    date: "June 2024",
  },
  {
    path: "/archive/change-log/",
    name: "Changelog",
    text: "What I’d changed on the homepage, and what I was planning to.",
    picture: changeLog,
    date: "November 2023",
  },
  {
    path: "/archive/surface/",
    name: "Microsoft Surface",
    text: "A shop page for laptops I don’t sell. The videos and the sales talk are Microsoft’s.",
    picture: surface,
    date: "June 2023",
  },
];
