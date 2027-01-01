// Puts the parts together: the projects, the pages made from them, and a server for each side.
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { writePages } from "../scripts/pages.mjs";
import { adminServer } from "./admin.ts";
import { openEdits } from "./edits.ts";
import { openOutside, type Ways } from "./outside.ts";
import { publicServer, type Site } from "./public.ts";
import { openStore, type Publish } from "./store.ts";
import { openUploads } from "./uploads.ts";

const repo = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

export type Options = {
  /** Where the projects, their history and the finished pages are kept. */
  data: string;
  /** Folder with dist and dist-ssr, as `npm run build:site` makes them. */
  build?: string;
  /** What a data folder that's still empty starts with. */
  seed?: string;
  host?: string;
  port?: number;
  adminHost?: string;
  adminPort?: number;
  /** Names and addresses the admin side is opened with, besides localhost. */
  adminHosts?: string[];
  /** Where visitors find the site, for the addresses in answers. */
  address?: string;
  ways?: Ways;
};

const listen = (server: Server, port: number, host: string) =>
  new Promise<number>((done, failed) => {
    server.once("error", failed);
    server.listen(port, host, () => done((server.address() as AddressInfo).port));
  });

export async function start({
  data,
  build = repo("build"),
  seed = repo("projects"),
  host = "127.0.0.1",
  port = 43130,
  adminHost = host,
  adminPort = 43131,
  adminHosts = [],
  address = "https://rossi.nz",
  ways,
}: Options) {
  const sites = join(data, "site");
  await rm(sites, { recursive: true, force: true });
  await mkdir(sites, { recursive: true });
  let site: Site;
  let last: string | undefined;

  const publish: Publish = async (version) => {
    const folder = await mkdtemp(join(sites, "site-"));
    try {
      await writePages({ build, data: version, to: folder });
    } catch (error) {
      await rm(folder, { recursive: true, force: true });
      throw error;
    }
    return async () => {
      const old = last;
      last = site?.folder;
      site = { folder, tags: new Map() };
      // The one before stays until the next change, for requests that are halfway.
      if (old) await rm(old, { recursive: true, force: true }).catch(console.error);
    };
  };

  const store = await openStore({ dir: data, seed, publish });
  const uploads = openUploads();
  const edits = openEdits(store, openOutside(ways), uploads);
  const visitors = publicServer(() => site);
  const agents = adminServer({ store, edits, uploads, address, hosts: adminHosts });

  return {
    port: await listen(visitors, port, host),
    adminPort: await listen(agents, adminPort, adminHost),
    /** Lets answers and changes that are under way finish first. */
    async close() {
      const servers = [visitors, agents];
      const closed = servers.map((server) => new Promise((done) => server.close(done)));
      // A connection that was still busy a moment ago would otherwise stay open for seconds.
      const sweep = setInterval(() => servers.forEach((server) => server.closeIdleConnections()), 50);
      const late = setTimeout(() => servers.forEach((server) => server.closeAllConnections()), 3000);
      await Promise.all([...closed, store.settled()]);
      clearInterval(sweep);
      clearTimeout(late);
    },
  };
}
