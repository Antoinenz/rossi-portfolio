// The pages of rossi.nz/admin, without who may see them, which is owner.ts. They only show things: projects change over MCP.
import { setTimeout as wait } from "node:timers/promises";
import type { Project } from "../src/projects.ts";
import { type Auth, shortest } from "./auth.ts";
import { withoutFrench } from "./check.ts";
import type { OpenDownloads, Release } from "./downloads.ts";
import { elsewhere, type HostedSites } from "./hosted.ts";
import { capital, chart, dayOf, dayText, escape, facts, momentOf, number, pick, plural, sizeOf, sums, table, timeOf } from "./page-parts.ts";
import type { Change, Store } from "./store.ts";
import { compared, dayColumns, daysOf, downloadText, lines, rangeOf, ranges, rangeText } from "./visits-page.ts";
import { type Day, total, type Visits } from "./visits.ts";

/** Something that went wrong since the program started. */
export type Trouble = { at: number; where: string; what: string };
/** How the machine is doing. Sizes are in bytes. */
export type State = { started: number; built: number; memory: number; free: number; disk: number; node: string; troubles: readonly Trouble[] };
export type Parts = {
  auth: Auth;
  visits: Visits;
  store: Pick<Store, "projects" | "changes">;
  hosted: Pick<HostedSites, "list">;
  downloads: Pick<OpenDownloads, "release">;
  state: () => Promise<State>;
  /** Of the site, like https://rossi.nz. */
  address: string;
};

const sections = [
  ["/admin", "Overview"],
  ["/admin/visits", "Visits"],
  ["/admin/projects", "Projects"],
  ["/admin/changes", "Changes"],
  ["/admin/server", "Server"],
  ["/admin/settings", "Settings"],
] as const;
/** `here` is the section, also for a page inside it. */
export const menu = (here: string) => `
<header class="menu">
<div><a href="/">rossi.nz</a><button type="button" data-do="leave">Sign out</button></div>
<nav aria-label="Admin"><ul>${sections.map(([href, text]) => `<li><a href="${href}"${href === here ? ' aria-current="page"' : ""}>${text}</a></li>`).join("")}</ul></nav>
</header>`;

const newestFirst = (projects: Project[]) => [...projects].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
const addressOf = (slug: string) => `/admin/projects/${slug}`;
const iconOf = ({ slug, name, icon, accent }: Project) =>
  icon
    ? `<img class="icon" src="/media/${slug}/${icon.file}-${icon.widths[0]}.webp" alt="" width="36" height="36" style="background:none">`
    : `<span class="icon" aria-hidden="true"${accent ? ` style="background:${accent}"` : ""}>${escape(name[0]!)}</span>`;

/** Clicks on a project's download buttons, for each system. */
const downloadsOf = (all: Record<string, number>, slug: string) => Object.entries(all).filter(([name]) => name.startsWith(`${slug} `));
const sum = (counts: [string, number][]) => counts.reduce((all, [, count]) => all + count, 0);

/** What a project could still use, in words. */
function gaps(project: Project) {
  const english = withoutFrench(project).length;
  return [...(project.icon ? [] : ["no icon"]), ...(project.banner ? [] : ["no banner"]), ...(english ? [`${plural(english, "text")} without French`] : [])];
}

/** GitHub answers in its own time, and a page shouldn't wait for that. */
const soon = <T>(answer: Promise<T>) => Promise.race([answer, wait(2500, undefined, { ref: false })]);

const changeList = (changes: Change[], projects: Project[], withDay = true) =>
  `<ul class="list">${changes
    .map(({ number, at, project, what }) => {
      const there = projects.some(({ slug }) => slug === project);
      return `<li><div>${there ? `<a href="${addressOf(project)}">${escape(what)}</a>` : escape(what)}<span class="soft">Change ${number}</span></div><time class="soft" datetime="${at}">${withDay ? capital(momentOf(at)) : timeOf(at)}</time></li>`;
    })
    .join("")}</ul>`;

