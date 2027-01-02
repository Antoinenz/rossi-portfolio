// The page with the visits: /visits for agents and the tailnet, and rossi.nz/admin behind a sign-in (owner.ts). It has no scripts of its own.
import { type Day, total, type Visits } from "./visits.ts";

const ranges = [7, 30, 90, 365];
export const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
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
.menu{justify-self:start;max-width:100%}
.menu button{font:inherit;font-weight:500;font-size:.875rem;color:inherit;background:none;border:0;height:36px;padding:0 14px;border-radius:99px;cursor:pointer;position:relative}
.menu button::after{content:"";position:absolute;inset:-6px 0}
.menu button:hover{background:light-dark(#26214d12,#eceaf918)}
.door{max-width:360px;width:100%;margin:clamp(12px,8vh,80px) auto;display:grid;gap:24px}
.door h1{text-align:center}
form{display:grid;gap:14px;max-width:360px;margin-top:16px}
.door form{margin-top:0}
[hidden]{display:none!important}
label{display:grid;gap:6px;font-size:.875rem;font-weight:500}
input{font:inherit;font-size:1rem;color:inherit;background:var(--card);border:1px solid light-dark(#26214D80,#ECEAF980);border-radius:12px;height:48px;padding:0 14px;width:100%}
input.code{font-variant-numeric:tabular-nums;letter-spacing:.04em;text-transform:uppercase}
input::placeholder{color:var(--soft);opacity:1}
.check{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.check input{width:22px;height:22px;accent-color:var(--mark);cursor:pointer}
form button,.keys button{font:inherit;font-weight:500;height:48px;padding:0 20px;border-radius:99px;border:0;cursor:pointer;color:inherit;background:light-dark(#26214d12,#eceaf918)}
form button:hover,.keys button:hover{background:light-dark(#26214d1f,#eceaf92b)}
form .main{background:light-dark(#0054DB,#5D9BFF);color:light-dark(#fff,#0F0D1F)}
form .main:hover{background:light-dark(#0047ba,#7bafff)}
form .link{background:none;font-size:.875rem;color:var(--soft);text-decoration:underline;text-underline-offset:3px}
form .link:hover{background:none;color:var(--ink)}
button:disabled{opacity:.6;cursor:progress}
.said{font-size:.875rem;min-height:1.5em;color:light-dark(#1b6b3a,#7fd6a0)}
.door .said{text-align:center}
.said.wrong{color:light-dark(#b3261e,#ffb4ab)}
.keys{list-style:none;padding:0;margin-top:12px}
.keys li{display:grid;grid-template-columns:1fr auto;align-items:center;gap:0 16px;padding:12px 0;border-top:1px solid var(--line)}
.keys strong{display:block;font-weight:500;overflow-wrap:anywhere}
.keys form{grid-column:1/-1}
.keys li>button{height:44px;font-size:.875rem}
.tables{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:36px}
table{width:100%;border-collapse:separate;border-spacing:0 4px;table-layout:fixed}
tbody th{text-align:left;font-weight:400;position:relative;padding:4px 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
tbody th i{position:absolute;inset:0 auto 0 0;background:var(--wash);border-radius:0 4px 4px 0}
tbody th span{position:relative}
td{text-align:right;width:64px;font-variant-numeric:tabular-nums;font-weight:500}
.hide{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
`;

/** A whole page around what's in it. `font` is where the site has its own one. */
export const shell = ({ title, body, font, script }: { title: string; body: string; font?: string; script?: string }) => `<!doctype html>
<html lang="en-NZ">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>${font ? `@font-face{font-family:"IBM Plex Sans";font-weight:100 700;font-display:swap;src:url("${font}") format("woff2")}` : ""}${style}</style>${script ? `\n<script src="${script}" defer></script>` : ""}
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;

/** What goes in the shell. `at` is the address it has, for the links to other ranges. */
export async function visitsPage(visits: Visits, asked: number, at = "/visits") {
  const most = ranges.includes(asked) ? asked : 30;
  const days = await visits.days(most);
  const all = total(days);
  const links = ranges.map((days) => `<a href="${at}?days=${days}"${days === most ? ' aria-current="page"' : ""}>${days === 365 ? "1 year" : `${days} days`}</a>`).join("");
  return `<header><h1>Visits to rossi.nz</h1><nav aria-label="How far back">${links}</nav></header>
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
<p class="soft">Somebody who comes back on another day counts again, because nobody is remembered overnight. Robots, and browsers that ask not to be tracked, aren’t counted. Days are Auckland days.</p>`;
}
