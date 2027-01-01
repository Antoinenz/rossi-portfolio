import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: here("."),
  publicDir: here("../../public"),
  plugins: [react(), tailwindcss()],
  // It ships its React part as an ES module that Node won't load by itself.
  ssr: { noExternal: ["lightgallery"] },
  build: { target: "es2022", assetsInlineLimit: 0, outDir: here("dist"), emptyOutDir: true },
});