export async function overview({ auth, visits, store, state }: Parts) {
  const { now, before } = await daysOf(visits, 7);
  const month = (await daysOf(visits, 30)).now;
  const today = now.at(-1)!;
  const yesterday = now.at(-2);
  const [week, old] = [total(now), before && total(before)];
  const projects = store.projects();
  const { free, disk, troubles } = await state();
  const downloads = sum(Object.entries(week.downloads));
  const strays = sum(Object.entries(week.lost));
  const unfinished = projects.filter((project) => gaps(project).length);
  const wrong = auth.wrongTries();

  const look = [
    ...(auth.passkeys().length ? [] : [`<a href="/admin/settings">Add a passkey</a>, so you don’t need your password every time`]),
    ...(troubles.length ? [`<a href="/admin/server">${plural(troubles.length, "error")}</a> since the server started`] : []),
    ...(free < disk / 10 ? [`<a href="/admin/server">Only ${sizeOf(free)} left</a> on the disk`] : []),
    ...(unfinished.length ? [`<a href="/admin/projects">${plural(unfinished.length, "project")}</a> with something missing`] : []),
    ...(strays ? [`${plural(strays, "visit")} this week to <a href="/admin/visits?days=7">an address that doesn’t exist</a>`] : []),
    ...(wrong >= 20 ? [`<a href="/admin/settings">${number(wrong)} wrong tries</a> to sign in, in the last 30 days`] : []),
  ];

  return `<h1>Overview</h1>
${sums([
  { value: number(today.visitors), what: "Visitors today", more: yesterday ? `${number(yesterday.visitors)} yesterday` : "" },
  { value: number(today.views), what: "Page views today", more: yesterday ? `${number(yesterday.views)} yesterday` : "" },
  { value: number(week.visitors), what: "Visitors in 7 days", more: compared(week.visitors, old?.visitors, 7) },
  { value: number(downloads), what: "Downloads in 7 days", more: compared(downloads, old && sum(Object.entries(old.downloads)), 7) },
])}
${look.length ? `<section><h2>Worth a look</h2><ul class="list">${look.map((one) => `<li><div>${one}</div></li>`).join("")}</ul></section>` : ""}
<section><div class="head"><h2>Visitors in the last 30 days</h2><a href="/admin/visits" class="soft">All visits</a></div>${chart(dayColumns(month, 30, ({ visitors }) => visitors, "visitor"), "Visitors in the last 30 days")}</section>
<div class="pair">
${table("Opened most in 7 days", lines(week.pages, (name) => (name === "other" ? "Others" : `<a href="/admin/visits?days=7&amp;page=${encodeURIComponent(name)}">${escape(name === "/" ? "Home page" : name)}</a>`)).slice(0, 6), "Views", "No page was opened yet.")}
<section><div class="head"><h2>Latest changes</h2><a href="/admin/changes" class="soft">All changes</a></div>${changeList(store.changes().slice(-4).reverse(), projects)}</section>
</div>`;
}

const rangePick = (most: number, at: string) => pick("How far back", ranges.map((days) => ({ text: rangeText(days), href: `${at}?days=${days}`, on: days === most })));
const states = { live: "Live", "in progress": "In progress", finished: "Finished" };

export async function projectsPage({ visits, store, hosted, downloads, address }: Parts, query: URLSearchParams) {
  const most = rangeOf(query.get("days"));
  const all = total((await daysOf(visits, most)).now);
  const projects = newestFirst(store.projects());
  const releases = await Promise.all(projects.map(({ slug }) => soon(downloads.release(slug))));
  const rows = projects
    .map((project, index) => {
      const release = releases[index];
      const missing = gaps(project);
      const about = [states[project.status], ...missing].join(", ");
      const clicks = sum(downloadsOf(all.downloads, project.slug));
      const files = release || clicks || project.links.some(({ href }) => /\/releases/.test(href));
      return `<tr><th scope="row"><a href="${addressOf(project.slug)}">${iconOf(project)}<span>${escape(project.name)}<span class="soft">${capital(about)}</span></span></a></th><td>${number(all.pages[`/projects/${project.slug}`] ?? 0)}</td><td>${files ? number(clicks) : ""}</td><td class="wide">${release ? `${escape(release.version)}${release.at ? `<span class="soft">${capital(dayOf(release.at))}</span>` : ""}` : ""}</td></tr>`;
    })
    .join("");
  const sites = hosted.list();
  const others = elsewhere(projects, sites, address);
  return `<div class="head"><div><h1>Projects</h1><p class="soft">${plural(projects.length, "project")} on the site. Agents change them over MCP.</p></div>${rangePick(most, "/admin/projects")}</div>
<table class="grid"><thead><tr><th scope="col">Project</th><th scope="col">Views</th><th scope="col">Downloads</th><th scope="col" class="wide">Newest release</th></tr></thead><tbody>${rows}</tbody></table>
<section><h2>Whole sites</h2><p class="soft">Sites of projects at an address of their own here.</p>${
    sites.length || others.length
      ? `<ul class="list">${sites
          .map(({ name, at, files, size, listed }) => `<li><div><a href="/${name}/"><strong>/${name}/</strong></a><span class="soft">${plural(files, "file")}, ${sizeOf(size)}, ${listed ? "in search engines" : "hidden from search engines"}</span></div><time class="soft" datetime="${at}">${capital(momentOf(at))}</time></li>`)
          .join("")}${others.map(({ name }) => `<li><div><a href="/${name}/"><strong>/${name}/</strong></a><span class="soft">A program of its own, not uploaded here</span></div></li>`).join("")}</ul>`
      : `<p class="soft">There are none.</p>`
  }</section>`;
}

