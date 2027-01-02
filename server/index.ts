// Serves rossi.nz, and lets agents change its projects over MCP. See docs/development/projects-mcp.md.
import { resolve } from "node:path";
import sharp from "sharp";
import { start } from "./site.ts";

const { HOST = "127.0.0.1", PORT = "43130", ADMIN_PORT = "43131", ADMIN_HOST = HOST, ADMIN_HOSTS = "", PROXY_ADDRESSES = "" } = process.env;
const list = (text: string) => text.split(",").map((one) => one.trim()).filter(Boolean);
const { DATA_DIR = "data", BUILD_DIR = "build", SITE_URL = "https://rossi.nz" } = process.env;

// Pictures are rare, and the machine has other things to do.
sharp.concurrency(1);
sharp.cache(false);

const site = await start({
  data: resolve(DATA_DIR),
  build: resolve(BUILD_DIR),
  host: HOST,
  port: Number(PORT),
  adminHost: ADMIN_HOST,
  adminPort: Number(ADMIN_PORT),
  adminHosts: list(ADMIN_HOSTS),
  proxies: list(PROXY_ADDRESSES),
  address: SITE_URL.replace(/\/$/, ""),
});
console.log(`site on http://${HOST}:${site.port}, MCP on http://${ADMIN_HOST}:${site.adminPort}/mcp`);

for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.once(signal, () => {
    void site.close().then(() => process.exit(0));
  });
