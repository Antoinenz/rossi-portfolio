// The page with the visits, on the side that only the LAN and the tailnet reach: /visits. It has no scripts.
import { type Day, total, type Visits } from "./visits.ts";

const ranges = [7, 30, 90, 365];
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const number = (value: number) => value.toLocaleString("en-NZ");
const date = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-NZ", { timeZone: "UTC", ...options }).format(new Date(`${day}T00:00:00Z`));
const countries = new Intl.DisplayNames("en-NZ", { type: "region" });
const plural = (value: number, word: string) => `${number(value)} ${word}${value === 1 ? "" : "s"}`;

const names: Record<string, string> = { unknown: "Unknown", phone: "Phone or tablet", computer: "Computer", en: "English", fr: "French", other: "Others" };
const named = (name: string) => Object.hasOwn(names, name) ? names[name]! : (/^[A-Z]{2}$/.test(name) ? (countries.of(name) ?? name) : name);

/** The top of the scale: a round number that the tallest column fits under. */
function roof(most: number) {
  const step = 10 ** Math.floor(Math.log10(Math.max(most, 1)));
  return Math.max(4, [1, 2, 4, 6, 8, 10].map((times) => times * step).find((top) => top >= most)!);
}

function chart(days: Day[]) {
  const top = roof(Math.max(...days.map(({ visitors }) => visitors)));
  const each = Math.ceil(days.length / 4);
  const columns = days
    .map(({ day, visitors, views }, index) => {
      const side = index < days.length / 4 ? " start" : index > (days.length * 3) / 4 ? " end" : "";
      const words = `${date(day, { weekday: "short", day: "numeric", month: "short" })}: ${plural(visitors, "visitor")}, ${plural(views, "page view")}`;
      const tick = (days.length - 1 - index) % each === 0 ? `<small class="${side}">${date(day, { day: "numeric", month: "short" })}</small>` : "";
      return `<li tabindex="0" aria-label="${words}"><i style="height:${(visitors / top) * 100}%"></i><span class="tip${side}">${words}</span>${tick}</li>`;
    })
    .join("");
  const lines = [1, 0.5, 0].map((at) => `<b style="bottom:${at * 100}%"><span>${number(top * at)}</span></b>`).join("");
  return `<div class="plot"><div class="lines" aria-hidden="true">${lines}</div><ol>${columns}</ol></div>`;
}

function table(title: string, counts: Record<string, number>, unit: string, empty: string) {
  const all = Object.entries(counts);
  const most = Math.max(1, ...all.map(([, count]) => count));
  const rows = all
    .slice(0, 12)
    .map(([name, count]) => `<tr><th scope="row"><i style="width:${(count / most) * 100}%"></i><span>${escape(named(name))}</span></th><td>${number(count)}</td></tr>`)
    .join("");
  const rest = all.length > 12 ? `<p class="soft">and ${number(all.length - 12)} more</p>` : "";
  return `<section><h2>${title}</h2>${
    rows ? `<table><thead class="hide"><tr><th scope="col">${title}</th><th scope="col">${unit}</th></tr></thead><tbody>${rows}</tbody></table>${rest}` : `<p class="soft">${empty}</p>`
  }</section>`;
}

