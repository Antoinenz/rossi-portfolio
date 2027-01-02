// Counts visits without knowing whose they are. Only totals get written down, one small file a day:
//   <data>/visits/2027-01-02.json
// What src/pages/Privacy.tsx promises is what happens here, so change them together.
import { createHmac, randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import type { IncomingHttpHeaders } from "node:http";
import { join } from "node:path";
import type { System } from "../src/downloads.ts";
import { browserOf, deviceOf } from "./device.ts";

type Counts = Record<string, number>;
/**
 * `pages` are views of each page, without its language, and `hours` are views too. `lost` are addresses that don't exist.
 * `countries`, `on`, `devices`, `browsers` and `languages` are people. Days before 3 January 2027 don't have all of them.
 */
export type Day = {
  day: string;
  views: number;
  visitors: number;
  pages: Counts;
  hours: Counts;
  from: Counts;
  countries: Counts;
  on: Counts;
  devices: Counts;
  browsers: Counts;
  languages: Counts;
  downloads: Counts;
  lost: Counts;
};
export type Visit = { path: string; from?: string };

/** More than anybody reads in a day, so this is a script. */
const mostEach = 200;
/** One address is a family or a school at most, and not more people than this. */
const mostBehindOne = 60;
/** Nobody mistypes more addresses than this in a day. */
const mostLost = 20;
/** What the server is willing to remember in a day. */
const mostSeen = 50_000;
/** Somebody could send made-up addresses, and those may not fill the disk. */
const mostNames = 300;

const robots = /bot|crawl|spider|slurp|preview|fetch|monitor|headless|lighthouse|python|curl|wget|node|axios|java\/|go-http|facebookexternalhit|whatsapp|telegram|discord/i;
const phones = /android|iphone|ipad|ipod|mobile/i;

const aucklandDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" });
const aucklandHour = new Intl.DateTimeFormat("en-NZ", { hour: "2-digit", hourCycle: "h23", timeZone: "Pacific/Auckland" });
const empty = (day: string): Day => ({ day, views: 0, visitors: 0, pages: {}, hours: {}, from: {}, countries: {}, on: {}, devices: {}, browsers: {}, languages: {}, downloads: {}, lost: {} });

/** The cookie of a browser that isn't counted, which only the admin page sets. */
export const uncounted = "uncounted";
export const isUncounted = ({ cookie }: IncomingHttpHeaders) => !!cookie && new RegExp(`(?:^|; )${uncounted}=1(?:;|$)`).test(cookie);

function add(counts: Counts, name: string) {
  const known = Object.hasOwn(counts, name) || Object.keys(counts).length < mostNames;
  const key = known ? name : "other";
  counts[key] = (Object.hasOwn(counts, key) ? counts[key]! : 0) + 1;
}

const one = (header: string | string[] | undefined) => (Array.isArray(header) ? header[0] : header);

type Parts = {
  data: string;
  /** Whether that's a page of the site. */
  isPage: (path: string) => Promise<boolean>;
  /** Our own address, which isn't where somebody came from. */
  address: string;
  /** For tests. */
  now?: () => number;
};

export async function openVisits({ data, isPage, address, now = Date.now }: Parts) {
  const folder = join(data, "visits");
  await mkdir(folder, { recursive: true });
  const fileOf = (day: string) => join(folder, `${day}.json`);
  const read = async (day: string): Promise<Day> => {
    try {
      return { ...empty(day), ...JSON.parse(await readFile(fileOf(day), "utf8")) };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return empty(day);
      throw error;
    }
  };

  const today = () => aucklandDay.format(now());
  const ourHost = new URL(address).host;
  let count = await read(today());
  // Both are forgotten when the day is over, and when the server stops. Nobody can work an address back out without the key.
  let key = randomBytes(32);
  let seen = new Map<string, number>();
  let behind = new Map<string, number>();
  let strays = new Map<string, number>();
  let changed = false;

  const save = async () => {
    if (!changed) return;
    changed = false;
    const file = fileOf(count.day);
    await writeFile(`${file}.new`, JSON.stringify(count));
    await rename(`${file}.new`, file);
  };
  let saving = Promise.resolve();
  const saveSoon = () =>
    (saving = saving.then(save).catch((error) => {
      changed = true;
      console.error(error);
    }));

  async function turnPage() {
    if (count.day === today()) return;
    await saveSoon();
    if (count.day === today()) return;
    count = empty(today());
    key = randomBytes(32);
    seen = new Map();
    behind = new Map();
    strays = new Map();
  }

  const scrambled = (text: string) => createHmac("sha256", key).update(text).digest("base64url").slice(0, 16);

  /** Undefined for somebody who isn't counted: a robot, or a person who asked for that. */
  function visitorOf(headers: IncomingHttpHeaders, ip: string) {
    const agent = headers["user-agent"] ?? "";
    if (!agent || robots.test(agent) || one(headers["sec-gpc"]) === "1" || one(headers.dnt) === "1" || isUncounted(headers)) return;
    return scrambled(`${one(headers["cf-connecting-ip"]) ?? ip} ${agent}`);
  }

  const timer = setInterval(() => void turnPage().then(saveSoon), 60_000);
  timer.unref();

  return {
    async visit({ path, from }: Visit, headers: IncomingHttpHeaders, ip: string) {
      const visitor = visitorOf(headers, ip);
      if (!visitor) return;
      const there = await isPage(path);
      await turnPage();
      const address = scrambled(one(headers["cf-connecting-ip"]) ?? ip);
      if (!there) {
        const tries = strays.get(address) ?? 0;
        if (tries >= mostLost || strays.size >= mostSeen || !/^\/[\w./-]{1,80}$/.test(path)) return;
        strays.set(address, tries + 1);
        add(count.lost, path);
        changed = true;
        return;
      }
      const views = seen.get(visitor) ?? 0;
      if (views >= mostEach) return;
      if (!views) {
        const people = behind.get(address) ?? 0;
        if (people >= mostBehindOne || seen.size >= mostSeen) return;
        behind.set(address, people + 1);
      }
      seen.set(visitor, views + 1);
      const french = path === "/fr" || path.startsWith("/fr/");
      count.views += 1;
      add(count.pages, french ? path.slice(3) || "/" : path);
      add(count.hours, aucklandHour.format(now()));
      if (!views) {
        count.visitors += 1;
        const country = one(headers["cf-ipcountry"]);
        add(count.countries, country && /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : "unknown");
        add(count.on, phones.test(headers["user-agent"]!) ? "phone" : "computer");
        add(count.devices, deviceOf(headers["user-agent"]));
        add(count.browsers, browserOf(headers["user-agent"]));
        add(count.languages, french ? "fr" : "en");
      }
      // Only which site it was. The whole address could say more about somebody than they meant to.
      const site = from && URL.canParse(from) ? new URL(from) : undefined;
      if (site && /^https?:$/.test(site.protocol) && site.host !== ourHost && /^[a-z0-9.-]{3,80}$/.test(site.hostname)) add(count.from, site.hostname.replace(/^www\./, ""));
      changed = true;
    },

    async download(slug: string, system: System | undefined, headers: IncomingHttpHeaders, ip: string) {
      if (!visitorOf(headers, ip)) return;
      await turnPage();
      add(count.downloads, `${slug} ${system ?? "page"}`);
      changed = true;
    },

    /** The last so many days, oldest first, with the empty ones since the counting started. */
    async days(most: number): Promise<Day[]> {
      await turnPage();
      const there = new Set(await readdir(folder));
      const days = Array.from({ length: most }, (_, back) => {
        const date = new Date(`${count.day}T12:00:00Z`);
        date.setUTCDate(date.getUTCDate() - back);
        return date.toISOString().slice(0, 10);
      }).reverse();
      const oldest = [...there].filter((name) => /^\d{4}-\d\d-\d\d\.json$/.test(name)).sort()[0]?.slice(0, 10) ?? count.day;
      const first = days.findIndex((day) => day >= oldest || day === count.day);
      return Promise.all(days.slice(first).map((day) => (day === count.day ? structuredClone(count) : there.has(`${day}.json`) ? read(day) : empty(day))));
    },

    async close() {
      clearInterval(timer);
      await saveSoon();
    },
  };
}

export type Visits = Awaited<ReturnType<typeof openVisits>>;

/** Adds days up. People who came on two days count twice, because nobody is remembered overnight. */
export function total(days: Day[]) {
  const sum = (pick: (day: Day) => Counts) => {
    const all: Counts = Object.create(null);
    for (const day of days) for (const [name, count] of Object.entries(pick(day))) all[name] = (all[name] ?? 0) + count;
    return Object.fromEntries(Object.entries(all).sort(([a, x], [b, y]) => y - x || a.localeCompare(b)));
  };
  return {
    views: days.reduce((all, { views }) => all + views, 0),
    visitors: days.reduce((all, { visitors }) => all + visitors, 0),
    pages: sum(({ pages }) => pages),
    hours: sum(({ hours }) => hours),
    from: sum(({ from }) => from),
    countries: sum(({ countries }) => countries),
    on: sum(({ on }) => on),
    devices: sum(({ devices }) => devices),
    browsers: sum(({ browsers }) => browsers),
    languages: sum(({ languages }) => languages),
    downloads: sum(({ downloads }) => downloads),
    lost: sum(({ lost }) => lost),
  };
}
