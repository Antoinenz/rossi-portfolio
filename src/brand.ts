import type { Language } from "./language";

/** What's on the brand page. The files are drawn by brand/build.mjs, the colours are the ones in globals.css. */

type Words = Record<Language, string>;

export type Drawing = {
  file: string;
  name: Words;
  /** The box it's shown in. */
  on: string;
};

export const icons: Drawing[] = [
  { file: "icon", name: { en: "Colour", fr: "Couleur" }, on: "bg-card" },
  { file: "icon-ink", name: { en: "Ink", fr: "Encre" }, on: "bg-[#F9FBFF]" },
  { file: "icon-white", name: { en: "White", fr: "Blanc" }, on: "bg-[#0054DB]" },
  { file: "icon-square", name: { en: "Square", fr: "Carré" }, on: "bg-card" },
];

export const names: Drawing[] = [
  { file: "name-ink", name: { en: "Ink", fr: "Encre" }, on: "bg-[#F9FBFF]" },
  { file: "name-white", name: { en: "White", fr: "Blanc" }, on: "bg-[#26214D]" },
];

export type Colour = { name: Words; hex: string; use: Words; dark?: boolean };

/** The first of each is the one there's most of. `dark` ones need white words on them. */
export const light: Colour[] = [
  { name: { en: "Blue", fr: "Bleu" }, hex: "#0054DB", use: { en: "Buttons, links and stickers", fr: "Boutons, liens et autocollants" }, dark: true },
  { name: { en: "Light blue", fr: "Bleu clair" }, hex: "#5D9BFF", use: { en: "Where a sticker fades out", fr: "Là où un autocollant s’estompe" } },
  { name: { en: "Ink", fr: "Encre" }, hex: "#26214D", use: { en: "Text", fr: "Texte" }, dark: true },
  { name: { en: "Paper", fr: "Papier" }, hex: "#F9FBFF", use: { en: "The page", fr: "La page" } },
  { name: { en: "Sky", fr: "Ciel" }, hex: "#91B3E9", use: { en: "Behind it", fr: "Derrière" } },
];

export const dark: Colour[] = [
  { name: { en: "Night paper", fr: "Papier de nuit" }, hex: "#19163A", use: { en: "The page after dark", fr: "La page, la nuit" }, dark: true },
  { name: { en: "Night", fr: "Nuit" }, hex: "#0F0D1F", use: { en: "Behind it", fr: "Derrière" }, dark: true },
  { name: { en: "Night sky", fr: "Ciel de nuit" }, hex: "#24468C", use: { en: "Above it", fr: "Au-dessus" }, dark: true },
  { name: { en: "Pale ink", fr: "Encre pâle" }, hex: "#ECEAF9", use: { en: "Text", fr: "Texte" } },
  { name: { en: "Pale blue", fr: "Bleu pâle" }, hex: "#8FB9FF", use: { en: "Links", fr: "Liens" } },
];
