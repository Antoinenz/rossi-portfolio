// What the admin pages are made of. They're plain HTML, in the colours and the font of the site.
export const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
export const number = (value: number) => value.toLocaleString("en-NZ");
export const plural = (value: number, word: string) => `${number(value)} ${word}${value === 1 ? "" : "s"}`;
export const dayText = (day: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Intl.DateTimeFormat("en-NZ", { timeZone: "UTC", ...options }).format(new Date(`${day}T00:00:00Z`));

const aucklandDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" });
const aucklandTime = new Intl.DateTimeFormat("en-NZ", { hour: "numeric", minute: "2-digit", timeZone: "Pacific/Auckland" });
/** "today", "yesterday" or "3 Jan", and the year when it's another one. */
export function dayOf(at: string | number, now = Date.now()) {
  const day = aucklandDay.format(new Date(at));
  const today = aucklandDay.format(now);
  const yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  if (day === today) return "today";
  if (day === yesterday) return "yesterday";
  return dayText(day, { day: "numeric", month: "short", ...(day.slice(0, 4) !== today.slice(0, 4) && { year: "numeric" }) });
}
/** "today at 1:05 pm" */
export const momentOf = (at: string | number) => `${dayOf(at)} at ${timeOf(at)}`;
export const timeOf = (at: string | number) => aucklandTime.format(new Date(at));
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
export function sizeOf(bytes: number) {
  const [value, unit] = bytes >= 1e9 ? [bytes / 1e9, "GB"] : bytes >= 1e6 ? [bytes / 1e6, "MB"] : [bytes / 1e3, "kB"];
  return `${value.toLocaleString("en-NZ", { maximumFractionDigits: value < 10 ? 1 : 0 })} ${unit}`;
}

/** The top of the scale: a round number that the tallest column fits under. */
function roof(most: number) {
  const step = 10 ** Math.floor(Math.log10(Math.max(most, 1)));
  return Math.max(4, [1, 2, 4, 6, 8, 10].map((times) => times * step).find((top) => top >= most)!);
}

/** One column. `words` are for the card that shows up over it, and `tick` goes under it. */
export type Column = { value: number; words: string; tick?: string };
export function chart(columns: Column[], about: string) {
  const top = roof(Math.max(...columns.map(({ value }) => value)));
  const bars = columns
    .map(({ value, words, tick }, index) => {
      const side = index < columns.length / 4 ? " start" : index > (columns.length * 3) / 4 ? " end" : "";
      const edge = index === 0 ? "start" : index === columns.length - 1 ? "end" : "";
      return `<li tabindex="-1"><i style="height:${(value / top) * 100}%"></i><span class="tip${side}">${words}</span>${tick ? `<small class="${edge}">${tick}</small>` : ""}</li>`;
    })
    .join("");
  const lines = [1, 0.5, 0].map((at) => `<b style="bottom:${at * 100}%"><span>${number(top * at)}</span></b>`).join("");
  return `<div class="plot" role="img" aria-label="${about}"><div class="lines">${lines}</div><ol>${bars}</ol></div>`;
}

/** One line of a table. `name` is HTML. */
export type Line = { name: string; value: number };
const shown = 10;
export function table(title: string, lines: Line[], unit: string, empty: string) {
  const most = Math.max(1, ...lines.map(({ value }) => value));
  const rows = (some: Line[]) =>
    `<table class="bars"><colgroup><col><col class="count"></colgroup><thead class="hide"><tr><th scope="col">${title}</th><th scope="col">${unit}</th></tr></thead><tbody>${some
      .map(({ name, value }) => `<tr><th scope="row"><i style="width:${(value / most) * 100}%"></i><span>${name}</span></th><td>${number(value)}</td></tr>`)
      .join("")}</tbody></table>`;
  const rest = lines.slice(shown);
  return `<section><h2>${title}</h2>${
    lines.length ? rows(lines.slice(0, shown)) + (rest.length ? `<details><summary>${number(rest.length)} more</summary>${rows(rest)}</details>` : "") : `<p class="soft">${empty}</p>`
  }</section>`;
}

/** Big numbers next to each other. */
export type Sum = { value: string; what: string; more?: string };
export const sums = (all: Sum[]) =>
  `<dl class="sums">${all.map(({ value, what, more }) => `<div><dt>${what}</dt><dd><strong>${value}</strong>${more ? `<span class="soft">${more}</span>` : ""}</dd></div>`).join("")}</dl>`;

/** Names with what there is to say about them. Both are HTML. */
export const facts = (all: [string, string][]) => `<dl class="facts">${all.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join("")}</dl>`;

/** Links that pick one of a few. */
export const pick = (label: string, all: { text: string; href: string; on: boolean }[]) =>
  `<nav class="pick" aria-label="${label}">${all.map(({ text, href, on }) => `<a href="${escape(href)}"${on ? ' aria-current="true"' : ""}>${text}</a>`).join("")}</nav>`;

const style = `
:root{color-scheme:light dark;--page:light-dark(#E1E7F0,#0F0D1F);--sheet:light-dark(#F9FBFF,#19163A);--ink:light-dark(#26214D,#ECEAF9);--soft:light-dark(#5E5A7C,#B3AFCF);--line:light-dark(#26214D1F,#ECEAF924);--mark:light-dark(#0054DB,#5D9BFF);--wash:light-dark(#0054DB1F,#5D9BFF38);--card:light-dark(#fff,#231F4B);--quiet:light-dark(#26214d12,#eceaf918);--quiet-more:light-dark(#26214d1f,#eceaf92b);--good:light-dark(#1b6b3a,#7fd6a0);--bad:light-dark(#b3261e,#ffb4ab)}
*{box-sizing:border-box;margin:0}
body{background:var(--page);color:var(--ink);font:16px/1.5 "IBM Plex Sans",system-ui,sans-serif;padding:20px 12px}
main{max-width:896px;margin:auto;background:var(--sheet);border-radius:24px;padding:clamp(20px,5vw,40px);display:grid;grid-template-columns:minmax(0,1fr);gap:40px}
a{color:inherit;text-underline-offset:3px;text-decoration-color:var(--soft)}
a:hover{text-decoration-color:currentColor}
h1{font-size:2rem;font-weight:600;letter-spacing:-.025em;line-height:1.2}
h2{font-size:1.125rem;font-weight:600;letter-spacing:-.015em;margin-bottom:10px}
p{max-width:65ch;text-wrap:pretty}
ul,ol{list-style:none;padding:0}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
.soft{color:var(--soft);font-size:.875rem}
.hide{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
[hidden]{display:none}
:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
button:disabled{opacity:.6;cursor:progress}
summary{cursor:pointer;color:var(--soft);font-size:.875rem;padding:10px 0;width:fit-content}
summary:hover{color:var(--ink)}

.head{display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:center}
.head .soft{margin-top:4px}
.head+.list{margin-top:12px}
.head h2{margin:0}
.pick{display:flex;background:var(--card);border-radius:99px;padding:6px;box-shadow:0 2px 10px #26214d1f}
.pick a{text-decoration:none;font-weight:500;font-size:.875rem;height:36px;padding:0 14px;display:grid;place-items:center;border-radius:99px;position:relative;white-space:nowrap}
.pick a::after{content:"";position:absolute;inset:-6px 0}
.pick a:hover,.pick a[aria-current],.menu a:hover,.menu a[aria-current],.menu button:hover{background:var(--quiet)}
.menu{display:grid;gap:12px}
.menu>div{display:flex;justify-content:space-between;align-items:center;font-size:.875rem}
.menu>div a,.menu button{font-size:.875rem;font-weight:500;height:44px;padding:0 14px;margin:0 -14px;border-radius:99px;display:inline-flex;align-items:center;text-decoration:none}
.menu>div a{font-weight:600}
.menu ul{display:flex;background:var(--card);border-radius:24px;padding:6px;box-shadow:0 2px 10px #26214d1f}
.menu li{flex:1}
.menu li a{font-size:.875rem;font-weight:500;height:36px;padding:0 10px;display:grid;place-items:center;border-radius:18px;text-decoration:none;position:relative}
.menu li a::after{content:"";position:absolute;inset:-6px 0}
@media (max-width:639px){.menu ul{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}.menu li a{height:44px}.menu li a::after{content:none}.pick{width:100%}.pick a{flex:1;padding:0 6px}}

.sums{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:24px 32px}
.sums div{display:flex;flex-direction:column}
.sums dt{font-size:.875rem;color:var(--soft)}
.sums dd{margin:0}
.sums strong{display:block;font-size:2.25rem;font-weight:600;line-height:1.2;letter-spacing:-.025em}
.facts{display:grid;grid-template-columns:minmax(0,1fr)}
.facts div{display:grid;grid-template-columns:minmax(110px,200px) minmax(0,1fr);gap:16px;padding:10px 0;border-top:1px solid var(--line)}
.facts dt{color:var(--soft)}
.facts dd{margin:0;overflow-wrap:anywhere}
@media (max-width:639px){.sums{grid-template-columns:1fr 1fr;gap:24px 16px}.sums strong{font-size:1.875rem}.facts div{grid-template-columns:110px minmax(0,1fr)}}
.plot{position:relative;height:220px;margin:16px 0 28px 36px}
.lines b{position:absolute;left:0;right:0;border-top:1px solid var(--line)}
.lines span{position:absolute;right:100%;margin-right:8px;transform:translateY(-50%);font-weight:400;font-size:.75rem;color:var(--soft)}
.plot ol{display:flex;height:100%;position:relative}
.plot li{flex:1;min-width:0;height:100%;display:flex;align-items:end;justify-content:center;position:relative;padding:0 1px;outline:0}
.plot i{display:block;width:100%;max-width:24px;background:var(--mark);border-radius:4px 4px 0 0}
.plot li:hover,.plot li:focus{background:var(--wash)}
.plot small{position:absolute;top:100%;margin-top:6px;white-space:nowrap;font-size:.75rem;color:var(--soft)}
.plot small.start{left:0}.plot small.end{right:0}
.tip{display:none;position:absolute;bottom:100%;z-index:1;white-space:nowrap;background:var(--ink);color:var(--sheet);border-radius:8px;padding:6px 10px;font-size:.8125rem;pointer-events:none}
.tip.start{left:0}.tip.end{right:0}
li:hover>.tip,li:focus>.tip{display:block}
.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:40px}
table{width:100%;border-collapse:separate;border-spacing:0 4px}
.bars{table-layout:fixed}
.bars tbody th{text-align:left;font-weight:400;position:relative;padding:4px 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bars tbody th i{position:absolute;inset:0 auto 0 0;background:var(--wash);border-radius:0 4px 4px 0}
.bars tbody th span{position:relative}
.bars a::after{content:"";position:absolute;inset:-8px 0}
td{text-align:right;font-variant-numeric:tabular-nums;font-weight:500}
.bars .count{width:64px}
@media (pointer:coarse){.bars tbody th{padding-block:10px}}

.list>li{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.list>li>div{flex:1;min-width:0;overflow-wrap:anywhere}
.list strong{font-weight:500}
.list .soft{display:block}
.list time{flex:none;text-align:right}
.icon{width:36px;height:36px;border-radius:22%;flex:none;display:grid;place-items:center;color:#fff;font-weight:600;background:#26214D}
.grid{border-collapse:collapse}
.grid th,.grid td{border-top:1px solid var(--line);padding:10px 0 10px 16px;text-align:right}
.grid thead th{border:0;color:var(--soft);font-size:.875rem;font-weight:400;padding-top:0}
.grid th:first-child{text-align:left;padding-left:0;font-weight:500;width:100%}
.grid tbody th{overflow-wrap:anywhere}
.grid tbody th a{display:flex;align-items:center;gap:12px;min-height:44px;text-decoration:none}
.grid tbody th a:hover{text-decoration:underline}
.grid .soft{display:block;font-weight:400}
.grid .wide{white-space:nowrap;font-weight:400}
@media (max-width:639px){.grid .wide{display:none}.grid th,.grid td{padding-left:10px}}
.tag{display:inline-block;font-size:.75rem;font-weight:500;padding:2px 8px;border-radius:6px;background:var(--wash);margin-left:8px;vertical-align:1px}

.door{max-width:360px;width:100%;margin:clamp(12px,8vh,80px) auto;display:grid;gap:24px}
.door h1{text-align:center}
form{display:grid;gap:14px}
label{display:grid;gap:6px;font-size:.875rem;font-weight:500}
input{font:inherit;font-size:1rem;color:inherit;background:var(--card);border:1px solid light-dark(#26214D80,#ECEAF980);border-radius:12px;height:48px;padding:0 14px;width:100%}
input.code{font-variant-numeric:tabular-nums;letter-spacing:.04em;text-transform:uppercase}
input::placeholder{color:var(--soft);opacity:1}
.check{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.check input{width:22px;height:22px;accent-color:var(--mark);cursor:pointer}
.button{font-weight:500;height:44px;padding:0 18px;border-radius:99px;background:var(--quiet);font-size:.875rem;flex:none}
.button:hover{background:var(--quiet-more)}
form .button{height:48px;font-size:1rem}
.button.main{background:var(--mark);color:light-dark(#fff,#0F0D1F)}
.button.main:hover{background:light-dark(#0047ba,#7bafff)}
.button.danger{background:var(--bad);color:light-dark(#fff,#2b0906)}
.button.danger:hover{background:light-dark(#8f1d17,#ffcdc7)}
.link{min-height:44px;font-size:.875rem;color:var(--soft);text-decoration:underline;text-underline-offset:3px}
.link:hover{color:var(--ink)}
.said{font-size:.875rem;color:var(--bad)}
.said:empty{display:none}
.said.done{color:var(--good);font-size:1rem}
.door .said{text-align:center}
.part{display:grid;grid-template-columns:minmax(0,1fr);gap:4px}
.part h2{margin:0}
.part .list{margin-top:12px}
.part .list+.button{justify-self:start;margin-top:8px}
dialog{border:0;border-radius:24px;padding:24px;width:min(400px,calc(100vw - 24px));margin:auto;background:var(--sheet);color:var(--ink);box-shadow:0 20px 60px #0f0d1f59}
dialog::backdrop{background:#0f0d1f80}
dialog h2{font-size:1.375rem;margin-bottom:6px}
dialog form{margin-top:16px}
.both{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}
.switch{width:52px;height:32px;border-radius:99px;background:light-dark(#26214D80,#ECEAF966);position:relative;flex:none;transition:background .15s}
.switch::before{content:"";position:absolute;inset:-6px}
.switch::after{content:"";position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#fff;transition:translate .15s}
.switch[aria-checked=true]{background:light-dark(#0054DB,#2f6fe0)}
.switch[aria-checked=true]::after{translate:20px}
@media (prefers-reduced-motion:reduce){.switch,.switch::after{transition:none}}
`;

/** A whole page around what's in it. `font` is where the site has its own one. */
export const shell = ({ title, body, font, icons = "", script }: { title: string; body: string; font?: string; icons?: string; script?: string }) => `<!doctype html>
<html lang="en-NZ">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
${icons}
<style>${font ? `@font-face{font-family:"IBM Plex Sans";font-weight:100 700;font-display:swap;src:url("${font}") format("woff2")}` : ""}${style}</style>${script ? `\n<script src="${script}" defer></script>` : ""}
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;
