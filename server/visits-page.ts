// The page with the visits: /visits for agents and the tailnet, and rossi.nz/admin/visits behind a sign-in (owner.ts).
import { capital, chart, type Column, dayText, escape, type Line, number, pick, plural, sums, table } from "./page-parts.ts";
import { type Day, total, type Visits } from "./visits.ts";

export const ranges = [7, 30, 90, 365];
export const rangeOf = (asked: string | null) => ranges.find((days) => String(days) === asked) ?? 30;
export const rangeText = (days: number) => (days === 365 ? "1 year" : `${days} days`);

const countries = new Intl.DisplayNames("en-NZ", { type: "region" });
const names: Record<string, string> = { unknown: "Unknown", phone: "Phone or tablet", computer: "Computer", en: "English", fr: "French", other: "Others" };
const named = (name: string) => (Object.hasOwn(names, name) ? names[name]! : /^[A-Z]{2}$/.test(name) ? (countries.of(name) ?? name) : name);

export const lines = (counts: Record<string, number>, nameOf: (name: string) => string = (name) => escape(named(name))): Line[] =>
  Object.entries(counts).map(([name, value]) => ({ name: nameOf(name), value }));

const files: Record<string, string> = { mac: "for Mac", windows: "for Windows", linux: "for Linux", page: "the page with all files" };
/** `fidget mac`, as it's counted, in words. */
export const downloadText = (name: string) => {
  const [slug = "", system = ""] = name.split(" ");
  return escape(files[system] ? `${slug}, ${files[system]}` : name);
};

/** The days that were asked for, and the ones before those to compare with. */
export async function daysOf(visits: Visits, most: number) {
  const all = await visits.days(most * 2);
  const now = all.slice(-most);
  const before = all.slice(0, -most);
  return { now, before: before.length === most ? before : undefined };
}

/** "5 more than in the 7 days before", when there are enough days to say so. */
export function compared(now: number, before: number | undefined, most: number) {
  if (before === undefined) return "";
  const span = most === 365 ? "the year before" : `the ${most} days before`;
  return now === before ? `The same as in ${span}` : `${number(Math.abs(now - before))} ${now > before ? "more" : "fewer"} than in ${span}`;
}

/** A column for every day, also for the ones before the counting started. A year goes by the week, because days get too thin. */
export function dayColumns(days: Day[], most: number, count: (day: Day) => number, word: string): Column[] {
  const last = Date.parse(`${days.at(-1)!.day}T12:00:00Z`);
  const known = new Map(days.map((day) => [day.day, count(day)]));
  const every = Array.from({ length: most }, (_, index) => new Date(last - (most - 1 - index) * 86_400_000).toISOString().slice(0, 10));
  const step = most === 365 ? 7 : 1;
  const columns: Column[] = [];
  // From the end, so the last week is whole.
  for (let end = every.length; end > 0; end -= step) {
    const some = every.slice(Math.max(0, end - step), end);
    const counted = some.filter((day) => known.has(day));
    const value = counted.reduce((all, day) => all + known.get(day)!, 0);
    const when = step === 1 ? dayText(some[0]!, { weekday: "short", day: "numeric", month: "short" }) : `The week from ${dayText(some[0]!)}`;
    columns.unshift({ value, words: `${when}: ${counted.length ? plural(value, word) : "not counted yet"}` });
  }
  const starts = Array.from({ length: columns.length }, (_, index) => every[Math.max(0, every.length - (columns.length - index) * step)]!);
  for (const at of [0, 1 / 3, 2 / 3, 1]) {
    const index = Math.round(at * (columns.length - 1));
    columns[index]!.tick = dayText(starts[index]!);
  }
  return columns;
}

const hourText = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;
const hourColumns = (hours: Record<string, number>): Column[] =>
  Array.from({ length: 24 }, (_, hour) => {
    const value = hours[String(hour).padStart(2, "0")] ?? 0;
    return { value, words: `From ${hourText(hour)} to ${hourText((hour + 1) % 24)}: ${plural(value, "page view")}`, ...([0, 6, 12, 18, 23].includes(hour) && { tick: hourText(hour) }) };
  });

