import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { visitsPage } from "./visits-page.ts";
import { openVisits, total } from "./visits.ts";

const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.1 Safari/605.1.15";
const phone = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/149.0.0.0 Mobile Safari/537.36";
const noon = Date.parse("2027-01-02T12:00:00+13:00");
let data: string;
let now: number;
const open = () => openVisits({ data, address: "https://rossi.nz", isPage: async (path) => path !== "/nope", now: () => now });

beforeEach(async () => {
  data = await mkdtemp(join(tmpdir(), "visits-"));
  now = noon;
});
afterEach(() => rm(data, { recursive: true, force: true }));

test("counts somebody once a day, and every page they open", async () => {
  const visits = await open();
  const headers = { "user-agent": mac, "cf-connecting-ip": "203.0.113.7", "cf-ipcountry": "NZ" };
  await visits.visit({ path: "/", from: "https://www.google.com/search?q=secret" }, headers, "10.0.0.1");
  await visits.visit({ path: "/projects" }, headers, "10.0.0.1");
  await visits.visit({ path: "/fr/projects" }, { ...headers, "user-agent": phone, "cf-ipcountry": "XX" }, "10.0.0.1");
  await visits.visit({ path: "/nope" }, headers, "10.0.0.1");
  expect(await visits.days(30)).toEqual([
    {
      day: "2027-01-02",
      views: 3,
      visitors: 2,
      pages: { "/": 1, "/projects": 2 },
      hours: { "12": 3 },
      from: { "google.com": 1 },
      countries: { NZ: 1, unknown: 1 },
      on: { computer: 1, phone: 1 },
      devices: { Mac: 1, Android: 1 },
      browsers: { Safari: 1, Chrome: 1 },
      languages: { en: 1, fr: 1 },
      downloads: {},
      lost: { "/nope": 1 },
    },
  ]);
  await visits.close();
});

test("leaves out robots and people who ask for it", async () => {
  const visits = await open();
  for (const headers of [{}, { "user-agent": "Googlebot/2.1" }, { "user-agent": mac, dnt: "1" }, { "user-agent": mac, "sec-gpc": "1" }, { "user-agent": mac, cookie: "a=b; uncounted=1" }]) {
    await visits.visit({ path: "/" }, headers, "203.0.113.7");
    await visits.download("fidget", "mac", headers, "203.0.113.7");
  }
  expect(total(await visits.days(1))).toMatchObject({ views: 0, visitors: 0, downloads: {} });
  await visits.close();
});

test("writes down totals, and nothing about who it was", async () => {
  const visits = await open();
  await visits.visit({ path: "/", from: "https://example.com/who?am=i" }, { "user-agent": mac }, "203.0.113.7");
  await visits.download("fidget", "mac", { "user-agent": mac }, "203.0.113.7");
  await visits.close();
  expect(await readdir(join(data, "visits"))).toEqual(["2027-01-02.json"]);
  const written = await readFile(join(data, "visits/2027-01-02.json"), "utf8");
  expect(written).not.toMatch(/203\.0|Mozilla|who\?am/);
  expect(JSON.parse(written)).toMatchObject({ visitors: 1, downloads: { "fidget mac": 1 } });
});

test("goes on where it was after a restart, and starts again the next day", async () => {
  const before = await open();
  await before.visit({ path: "/" }, { "user-agent": mac }, "203.0.113.7");
  await before.close();
  const after = await open();
  await after.visit({ path: "/" }, { "user-agent": phone }, "203.0.113.8");
  now += 2 * 86_400_000;
  await after.visit({ path: "/" }, { "user-agent": mac }, "203.0.113.7");
  const days = await after.days(30);
  expect(days.map(({ day, visitors }) => [day, visitors])).toEqual([["2027-01-02", 2], ["2027-01-03", 0], ["2027-01-04", 1]]);
  expect(total(days)).toMatchObject({ views: 3, visitors: 3, pages: { "/": 3 } });
  await after.close();
});

test("one script can't make up a crowd or fill the disk", async () => {
  const visits = await open();
  for (let i = 0; i < 500; i++) await visits.visit({ path: "/", from: `https://site-${i}.example` }, { "user-agent": mac }, "203.0.113.7");
  for (let i = 0; i < 400; i++) await visits.visit({ path: "/", from: `https://other-${i}.example` }, { "user-agent": mac }, `203.0.113.${i}`);
  const [day] = await visits.days(1);
  expect(day!.views).toBe(200 + 399);
  expect(Object.keys(day!.from).length).toBeLessThanOrEqual(301);
  await visits.close();
});

test("one address with a new browser each time is a house full at most", async () => {
  const visits = await open();
  for (let i = 0; i < 100; i++) await visits.visit({ path: "/" }, { "user-agent": `${mac} ${i}` }, "203.0.113.7");
  expect(total(await visits.days(1))).toMatchObject({ visitors: 60, views: 60 });
  await visits.close();
});

test("addresses that don't exist, without what somebody made up", async () => {
  const visits = await openVisits({ data, address: "https://rossi.nz", isPage: async () => false, now: () => now });
  for (const path of ["/Old-page.html", "/<script>", "/who?am=i", "nothing", `/${"a".repeat(90)}`]) await visits.visit({ path }, { "user-agent": mac }, "203.0.113.7");
  for (let i = 0; i < 50; i++) await visits.visit({ path: `/try-${i}` }, { "user-agent": `${mac} ${i}` }, "203.0.113.8");
  const { lost, visitors, views } = total(await visits.days(1));
  expect([visitors, views, lost["/Old-page.html"], Object.keys(lost).length]).toEqual([0, 0, 1, 21]);
  await visits.close();
});

test("the page shows days, weeks and one page by itself", async () => {
  const visits = await open();
  await visits.visit({ path: "/projects" }, { "user-agent": mac }, "203.0.113.7");
  now += 8 * 86_400_000;
  await visits.visit({ path: "/projects" }, { "user-agent": mac }, "203.0.113.7");
  await visits.visit({ path: "/" }, { "user-agent": mac }, "203.0.113.7");
  const page = (query: string) => visitsPage(visits, new URLSearchParams(query), "/x");
  const week = await page("days=7");
  expect(week.match(/class="tip/g)).toHaveLength(7 + 24);
  // There are nine days, and it takes fourteen to compare two weeks.
  expect(week).not.toContain("the 7 days before");
  now += 6 * 86_400_000;
  expect(await page("days=7")).toContain("2 more than in the 7 days before");
  expect(await page("days=30")).toContain("Counting started on 2 January 2027.");
  expect((await page("days=365")).match(/The week from/g)).toHaveLength(53);
  expect(await page("days=nonsense")).toContain('href="/x?days=30" aria-current="true"');
  const one = await page("days=30&page=%2Fprojects&show=views");
  expect(one).toContain("<h1>/projects</h1>");
  expect(one).toContain("67%");
  expect(await page("page=%2F%3Cb%3E")).toContain("<h1>Visits</h1>");
  await visits.close();
});

test("site names that are made up to break something", async () => {
  const visits = await open();
  const from = ["http://constructor/", "http://__proto__/", `https://${"a.".repeat(60)}example/`, "http://xn--p1ai/"];
  for (const [i, site] of from.entries()) await visits.visit({ path: "/", from: site }, { "user-agent": mac }, `203.0.113.${i}`);
  const all = total(await visits.days(1));
  expect(all.from).toEqual({ constructor: 1, "xn--p1ai": 1 });
  expect(await visitsPage(visits, new URLSearchParams())).toContain("constructor");
  await visits.close();
});
