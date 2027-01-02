import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { Project } from "../src/projects.ts";
import { limits, picturesOf, Refused, statuses } from "./check.ts";
import type { Done, Edits } from "./edits.ts";
import { elsewhere, type HostedSites, most } from "./hosted.ts";
import { mostBytes } from "./pictures.ts";
import type { Store } from "./store.ts";
import { total, type Visits } from "./visits.ts";

const about =
  "The projects on rossi.nz, the personal site of Antoine Rossi. Each project is in the list at /projects, newest first, " +
  "and a page of its own at /projects/<slug>: an icon, a banner, a few links and a short story with pictures. " +
  "Use this when something of his goes live or gets its first release, or when its page no longer says what's true. " +
  "There is no draft: a change is on the public site as soon as you get the answer. So read the project's repo first, " +
  "and ask Antoine if you aren't sure that he wants it on there. " +
  "For a new project: list_projects to see if it's there already, get_project on one that looks like it to see how they are written, " +
  "add_project, then add_picture for the icon, the banner and one or two screenshots. " +
  "The site is also in French, at /fr: send the French of what you write along in fr. " +
  "Every change has a number, and undo takes it back. " +
  "A project that needs a website of its own, without a server behind it, can have one here at /<name>/ instead of on a subdomain: list_sites says how.";

const writing =
  "HOW TO WRITE: as Antoine, in the first person (\"I made it because…\"), for somebody who has never heard of the project. " +
  "Plain, short sentences in normal sentence case. Say what it does for a person first, how it's made after that, if at all. " +
  "Two short paragraphs are enough for a small project. Only write what is true in the repo today: no numbers, features or plans that aren't in there. " +
  "No marketing words (powerful, seamless, blazing fast, beautiful). No em or en dashes. Use ’ as the apostrophe. " +
  "Everything is public, so leave out names of other people, addresses, IP addresses, internal host names, and private repos, also as a link.";

const slug = z.string().describe("The project's id, which is the last part of its page's address, like battery-tray. list_projects has them all.");
const newSlug = z
  .string()
  .describe(`The last part of the page's address: small letters, numbers and dashes, like battery-tray. At most ${limits.slug} characters. It can't be changed later.`);

const pictureRef = z
  .strictObject({
    file: z.string().describe("Name of a picture the project already has, without its size or .webp."),
    alt: z.string().optional().describe("What's in it, for people who can't see it."),
    caption: z.string().optional().describe('Small text under it, only in the story. "" takes it off.'),
    show: z.string().optional().describe('Which part is left where it gets cropped, like "50% 0%" for the middle of the top, which is normal. "" takes it off.'),
    widths: z.array(z.number()).optional().describe("Ignored, the server knows."),
    width: z.number().optional().describe("Ignored, the server knows."),
    height: z.number().optional().describe("Ignored, the server knows."),
  })
  .describe("A picture the project already has. What you leave out stays as it is. New pictures come in with add_picture.");

const block = z.union(
  [
    z.strictObject({ text: z.string() }).describe(`A paragraph, at most ${limits.text} characters. [words](https://…) makes a link, other markup doesn't work.`),
    z.strictObject({ heading: z.string() }).describe("A heading. Only for long stories, most have none."),
    z.strictObject({ picture: pictureRef }),
  ],
  { error: 'each block has to be {"text": "…"}, {"heading": "…"} or {"picture": {"file": "…"}}' },
);

const fields = {
  name: z.string().describe(`What it's called, spelled like in its own app or README. At most ${limits.name} characters.`),
  line: z
    .string()
    .describe(`What it is in one line, without a full stop, like "Keeps your computer awake". Also what search engines show. At most ${limits.line} characters.`),
  date: z.string().describe("When it was started, from the first commit: YYYY-MM, or YYYY if the month isn't known. It decides the place in the list."),
  status: z
    .enum(statuses, { error: `has to be one of ${statuses.join(", ")}` })
    .describe("live: it works and is in use, also when only Antoine uses it. in progress: it isn't done, and the page says so. finished: it's done and not worked on any more."),
  kind: z.string().describe(`What sort of thing, like "Desktop app", "Mac app", "Website", "Web app" or "Chrome extension". At most ${limits.kind} characters.`),
  made: z
    .array(z.string())
    .describe(`The 1 to 3 main things it's made with, at most ${limits.made}, like ["Rust", "egui"]. Names that get a logo or a link: Rust, Swift, SwiftUI, TypeScript, JavaScript, React, React Native, Expo, SvelteKit, Next.js, Node.js, SQLite, Tauri, Chrome, FFmpeg, WebKit, GPUI, egui, FreeRDP, Ratatui.`),
  links: z
    .array(z.strictObject({ label: z.string(), href: z.string() }))
    .describe(`At most ${limits.links} buttons. An empty list is right for something only Antoine can open. The first is the big one and goes to the thing itself ("Open podesentar.com", "Download"), then "Code on GitHub" if the repo is public. For an app with its files in GitHub releases, link the first one to https://github.com/owner/repo/releases: the page then downloads the right file for the visitor’s computer by itself. https only, and they have to open for a stranger.`),
  not_yet: z
    .boolean()
    .optional()
    .describe('true for an app that nobody else can get yet: its page then shows a grey button that says "Not available yet". false takes it off again, when there is something to download.'),
  story: z.array(block).describe(`The page's text, in order, at most ${limits.story} blocks. Pictures that follow each other share a row.`),
  accent: z
    .string()
    .describe("Its own colour, for the page's background, links and buttons, like #0c7460. Take it from the icon, or choose one that suits the project if there is no icon yet. White text sits on it, so it has to be a dark one, at least 4.5 to 1."),
};

