// Puts everything that deploy/down.html needs into the page itself, because it can't load anything.
// Usage: node scripts/down.mjs <where to>
import { readFile, writeFile } from "node:fs/promises";

const parts = {
  plex: "assets/fonts/plex-sans.woff2",
  sentient: "assets/fonts/sentient-medium-italic.woff2",
  cat: "assets/pictures/katsu-waiting.webp",
  icon: "public/favicon.svg",
};
let page = await readFile("deploy/down.html", "utf8");
for (const [name, path] of Object.entries(parts)) {
  const file = await readFile(path, "base64");
  page = page.replace(`{{${name}}}`, () => file);
}
const style = await readFile("src/components/Message/Message.css", "utf8");
await writeFile(process.argv[2], page.replace("{{style}}", () => style));