const systemText = (name: string) => capital(downloadText(name).replace(/^[^,]+, /, ""));
/** Without the lists of checksums, which apps fetch to check an update. */
const filesOf = (release: Release) => Object.fromEntries(release.files.filter(({ name, count }) => count && !/^SHA256SUMS/i.test(name)).sort((a, b) => b.count! - a.count!).map(({ name, count }) => [name, count!]));

/** Undefined when there is no such project. */
export async function projectPage({ visits, store, downloads }: Parts, slug: string, query: URLSearchParams) {
  const project = store.projects().find((one) => one.slug === slug);
  if (!project) return;
  const most = rangeOf(query.get("days"));
  const { now, before } = await daysOf(visits, most);
  const page = `/projects/${slug}`;
  const viewsOn = (day: Day) => day.pages[page] ?? 0;
  const views = now.reduce((all, day) => all + viewsOn(day), 0);
  const clicks = downloadsOf(total(now).downloads, slug);
  const release = await soon(downloads.release(slug));
  const english = withoutFrench(project);
  const changes = store.changes().filter((change) => change.project === slug).reverse();
  const hasFiles = release || project.links.some(({ href }) => /\/releases/.test(href));
  const fromGitHub = release ? sum(Object.entries(filesOf(release))) : 0;

  return `<div class="head"><div class="head" style="gap:14px">${iconOf(project)}<div><h1>${escape(project.name)}</h1><p class="soft"><a href="${page}">Open its page</a></p></div></div>${rangePick(most, addressOf(slug))}</div>
${sums([
  { value: number(views), what: "Page views", more: compared(views, before?.reduce((all, day) => all + viewsOn(day), 0), most) },
  ...(hasFiles ? [{ value: number(sum(clicks)), what: "Downloads from here" }] : []),
  ...(release ? [{ value: number(fromGitHub), what: `GitHub sent ${escape(release.version)}`, more: "Updates of the app count too" }] : []),
])}
<section><h2>Opened each ${most === 365 ? "week" : "day"}</h2>${chart(dayColumns(now, most, viewsOn, "page view"), `Views of this page in the last ${rangeText(most)}`)}</section>
${
  hasFiles
    ? `<div class="pair">${table("Downloads from here", clicks.map(([name, value]) => ({ name: systemText(name), value })), "Times", `Nothing in the last ${rangeText(most)}.`)}
${release ? table(`Files of ${escape(release.version)} on GitHub`, lines(filesOf(release), escape), "Times", "Nobody got one yet.") : ""}</div>`
    : ""
}
<section><h2>On the site</h2>${facts([
    ["Status", states[project.status]],
    ["Kind", escape(project.kind)],
    ["Started", dayText(`${project.date.padEnd(7, "-01").slice(0, 7)}-01`, project.date.length > 4 ? { month: "long", year: "numeric" } : { year: "numeric" })],
    ["Made with", escape(project.made.join(", ")) || "Nothing said"],
    ...(release ? ([["Newest release", `${escape(release.version)}${release.at ? `, ${dayOf(release.at)}` : ""}`]] as [string, string][]) : []),
    ["Buttons", project.links.map(({ label, href }) => `<a href="${escape(href)}" rel="noreferrer">${escape(label)}</a>`).join(", ") || (project.notYet ? "Not available yet" : "None")],
    ["Pictures", picturesText(project)],
    ["French", english.length ? `${plural(english.length, "text")} still in English: ${english.map((text) => `“${escape(text.length > 60 ? `${text.slice(0, 60)}…` : text)}”`).join(", ")}` : "All of it"],
  ])}</section>
<section><h2>Changes</h2>${changes.length ? changeList(changes, []) : `<p class="soft">None since it was put on the site.</p>`}</section>`;
}
function picturesText({ icon, banner, phone, story }: Project) {
  const count = story.filter((block) => "picture" in block).length;
  const all = [icon && "icon", banner && "banner", phone && "banner for phones", count && `${count} in the story`].filter(Boolean).join(", ");
  return capital(all || "none");
}

