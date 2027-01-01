/** What's on the brand page. The files are drawn by brand/build.mjs, the colours are the ones in globals.css. */

export type Drawing = {
  file: string;
  name: string;
  /** The box it's shown in. */
  on: string;
};

export const icons: Drawing[] = [
  { file: "icon", name: "Colour", on: "bg-card" },
  { file: "icon-ink", name: "Ink", on: "bg-[#F9FBFF]" },
  { file: "icon-white", name: "White", on: "bg-[#0054DB]" },
  { file: "icon-square", name: "Square", on: "bg-card" },
];

export const names: Drawing[] = [
  { file: "name-ink", name: "Ink", on: "bg-[#F9FBFF]" },
  { file: "name-white", name: "White", on: "bg-[#26214D]" },
];

export type Colour = { name: string; hex: string; use: string; dark?: boolean };

/** The first of each is the one there's most of. `dark` ones need white words on them. */
export const light: Colour[] = [
  { name: "Blue", hex: "#0054DB", use: "Buttons, links and stickers", dark: true },
  { name: "Light blue", hex: "#5D9BFF", use: "Where a sticker fades out" },
  { name: "Ink", hex: "#26214D", use: "Text", dark: true },
  { name: "Paper", hex: "#F9FBFF", use: "The page" },
  { name: "Sky", hex: "#91B3E9", use: "Behind it" },
];

export const dark: Colour[] = [
  { name: "Night paper", hex: "#19163A", use: "The page after dark", dark: true },
  { name: "Night", hex: "#0F0D1F", use: "Behind it", dark: true },
  { name: "Night sky", hex: "#24468C", use: "Above it", dark: true },
  { name: "Pale ink", hex: "#ECEAF9", use: "Text" },
  { name: "Pale blue", hex: "#8FB9FF", use: "Links" },
];
