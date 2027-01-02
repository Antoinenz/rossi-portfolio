// Puts the parts together: the projects, the pages made from them, and a server for each side.
import { access, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { writePages } from "../scripts/pages.mjs";
import { adminServer } from "./admin.ts";
import { openAuth } from "./auth.ts";
import { openDownloads } from "./downloads.ts";
import { openEdits } from "./edits.ts";
import { type HostedSites, openHosted } from "./hosted.ts";
import { openOutside, type Ways } from "./outside.ts";
import { openOwner } from "./owner.ts";
import { isPageOf, publicServer, type Site } from "./public.ts";
import { openStore, type Publish } from "./store.ts";
import { inTurn } from "./turn.ts";
import { openUploads } from "./uploads.ts";
import { openVisits } from "./visits.ts";

const repo = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

export type Options = {
  /** Where the projects, their history and the finished pages are kept. */
  data: string;
  /** Folder with dist and dist-ssr, as `npm run build` makes them. */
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
  /** The machines that pass on requests for /admin. Without any, everybody gets to see its sign-in. */
  proxies?: string[];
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
  proxies = [],
  ways,
}: Options) {
  const sites = join(data, "site");
  await rm(sites, { recursive: true, force: true });
  await mkdir(sites, { recursive: true });
  let site: Site;
  let hosted: HostedSites | undefined;
  let last: string | undefined;

  const oneMap = inTurn();
  /** Search engines hear about the sites of other projects too. */
  const mapSites = () => oneMap(async () => {
    const file = join(site.folder, "sitemap.xml");
    const own = (await readFile(file, "utf8")).replace(/^.*<loc>https:\/\/[^/]+\/[^/<]+\/<\/loc>.*\n/gm, "");
    const theirs = (hosted?.list() ?? []).filter(({ listed }) => listed);
    const lines = theirs.map(({ name }) => `  <url><loc>${address}/${name}/</loc></url>\n`).join("");
    await writeFile(`${file}.new`, own.replace("</urlset>", () => `${lines}</urlset>`));
    await rename(`${file}.new`, file);
    site.tags.delete("/sitemap.xml");
  });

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
      await mapSites();
      // The one before stays until the next change, for requests that are halfway.
      if (old) await rm(old, { recursive: true, force: true }).catch(console.error);
    };
  };

  const store = await openStore({ dir: data, seed, publish });
  hosted = await openHosted({
    data,
    drafts: store.drafts,
    taken: (path) => access(join(site.folder, path)).then(() => true, () => false),
    changed: mapSites,
  });
  await mapSites();
  const uploads = openUploads();
  const outside = openOutside(ways);
  const edits = openEdits(store, outside, uploads);
  const visits = await openVisits({ data, address, isPage: (path) => isPageOf(site, path) });
  const font = (await readdir(join(build, "dist/assets")).catch(() => [])).find((name) => /^plex-sans-(?!ext)[\w-]+\.woff2$/.test(name));
  const owner = openOwner({ auth: openAuth(data, address), visits, address, proxies, font: font && `/assets/${font}` });
  const visitors = publicServer(() => site, hosted.find, openDownloads(store.projects, outside), visits, owner);
  const agents = adminServer({ store, edits, uploads, hosted, visits, address, hosts: adminHosts });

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
      await visits.close();
    },
  };
}