const style = `
:root{color-scheme:light dark;--page:light-dark(#E1E7F0,#0F0D1F);--sheet:light-dark(#F9FBFF,#19163A);--ink:light-dark(#26214D,#ECEAF9);--soft:light-dark(#5E5A7C,#B3AFCF);--line:light-dark(#26214D1F,#ECEAF924);--mark:light-dark(#0054DB,#5D9BFF);--wash:light-dark(#0054DB1F,#5D9BFF38);--card:light-dark(#fff,#231F4B)}
*{box-sizing:border-box;margin:0}
body{background:var(--page);color:var(--ink);font:16px/1.5 "IBM Plex Sans",system-ui,sans-serif;padding:20px 12px}
main{max-width:896px;margin:auto;background:var(--sheet);border-radius:24px;padding:clamp(20px,5vw,40px);display:grid;gap:36px}
h1{font-size:2rem;font-weight:600;letter-spacing:-.025em;line-height:1.2}
h2{font-size:1.125rem;font-weight:600;letter-spacing:-.015em;margin-bottom:10px}
.soft{color:var(--soft);font-size:.875rem}
header{display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:center}
nav{display:flex;background:var(--card);border-radius:99px;padding:6px;box-shadow:0 2px 10px #26214d1f}
nav a{color:inherit;text-decoration:none;font-weight:500;font-size:.875rem;height:36px;padding:0 14px;display:grid;place-items:center;border-radius:99px;position:relative}
nav a::after{content:"";position:absolute;inset:-6px 0}
nav a:hover,nav a[aria-current]{background:light-dark(#26214d12,#eceaf918)}
:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
.sums{display:flex;gap:48px}
.sums p{font-size:.875rem;color:var(--soft)}
.sums strong{display:block;font-size:2.5rem;font-weight:600;line-height:1.1;letter-spacing:-.025em;color:var(--ink)}
.plot{position:relative;height:220px;margin:12px 0 28px 36px}
.lines b{position:absolute;left:0;right:0;border-top:1px solid var(--line)}
.lines span{position:absolute;right:100%;margin-right:8px;transform:translateY(-50%);font-weight:400;font-size:.75rem;color:var(--soft)}
ol{list-style:none;padding:0;display:flex;height:100%;position:relative}
ol li{flex:1;min-width:0;height:100%;display:flex;align-items:end;justify-content:center;position:relative;padding:0 1px}
ol i{display:block;width:100%;max-width:24px;background:var(--mark);border-radius:4px 4px 0 0}
ol li:hover{background:var(--wash)}
ol small{position:absolute;top:100%;margin-top:6px;white-space:nowrap;font-size:.75rem;color:var(--soft)}
ol small.start{left:0}ol small.end{right:0}
.tip{display:none;position:absolute;bottom:100%;z-index:1;white-space:nowrap;background:var(--ink);color:var(--sheet);border-radius:8px;padding:6px 10px;font-size:.8125rem;pointer-events:none}
.tip.start{left:0}.tip.end{right:0}
li:hover .tip,li:focus .tip{display:block}
.tables{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:36px}
table{width:100%;border-collapse:separate;border-spacing:0 4px;table-layout:fixed}
tbody th{text-align:left;font-weight:400;position:relative;padding:4px 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
tbody th i{position:absolute;inset:0 auto 0 0;background:var(--wash);border-radius:0 4px 4px 0}
tbody th span{position:relative}
td{text-align:right;width:64px;font-variant-numeric:tabular-nums;font-weight:500}
.hide{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
`;

export async function visitsPage(visits: Visits, asked: number) {
  const most = ranges.includes(asked) ? asked : 30;
  const days = await visits.days(most);
  const all = total(days);
  const links = ranges.map((days) => `<a href="/visits?days=${days}"${days === most ? ' aria-current="page"' : ""}>${days === 365 ? "1 year" : `${days} days`}</a>`).join("");
  return `<!doctype html>
<html lang="en-NZ">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Visits to rossi.nz</title>
<style>${style}</style>
</head>
<body>
<main>
<header><h1>Visits to rossi.nz</h1><nav aria-label="How far back">${links}</nav></header>
<div class="sums"><p><strong>${number(all.visitors)}</strong>${all.visitors === 1 ? "visitor" : "visitors"}</p><p><strong>${number(all.views)}</strong>${all.views === 1 ? "page view" : "page views"}</p></div>
<section><h2>Visitors each day</h2>${chart(days)}</section>
<div class="tables">
${table("Pages", all.pages, "Views", "No page was opened yet.")}
${table("Came from a link on", all.from, "Visits", "Nobody followed a link from another site yet.")}
${table("Countries", all.countries, "Visitors", "Nobody yet.")}
${table("Downloads", all.downloads, "Times", "Nothing was downloaded yet.")}
${table("Seen on", all.on, "Visitors", "Nobody yet.")}
${table("First page in", all.languages, "Visitors", "Nobody yet.")}
</div>
<p class="soft">Somebody who comes back on another day counts again, because nobody is remembered overnight. Robots, and browsers that ask not to be tracked, aren’t counted. Days are Auckland days.</p>
</main>
</body>
</html>
`;
}