const mostChanges = 100;
export function changesPage({ store }: Parts) {
  const all = [...store.changes()].reverse();
  const projects = store.projects();
  const days = new Map<string, Change[]>();
  for (const change of all.slice(0, mostChanges)) {
    const day = capital(dayOf(change.at));
    days.set(day, [...(days.get(day) ?? []), change]);
  }
  return `<div><h1>Changes</h1><p class="soft">Everything that changed in the projects, the newest first. An agent can take one back with its number.</p></div>
${[...days].map(([day, changes]) => `<section><h2>${day}</h2>${changeList(changes, projects, false)}</section>`).join("")}
${all.length > mostChanges ? `<p class="soft">The ${mostChanges} newest of ${number(all.length)}.</p>` : ""}`;
}

const spanOf = (since: number) => {
  const minutes = Math.floor((Date.now() - since) / 60_000);
  if (minutes < 60) return plural(minutes, "minute");
  if (minutes < 48 * 60) return plural(Math.floor(minutes / 60), "hour");
  return plural(Math.floor(minutes / 1440), "day");
};

export async function serverPage({ store, hosted, visits, state, address }: Parts) {
  const { started, built, memory, free, disk, node, troubles } = await state();
  const days = await visits.days(3650);
  return `<h1>Server</h1>
${sums([
  { value: spanOf(started), what: "Running for", more: `Since ${momentOf(started)}` },
  { value: sizeOf(memory), what: "Memory in use" },
  { value: sizeOf(free), what: "Free on the disk", more: `Of ${sizeOf(disk)}` },
  { value: number(troubles.length), what: "Errors since it started" },
])}
<section><h2>Errors</h2>${
    troubles.length
      ? `<ul class="list">${[...troubles].reverse().map(({ at, where, what }) => `<li><div><strong>${escape(what)}</strong><span class="soft">${escape(where)}</span></div><time class="soft" datetime="${new Date(at).toISOString()}">${capital(momentOf(at))}</time></li>`).join("")}</ul>`
      : `<p class="soft">None. They’re forgotten when the server starts again.</p>`
  }</section>
<section><h2>What’s on it</h2>${facts([
    ["Site built", capital(momentOf(built))],
    ["Projects", `${store.projects().length}, after ${plural(store.changes().length, "change")}`],
    ["Whole sites", String(hosted.list().length + elsewhere(store.projects(), hosted.list(), address).length)],
    ["Days counted", `${number(days.length)}, since ${dayText(days[0]!.day, { day: "numeric", month: "long", year: "numeric" })}`],
    ["Node.js", escape(node)],
  ])}</section>`;
}

// Password managers want to know whose password it is.
const who = `<input class="hide" type="text" name="username" autocomplete="username" value="admin" tabindex="-1" aria-hidden="true" readonly>`;
const said = `<p class="said" role="alert"></p>`;
const newPassword = `
<label>New password, at least ${shortest} characters<input type="password" name="password" autocomplete="new-password" minlength="${shortest}" maxlength="200" required></label>
<label>New password again<input type="password" name="again" autocomplete="new-password" required></label>`;

export const signIn = ({ ready, passkeys }: { ready: boolean; passkeys: boolean }) => `
<div class="door">
<h1>rossi.nz admin</h1>
<noscript><p>This page needs JavaScript.</p></noscript>
<form data-do="session"${ready ? "" : " hidden"}>
${who}<label>Password<input type="password" name="password" autocomplete="current-password" required></label>
<button class="button main">Sign in</button>
${passkeys ? `<button type="button" class="button" data-do="passkey" hidden>Use a passkey</button>` : ""}
<button type="button" class="link" data-show="setup">I have a setup code</button>
${said}
</form>
<form data-do="setup"${ready ? " hidden" : ""}>
<p class="soft">${ready ? "A setup code lets you choose a new password. Every device gets signed out, and your passkeys are removed." : "Type the setup code and choose a password."}</p>
${who}<label>Setup code<input class="code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
${newPassword}
<button class="button main">Save and sign in</button>
${ready ? `<button type="button" class="link" data-show="session">Back</button>` : ""}
${said}
</form>
</div>`;

/** A question on top of the page. `inside` are its fields. */
const dialog = (id: string, { title, text = "", does, inside = "", yes, danger }: { title: string; text?: string; does: string; inside?: string; yes: string; danger?: boolean }) => `
<dialog id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2>${text ? `<p class="soft">${text}</p>` : ""}
<form data-do="${does}">${inside}${said}
<div class="both"><button type="button" class="button" data-close>Cancel</button><button class="button ${danger ? "danger" : "main"}">${yes}</button></div></form></dialog>`;
const passwordNow = (label = "Your password") => `${who}<label>${label}<input type="password" name="now" autocomplete="current-password" required></label>`;

