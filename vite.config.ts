import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** The address of an icon, with its contents in it: /favicon.svg?v=1a2b3c4d. */
const stamped = (path: string) => `${path}?v=${createHash("sha256").update(readFileSync(here(`public${path}`))).digest("hex").slice(0, 8)}`;

/** Browsers hold on to an icon for weeks, whatever the server says. They only ask again when its address changes. */
const icons = (): Plugin => {
  let to = "";
  return {
    name: "stamped-icons",
    configResolved: ({ root, build }) => void (to = resolve(root, build.outDir)),
    transformIndexHtml: (html) =>
      html
        .replace(/(<link rel="(?:apple-touch-)?icon" href=")([^"?]+)"/g, (_, start, path) => `${start}${stamped(path)}"`)
        .replace(/(<link rel="manifest" href=")([^"?]+)"/, (_, start, path) => `${start}${path}?v=${createHash("sha256").update(manifest()).digest("hex").slice(0, 8)}"`),
    closeBundle() {
      const file = join(to, "site.webmanifest");
      if (existsSync(file)) writeFileSync(file, manifest());
    },
  };
};
const manifest = () => readFileSync(here("public/site.webmanifest"), "utf8").replace(/("src": ")([^"]+)"/g, (_, start, path) => `${start}${stamped(path)}"`);

export default defineConfig({
  root: here("."),
  publicDir: here("public"),
  plugins: [react(), tailwindcss(), icons()],
  // It ships its React part as an ES module that Node won't load by itself.
  ssr: { noExternal: ["lightgallery"] },
  build: { target: "es2022", assetsInlineLimit: 0, outDir: here("dist"), emptyOutDir: true },
});