/** What goes in the shell. `at` is the address it has, for the links to the rest of it. */
export async function visitsPage(visits: Visits, query: URLSearchParams, at = "/visits") {
  const most = rangeOf(query.get("days"));
  const show = query.get("show") === "views" ? "views" : "visitors";
  const page = query.get("page");
  const { now, before } = await daysOf(visits, most);
  const all = total(now);
  const old = before && total(before);
  const to = (change: Record<string, string | undefined>) => {
    const next = { days: String(most), show: show === "views" ? "views" : undefined, page: page ?? undefined, ...change };
    return `${at}?${new URLSearchParams(Object.entries(next).filter((one): one is [string, string] => !!one[1]))}`;
  };
  const range = pick("How far back", ranges.map((days) => ({ text: rangeText(days), href: to({ days: String(days) }), on: days === most })));
  const since = now.length < most ? `<p class="soft">Counting started on ${dayText(now[0]!.day, { day: "numeric", month: "long", year: "numeric" })}.</p>` : "";

  if (page && Object.hasOwn(all.pages, page)) {
    const viewsOn = (day: Day) => day.pages[page] ?? 0;
    const views = all.pages[page]!;
    const busiest = now.reduce((best, day) => (viewsOn(day) > viewsOn(best) ? day : best));
    return `<div class="head"><div><h1>${escape(page === "/" ? "Home page" : page)}</h1><p class="soft"><a href="${escape(to({ page: undefined }))}">All pages</a></p></div>${range}</div>
${sums([
  { value: number(views), what: "Page views", more: compared(views, old && (old.pages[page] ?? 0), most) },
  { value: `${Math.round((views / all.views) * 100)}%`, what: "Of all page views" },
  { value: number(viewsOn(busiest)), what: "On its busiest day", more: capital(dayText(busiest.day, { weekday: "long", day: "numeric", month: "short" })) },
])}
<section><h2>Opened each ${most === 365 ? "week" : "day"}</h2>${chart(dayColumns(now, most, viewsOn, "page view"), `Views of this page in the last ${rangeText(most)}`)}${since}</section>`;
  }

  const word = show === "views" ? "page view" : "visitor";
  const perDay = all.visitors / now.length;
  const downloads = Object.values(all.downloads).reduce((sum, count) => sum + count, 0);
  const pageLine = (name: string) => (name === "other" ? "Others" : `<a href="${escape(to({ page: name }))}">${escape(name === "/" ? "Home page" : name)}</a>`);
  const rows = [...now].reverse().map(({ day, visitors, views }) => `<tr><th scope="row">${dayText(day, { weekday: "short", day: "numeric", month: "short" })}</th><td>${number(visitors)}</td><td>${number(views)}</td></tr>`).join("");
  return `<div class="head"><h1>Visits</h1>${range}</div>
${sums([
  { value: number(all.visitors), what: "Visitors", more: compared(all.visitors, old?.visitors, most) },
  { value: number(all.views), what: "Page views", more: compared(all.views, old?.views, most) },
  { value: perDay.toLocaleString("en-NZ", { maximumFractionDigits: perDay < 10 ? 1 : 0 }), what: "Visitors a day" },
  { value: number(downloads), what: "Downloads" },
])}
<section><div class="head"><h2>${show === "views" ? "Page views" : "Visitors"} each ${most === 365 ? "week" : "day"}</h2>${pick("What to show", [
    { text: "Visitors", href: to({ show: undefined }), on: show === "visitors" },
    { text: "Page views", href: to({ show: "views" }), on: show === "views" },
  ])}</div>${chart(dayColumns(now, most, (day) => day[show], word), `${show === "views" ? "Page views" : "Visitors"} in the last ${rangeText(most)}, also in the table below`)}${since}
<details><summary>All days in a table</summary><table class="grid"><thead><tr><th scope="col">Day</th><th scope="col">Visitors</th><th scope="col">Page views</th></tr></thead><tbody>${rows}</tbody></table></details></section>
<div class="pair">
${table("Pages", lines(all.pages, pageLine), "Views", "No page was opened yet.")}
${table("Came from a link on", lines(all.from), "Visits", "Nobody followed a link from another site yet.")}
${table("Countries", lines(all.countries), "Visitors", "Nobody yet.")}
${table("Downloads", lines(all.downloads, downloadText), "Times", "Nothing was downloaded yet.")}
${table("Devices", lines(Object.keys(all.devices).length ? all.devices : all.on), "Visitors", "Nobody yet.")}
${table("Browsers", lines(all.browsers), "Visitors", "Counted since 3 January 2027. Nobody yet.")}
${table("Language of the first page", lines(all.languages), "Visitors", "Nobody yet.")}
${table("Addresses that don’t exist", lines(all.lost), "Times", "Nobody ended up on one.")}
</div>
<section><h2>Time of day</h2>${
    Object.keys(all.hours).length ? chart(hourColumns(all.hours), `Page views for each hour of the day in the last ${rangeText(most)}, in Auckland`) : `<p class="soft">Counted since 3 January 2027. Nobody yet.</p>`
  }</section>
<p class="soft">Somebody who comes back on another day counts again, because nobody is remembered overnight. Robots, and browsers that ask not to be tracked, aren’t counted. Days and hours are in Auckland. Devices, browsers, hours and addresses that don’t exist are counted since 3 January 2027.</p>`;
}