const french = z
  .record(z.string(), z.string())
  .describe(
    "French for this project's texts, for its page at /fr/projects/<slug>: the English exactly as it is on the left, the French on the right, like " +
      '{"Keeps your computer awake": "Garde ton ordinateur éveillé"}. That goes for line, kind, paragraphs, headings, captions, alts and labels of links. ' +
      "Write it the way Antoine talks to a friend: tu, short sentences, no English word order, « » for quotes and a space before : ; ! ?. Links stay the same. " +
      'What you leave out stays as it is, and "" takes one off. Usual words like "Desktop app" and "Code on GitHub" are known already.',
  );

const reply = (text: string) => ({ content: [{ type: "text" as const, text }] });
const json = (value: unknown) => reply(JSON.stringify(value, null, 2));

const guarded = <A>(tool: (input: A) => unknown) => async (input: A) => {
  try {
    const result = await tool(input);
    return typeof result === "string" ? reply(result) : json(result);
  } catch (error) {
    if (!(error instanceof Refused)) console.error(error);
    const why = error instanceof Refused ? error.message : "Something broke on the server. Its log says what.";
    return { isError: true, ...reply(`Nothing was changed.\n${why}`) };
  }
};

type Parts = { store: Store; edits: Edits; hosted: HostedSites; visits: Visits; address: string; here: string };

