// What a project has to look like before it goes on the site. src/projects.test.ts checks the
// same things on the projects in the repo. Every message says how to fix it, because an agent reads it.
import { isIP } from "node:net";
import { releases } from "../src/downloads.ts";
import type { Picture, Project } from "../src/projects.ts";
import { usual } from "../src/usual.ts";

/** Something is wrong with what was asked. Nothing was changed, and the message goes to whoever asked. */
export class Refused extends Error {}

export const statuses = ["live", "in progress", "finished"] as const;

/** Most letters or items that still look right on the page. */
export const limits = {
  slug: 40,
  name: 32,
  line: 64,
  kind: 24,
  made: 6,
  tool: 20,
  links: 4,
  label: 32,
  address: 300,
  story: 14,
  text: 400,
  heading: 60,
  alt: 160,
  caption: 120,
};

export const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const wordLink = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
const innerName = /(^|\.)(localhost|local|lan|internal|intranet|home|arpa|ts\.net)$/i;

const light = (colour: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(colour.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string) => {
  const [dark, bright] = [light(a), light(b)].sort((x, y) => x - y) as [number, number];
  return (bright + 0.05) / (dark + 0.05);
};

// White text sits on it, and it is the colour of links on the page.
const accentWorks = (colour: string) => contrast("#ffffff", colour) >= 4.5 && contrast(colour, "#f9fbff") >= 4.5;

/** The nearest darker colour that works. */
function darker(colour: string) {
  const parts = [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
  for (let left = 0.98; left > 0; left -= 0.02) {
    const mixed = `#${parts.map((part) => Math.round(part * left).toString(16).padStart(2, "0")).join("")}`;
    if (accentWorks(mixed)) return mixed;
  }
  return "#000000";
}

/** What visitors read, without the addresses of links in the text. */
const visible = (text: string) => text.replace(wordLink, "$1");

function words(where: string, text: string, most: number): string[] {
  const wrong: string[] = [];
  const length = visible(text).length;
  if (!text.trim()) return [`${where}: is empty, write something or leave it out`];
  if (text !== text.trim()) wrong.push(`${where}: starts or ends with a space, take it off`);
  if (length > most) wrong.push(`${where}: ${length} characters, and ${most} is the most that fits. Make it shorter`);
  if (/[\u0000-\u001f\u007f]/.test(text)) wrong.push(`${where}: has a line break or tab in it. Use one block for each paragraph`);
  if (/[—–]/.test(text)) wrong.push(`${where}: has an em or en dash. Use a comma, a full stop or brackets, and "2 to 3" for a range`);
  if (/<\/?[a-z]/i.test(text)) wrong.push(`${where}: has HTML in it. Use plain words, and [words](https://…) for a link in a story`);
  if (/\b\d{1,3}(\.\d{1,3}){3}\b/.test(text)) wrong.push(`${where}: has an IP address in it. The site is public, take it out`);
  if (/\b[\w-]+\.(ts\.net|lan|local|internal|home\.arpa)\b/i.test(text))
    wrong.push(`${where}: names a machine on a private network. The site is public, take it out`);
  return wrong;
}

function address(where: string, href: string): string[] {
  if (!URL.canParse(href)) return [`${where}: "${href}" isn't an address. Write it in full, like https://github.com/owner/name`];
  const url = new URL(href);
  if (url.protocol !== "https:") return [`${where}: ${href} has to start with https://`];
  if (url.username || url.password) return [`${where}: ${url.host} has a name or password in its address, take it out`];
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) || innerName.test(host) || !host.includes("."))
    return [`${where}: ${host} can't be opened from outside. Link to a public address, or leave the link out`];
  if (href.length > limits.address) return [`${where}: the address is longer than ${limits.address} characters, use a shorter one`];
  return [];
}

export const isRealSlug = (slug: string) => slugPattern.test(slug) && slug.length <= limits.slug;

export function pictureProblems(picture: Pick<Picture, "file" | "alt" | "caption" | "show">): string[] {
  const where = `picture "${picture.file}"`;
  const wrong = isRealSlug(picture.file)
    ? []
    : [`${where}: a picture's name can only have small letters, numbers and dashes, like "main-window"`];
  if (!picture.alt?.trim()) wrong.push(`${where}: needs alt, one sentence on what's in it for people who can't see it`);
  else wrong.push(...words(`${where}, alt`, picture.alt, limits.alt));
  if (picture.caption !== undefined) wrong.push(...words(`${where}, caption`, picture.caption, limits.caption));
  if (picture.show !== undefined && !/^(\d{1,2}|100)% (\d{1,2}|100)%$/.test(picture.show))
    wrong.push(`${where}, show: has to be two percentages, like "50% 0%" for the middle of the top`);
  return wrong;
}

export const picturesOf = ({ icon, banner, phone, story }: Project): Picture[] =>
  [icon, banner, phone, ...story.map((block) => ("picture" in block ? block.picture : undefined))].filter(
    (picture) => picture !== undefined,
  );

export const filesOf = (picture: Picture) => picture.widths.map((width) => `${picture.file}-${width}.webp`);

/** Every address a project's page links to. */
export const linksOf = ({ links, story }: Project) => [
  ...new Set([
    ...links.map(({ href }) => href),
    ...story.flatMap((block) => ("text" in block ? [...block.text.matchAll(wordLink)].map(([, , href]) => href!) : [])),
  ]),
];