/** `here` is the session that asks, and `uncounted` whether its visits are left out. */
export function settingsPage(auth: Auth, here: string, uncounted: boolean) {
  const since = auth.passwordSince();
  const passkeys = auth.passkeys();
  const sessions = auth.sessions();
  const wrong = auth.wrongTries();
  const events = auth.events();
  const place = (country: string | undefined) => (country ? ` from ${escape(country)}` : "");
  return `<div><h1>Settings</h1><p class="said done" role="status" id="told"></p></div>

<section class="part"><h2>Passkeys</h2>
<p class="soft">Sign in with your face, your fingerprint or the lock of your device, without the password.</p>
<ul class="list">${passkeys
    .map(({ name, added, used }, index) => `<li><div><strong>${escape(name)}</strong><span class="soft">Added ${dayOf(added)}, ${used ? `last used ${dayOf(used)}` : "not used yet"}</span></div><button type="button" class="button" data-open="remove-${index}" aria-label="Remove ${escape(name)}">Remove</button></li>`)
    .join("")}</ul>
<button type="button" class="button" data-open="add" data-passkeys>Add a passkey</button>
</section>

<section class="part"><h2>Password</h2>
<ul class="list"><li><div>${since ? `Chosen ${dayOf(since)}` : "Your password"}<span class="soft">A new one signs out your other devices.</span></div><button type="button" class="button" data-open="password">Change</button></li></ul>
</section>

<section class="part"><h2>Signed in</h2>
<p class="soft">A device stays signed in for 30 days.</p>
<ul class="list">${sessions
    .map(({ id, on, country, since, seen }) => `<li><div><strong>${escape(on || "A device from before this was kept")}</strong>${id === here ? `<span class="tag">This one</span>` : ""}<span class="soft">Since ${dayOf(since)}${place(country)}${id === here ? "" : `, last used ${momentOf(seen)}`}</span></div>${id === here ? "" : `<button type="button" class="button" data-send="devices/leave" data-with="${id.slice(0, 16)}" data-told="That device was signed out." aria-label="Sign out ${escape(on || "this device")}">Sign out</button>`}</li>`)
    .join("")}</ul>
${sessions.length > 1 ? `<button type="button" class="button" data-send="devices/others" data-told="Your other devices were signed out.">Sign out all the others</button>` : ""}
</section>

<section class="part"><h2>Counting</h2>
<ul class="list"><li><div><span id="count-me">Leave this browser out of the visits</span><span class="soft">Your own visits and downloads aren’t counted then. Set it on each device you use.</span></div><button type="button" class="switch" role="switch" aria-checked="${uncounted}" aria-labelledby="count-me" data-send="uncounted" data-with="${uncounted ? "off" : "on"}"></button></li></ul>
</section>

<section class="part"><h2>What happened</h2>
<p class="soft">${wrong ? `${number(wrong)} wrong ${wrong === 1 ? "try" : "tries"}` : "No wrong tries"} to sign in in the last 30 days.</p>
${
  events.length
    ? `<ul class="list">${events
        .slice(0, 15)
        .map(({ at, what, on, country }) => `<li><div>${escape(what)}<span class="soft">${escape(on)}${place(country)}</span></div><time class="soft" datetime="${at}">${capital(momentOf(at))}</time></li>`)
        .join("")}</ul>`
    : ""
}
</section>

${dialog("add", {
    title: "Add a passkey",
    text: "Your device asks for your face, your fingerprint or its code after this.",
    does: "add",
    inside: `<label>Name<input name="name" maxlength="60" placeholder="iPhone" autocomplete="off" required></label>${passwordNow()}`,
    yes: "Go on",
  })}
${dialog("password", {
    title: "Change your password",
    does: "password",
    inside: `${passwordNow("Password now")}${newPassword}<label class="check"><input type="checkbox" name="passkeys" value="remove"> Remove my passkeys too</label>`,
    yes: "Change",
  })}
${passkeys
  .map(({ id, name }, index) =>
    dialog(`remove-${index}`, {
      title: `Remove ${escape(name)}?`,
      text: "You can’t sign in with this passkey any more. Your device may still show it until you delete it there.",
      does: "remove",
      inside: `<input type="hidden" name="id" value="${escape(id)}">${passwordNow()}`,
      yes: "Remove",
      danger: true,
    }),
  )
  .join("")}`;
}
