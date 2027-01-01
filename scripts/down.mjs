// Puts the font and the icon into deploy/down.html, because that page can't load anything.
// Usage: node scripts/down.mjs <where to>
import { readFile, writeFile } from "node:fs/promises";

const base64 = (path) => readFile(path, "base64");
const page = await readFile("deploy/down.html", "utf8");
const [font, icon] = await Promise.all([base64("assets/fonts/plex-sans.woff2"), base64("public/favicon.svg")]);
await writeFile(process.argv[2], page.replace("{{font}}", () => font).replace("{{icon}}", () => icon));
