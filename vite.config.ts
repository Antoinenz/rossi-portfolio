import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: here("."),
  publicDir: here("../../public"),
  plugins: [react()],
  build: { target: "es2022", assetsInlineLimit: 0, outDir: here("dist"), emptyOutDir: true },
});