/** Everything on a project's page that French has other words for, and how long each may be in English. */
export function textsOf({ line, kind, links, banner, story }: Project): Map<string, number> {
  const all: [string | undefined, number][] = [
    [line, limits.line],
    [kind, limits.kind],
    ...links.map(({ label }): [string, number] => [label, limits.label]),
    [banner?.alt, limits.alt],
    ...story.flatMap((block): [string | undefined, number][] =>
      "text" in block
        ? [[block.text, limits.text]]
        : "heading" in block
          ? [[block.heading, limits.heading]]
          : [
              [block.picture.alt, limits.alt],
              [block.picture.caption, limits.caption],
            ],
    ),
  ];
  return new Map(all.filter((one): one is [string, number] => !!one[0]));
}

/** What a French visitor still gets in English. */
export const withoutFrench = (project: Project) => [...textsOf(project).keys()].filter((text) => !project.fr?.[text] && !usual(text));

const short = (text: string) => (text.length > 40 ? `${text.slice(0, 40)}…` : text);

const thisMonth = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Pacific/Auckland" });

/** Everything that's wrong with a project, in words. Empty when it can go on the site. */
export function problems(project: Project): string[] {
  const { slug, name, line, date, status, kind, made, links, story, accent = "" } = project;
  const wrong: string[] = [];

  if (!isRealSlug(slug))
    wrong.push(`slug: small letters, numbers and dashes only, ${limits.slug} characters at most, like "battery-tray"`);
  wrong.push(...words("name", name, limits.name), ...words("line", line, limits.line), ...words("kind", kind, limits.kind));

  if (!/^20\d\d(-(0[1-9]|1[0-2]))?$/.test(date)) wrong.push(`date: "${date}" has to be YYYY-MM, like 2026-12, or just the year`);
  else if (date > thisMonth.format().slice(0, date.length)) wrong.push(`date: ${date} is in the future. It's when the project was started`);
  if (!statuses.includes(status)) wrong.push(`status: has to be one of ${statuses.join(", ")}`);

  if (!made.length || made.length > limits.made) wrong.push(`made: needs 1 to ${limits.made} tools, the main ones, like ["Rust", "egui"]`);
  made.forEach((tool, i) => wrong.push(...words(`made, item ${i + 1}`, tool, limits.tool)));
  if (new Set(made).size < made.length) wrong.push("made: has the same tool twice");

  if (links.length > limits.links)
    wrong.push(`links: ${limits.links} is the most that fits. The first one is the big button, so put the thing itself there and its code after it`);
  links.forEach(({ label, href }, i) => {
    wrong.push(...words(`links, item ${i + 1}, label`, label, limits.label), ...address(`links, item ${i + 1}`, href));
  });
  if (new Set(links.map(({ href }) => href)).size < links.length) wrong.push("links: has the same address twice");
  if (project.notYet && links.some(({ href }) => releases.test(href))) wrong.push("not_yet: there is a download in links, so take one of the two out");

  if (story.length > limits.story) wrong.push(`story: ${story.length} blocks, and ${limits.story} is the most`);
  if (!story.some((block) => "text" in block)) wrong.push("story: needs at least one paragraph, two short ones are good");
  story.forEach((block, i) => {
    const where = `story, block ${i + 1}`;
    if ("heading" in block) wrong.push(...words(where, block.heading, limits.heading));
    if (!("text" in block)) return;
    wrong.push(...words(where, block.text, limits.text));
    if (/[[\]]/.test(block.text.replace(wordLink, "")))
      wrong.push(`${where}: square brackets only work as a link, [words](https://…), with an https address and no spaces in it`);
    for (const [, , href] of block.text.matchAll(wordLink)) wrong.push(...address(where, href!));
  });
  const shown = story.flatMap((block) => ("picture" in block ? [block.picture.file] : []));
  if (new Set(shown).size < shown.length) wrong.push("story: has the same picture twice, leave one of them out");
  if (project.phone && !project.banner) wrong.push("phone: is only for phones, so the project needs a banner as well");
  for (const picture of picturesOf(project)) wrong.push(...pictureProblems(picture));

  const texts = textsOf(project);
  for (const [text, french] of Object.entries(project.fr ?? {})) {
    const where = `fr, "${short(text)}"`;
    if (!texts.has(text)) {
      wrong.push(`${where}: that isn't a text of this project. The left side has to be the English exactly as get_project gives it`);
      continue;
    }
    // French takes more room, and the pages have some left.
    wrong.push(...words(where, french, Math.ceil(texts.get(text)! * 1.35)));
    if (/[[\]]/.test(french.replace(wordLink, ""))) wrong.push(`${where}: square brackets only work as a link, [words](https://…)`);
    const places = (one: string) => [...one.matchAll(wordLink)].map(([, , href]) => href).sort().join(" ");
    if (places(french) !== places(text)) wrong.push(`${where}: has to have the same links as the English`);
  }

  const hex = /^#[0-9a-f]{6}$/;
  if (!hex.test(accent)) wrong.push(`accent: "${accent}" has to be a colour like #0c7460`);
  else if (!accentWorks(accent))
    wrong.push(
      `accent: white text on ${accent} has a contrast of ${contrast("#ffffff", accent).toFixed(1)} to 1 and needs 4.5. ` +
        `Use a darker one, ${darker(accent)} works`,
    );

  return [...new Set(wrong)];
}