export function buildMcp({ store, edits, hosted, visits, address, here }: Parts) {
  const uploadTo = `${here}/upload`;
  const server = new McpServer({ name: "rossi-nz", version: "0.1.0" }, { instructions: `${about}\n\n${writing}` });
  const pageOf = (name: string) => `${address}/projects/${name}`;
  const withPage = (project: Project) => ({ page: pageOf(project.slug), ...project });

  const report = ({ change, project, warnings }: Done) =>
    [
      `${change.what}. This is change ${change.number}, and it's on the site now.`,
      project ? `Page: ${pageOf(project.slug)}` : `Its page is gone, ${pageOf(change.project)} answers 404. The list is at ${address}/projects`,
      ...(project && !project.icon ? ["It has no icon yet, so it shows a tile with its first letter. add_picture with place icon adds one."] : []),
      ...warnings.map((warning) => `Warning: ${warning}`),
    ].join("\n");

  const reads = { readOnlyHint: true, openWorldHint: false };
  const writes = { readOnlyHint: false, destructiveHint: false, openWorldHint: true };

  server.registerTool(
    "list_projects",
    { description: `Every project on the site, newest first, with the address of its page. Start here. ${about}`, annotations: reads },
    () =>
      guarded(() =>
        store
          .projects()
          .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))
          .map((project) => ({
            slug: project.slug,
            name: project.name,
            line: project.line,
            date: project.date,
            status: project.status,
            page: pageOf(project.slug),
            pictures: [...new Set(picturesOf(project).map(({ file }) => file))],
          })),
      )(undefined),
  );

  server.registerTool(
    "get_project",
    {
      description: "Everything about one project: all its fields, links, story and pictures. Read this before you change one, and once before you write a new one, to see how they sound.",
      inputSchema: z.strictObject({ slug }),
      annotations: reads,
    },
    guarded((input) => {
      const project = store.projects().find((one) => one.slug === input.slug);
      if (project) return withPage(project);
      throw new Refused(`there is no project "${input.slug}", list_projects has them all`);
    }),
  );

  server.registerTool(
    "add_project",
    {
      description:
        "Puts a new project on the public site, straight away. Check list_projects first, a project can be there under another name. " +
        "Pictures come after this, one by one, with add_picture, so start with only text in the story. " +
        `The answer warns about links that strangers can't open.\n\n${writing}`,
      inputSchema: z.strictObject({ slug: newSlug, ...fields, fr: french.optional() }),
      annotations: writes,
    },
    guarded(async (input) => report(await edits.add(input))),
  );

  server.registerTool(
    "update_project",
    {
      description:
        "Changes a project that's on the site. Send only the fields that change, the rest stays as it is. " +
        "Lists (made, links, story) are replaced as a whole, so for the story take it from get_project, change it and send all of it back. " +
        "A picture that nothing uses after this is taken off the site. To swap a picture's file, use add_picture with the same name.\n\n" +
        writing,
      inputSchema: z.strictObject({
        slug,
        ...z.strictObject(fields).partial().shape,
        fr: french.optional(),
        icon: pictureRef.nullable().optional().describe("Only to change its alt, or null to take the icon off. A new one comes in with add_picture."),
        banner: pictureRef.nullable().optional().describe("Use a picture the project already has as the wide one on top of the page, or null to take the banner off."),
        phone: pictureRef.nullable().optional().describe("The same for the banner on phones. null shows the middle of the wide one there."),
      }),
      annotations: writes,
    },
    guarded(async ({ slug, ...rest }) => report(await edits.update(slug, rest))),
  );

  server.registerTool(
    "remove_project",
    {
      description: "Takes a project, its page and its pictures off the site. Only when Antoine asked for it. undo brings it back.",
      inputSchema: z.strictObject({ slug }),
      annotations: { ...writes, destructiveHint: true },
    },
    guarded(async (input) => report(await edits.remove(input.slug))),
  );

  server.registerTool(
    "add_picture",
    {
      description:
        "Adds a picture to a project, or replaces the one with the same name everywhere it's used. Give one of upload, link, github or base64. " +
        `For a file on your disk, like a screenshot or an icon from a private repo, run: curl --data-binary @icon.png ${uploadTo} . It answers with a name for upload. ` +
        "It gets cut to the right sizes by itself, and an icon loses its empty edge, so send the biggest version you have (PNG, JPEG, WebP, AVIF, GIF or SVG, up to " +
        `${mostBytes / 2 ** 20} MB). A banner is best wide, 1400 pixels or more, and a real screenshot of the app in use. One for phones is 3 to 2, 1296 by 864 or more: zoom in until its text can be read on a small screen, keep what matters in the middle three quarters, and leave the top fifth empty for the menu. ` +
        "Look at the picture yourself first: no real names, emails, addresses, tokens or private files in it, made-up sample data is good. " +
        "The same picture can be banner and in the story: add it to the story, then set banner with update_project.",
      inputSchema: z.strictObject({
        slug,
        place: z
          .enum(["icon", "banner", "phone", "story"], { error: "has to be icon, banner, phone or story" })
          .describe("icon: the square next to its name. banner: the wide one on top of the page and next to it in the list. phone: the banner on phones, in place of the wide one. story: between the paragraphs."),
        name: z
          .string()
          .optional()
          .describe("Short name for a banner, phone or story picture, like main-window. Small letters, numbers and dashes. A name the project already uses replaces that picture. Not for an icon."),
        alt: z
          .string()
          .optional()
          .describe(`What's in the picture, in one sentence, for people who can't see it. At most ${limits.alt} characters. Needed for all of them but an icon, which gets one by itself.`),
        caption: z.string().optional().describe(`Small text under a story picture, at most ${limits.caption} characters. Only if it adds something.`),
        show: z.string().optional().describe('Which part is left where it gets cropped, like "0% 0%" for the top left. Normally the middle of the top.'),
        after_block: z
          .number()
          .int()
          .min(0)
          .optional()
          .describe("For place story: how many blocks of the story come before it. 0 is the top, and without it the picture goes at the end."),
        upload: z.string().optional().describe(`What curl --data-binary @file ${uploadTo} answered with. The easiest way for a file on your disk.`),
        link: z.string().optional().describe("https address of the picture itself. Has to open without signing in."),
        github: z
          .strictObject({
            repo: z.string().describe("owner/name of a public repo, like Antoinenz/fidget"),
            path: z.string().describe("The file's place in the repo, like docs/screenshots/main.png"),
            ref: z.string().optional().describe("Branch, tag or commit. The default branch without it."),
          })
          .optional()
          .describe("A file in a public GitHub repo."),
        base64: z.string().optional().describe("The file itself as base64, only for a very small picture when you can't run curl."),
      }),
      annotations: writes,
    },
    guarded(async (input) => report(await edits.addPicture(input))),
  );

  server.registerTool(
    "remove_picture",
    {
      description:
        "Takes a picture off a project, everywhere it's used. To take it off only as the banner, or only out of the story, use update_project. undo brings it back.",
      inputSchema: z.strictObject({ slug, name: z.string().describe('The picture\'s name ("file" in get_project), or icon.') }),
      annotations: { ...writes, destructiveHint: true },
    },
    guarded(async (input) => report(await edits.removePicture(input.slug, input.name))),
  );

  server.registerTool(
    "history",
    {
      description: "The changes made to the projects, newest first, with the numbers that undo needs.",
      inputSchema: z.strictObject({
        slug: z.string().optional().describe("Only the changes to this project."),
        limit: z.number().int().min(1).max(200).optional().describe("How many, 20 without it."),
      }),
      annotations: reads,
    },
    guarded((input) =>
      store
        .changes()
        .filter(({ project }) => !input.slug || project === input.slug)
        .slice(-(input.limit ?? 20))
        .reverse(),
    ),
  );

  server.registerTool(
    "undo",
    {
      description:
        "Takes a change back: that project, its text, pictures and place in the list, goes back to how it was right before the change. " +
        "Later changes to the same project go with it, and other projects stay as they are. This is a change too, so it can be undone as well.",
      inputSchema: z.strictObject({ change: z.number().int().describe("Number of the change, from its answer or from history.") }),
      annotations: { ...writes, destructiveHint: true },
    },
    guarded(async (input) => report(await edits.undo(input.change))),
  );

  const siteOf = ({ name, number, at, files, size }: ReturnType<HostedSites["list"]>[number]) => ({
    site: `${address}/${name}/`,
    upload: number,
    since: at,
    files,
    kB: Math.round(size / 1024),
  });
  const siteName = z.strictObject({ name: z.string().describe("The part of the address after rossi.nz, like openair.") });

  server.registerTool(
    "list_sites",
    {
      description:
        "The whole sites that are hosted here, each at /<name>/, and how to put one up. For a project's own website, when that's only files: HTML, CSS, scripts, pictures. " +
        "Something that needs a server gets a subdomain instead. Ask Antoine before you put up a new one.",
      annotations: reads,
    },
    () =>
      guarded(() => ({
        sites: hosted.list().map(siteOf),
        // Changing these goes through their own repo, and an upload with the same name would never be seen.
        programs_of_their_own: elsewhere(store.projects(), hosted.list(), address).map(({ name, project }) => ({ site: `${address}/${name}/`, project })),
        how_to_put_one_up: [
          `Build it for the address it will have. With Vite that's base: "/<name>/" in its config. Links without a slash in front work too.`,
          `Send the folder that has index.html in it: tar -C dist -czf - . | curl -T - ${here}/sites/<name>`,
          `The same command again replaces it. At most ${most.packed / 2 ** 20} MB, and big downloads belong in a GitHub release.`,
          "404.html in it is shown for addresses it doesn't have. /about finds about.html, and a folder finds its index.html.",
          "Give it a title, a description, a canonical address and an og:image, since it's public.",
          `Then put its address in the project's links with update_project, as the first one: {"label": "Open the website", "href": "${address}/<name>/"}.`,
        ],
      }))(undefined),
  );

  server.registerTool(
    "undo_site",
    {
      description: `Puts the upload before the last one back, for the site of a project. Also brings back a site that was taken off. The last ${most.kept} uploads are kept.`,
      inputSchema: siteName,
      annotations: { ...writes, destructiveHint: true },
    },
    guarded(async ({ name }) => {
      const now = await hosted.undo(name);
      return now ? { put_back: siteOf(now) } : `/${name}/ is off the site again.`;
    }),
  );

  server.registerTool(
    "remove_site",
    {
      description: "Takes the whole site of a project off. Only when Antoine asked for it. undo_site brings it back. The project's page stays, so take the link off with update_project.",
      inputSchema: siteName,
      annotations: { ...writes, destructiveHint: true },
    },
    guarded(async ({ name }) => {
      await hosted.remove(name);
      return `${address}/${name}/ answers 404 now. undo_site brings it back.`;
    }),
  );

  server.registerTool(
    "visits",
    {
      description:
        "How many people came by rossi.nz, and what they looked at: totals for the last days, and each day by itself. There is nothing about single visitors in it. " +
        `Somebody who comes back on another day counts again. Antoine can see the same at ${here}/visits.`,
      inputSchema: z.strictObject({ days: z.number().int().min(1).max(365).optional().describe("How many days back, 30 without it.") }),
      annotations: reads,
    },
    guarded(async (input) => {
      const days = await visits.days(input.days ?? 30);
      return { since: days[0]!.day, ...total(days), days: days.map(({ day, visitors, views }) => ({ day, visitors, views })) };
    }),
  );

  return server;
}
