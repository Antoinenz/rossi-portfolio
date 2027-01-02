// The side agents use: MCP at /mcp, /upload for pictures, and /sites/<name> for whole sites. There is no login, so this port stays on the LAN and the tailnet.
// Any page open in a browser there could send requests too, and that's what the checks on Host and Origin stop.
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { Edits } from "./edits.ts";
import { Refused } from "./check.ts";
import type { HostedSites } from "./hosted.ts";
import { buildMcp } from "./mcp.ts";
import { mostBytes } from "./pictures.ts";
import type { Store } from "./store.ts";
import type { Uploads } from "./uploads.ts";
import type { Visits } from "./visits.ts";
import { shell } from "./page-parts.ts";
import { visitsPage } from "./visits-page.ts";

// A picture as base64 is a third bigger than the file.
const mostBody = Math.ceil((mostBytes * 4) / 3) + 100_000;

const hostOf = (header = "") => (URL.canParse(`http://${header}`) ? new URL(`http://${header}`) : null);

/** The host has to be one of ours, and a browser may only ask from this very address. */
export function allowed({ host, origin }: { host?: string; origin?: string }, hosts: Set<string>) {
  const here = hostOf(host);
  if (!here || !hosts.has(here.hostname)) return false;
  return origin === undefined || [`http://${host}`, `https://${host}`].includes(origin);
}

/** What was sent, or null when it's too much. */
async function read(request: IncomingMessage, most: number) {
  if (Number(request.headers["content-length"]) > most) return null;
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of request) {
    size += part.length;
    if (size > most) return null;
    parts.push(part);
  }
  return Buffer.concat(parts);
}

type Parts = { store: Store; edits: Edits; uploads: Uploads; hosted: HostedSites; visits: Visits; address: string; hosts: string[]; broke: (error: unknown, where: string) => void };

export function adminServer({ store, edits, uploads, hosted, visits, address, hosts, broke }: Parts) {
  const ours = new Set(["localhost", "127.0.0.1", "[::1]", ...hosts]);

  async function answer(request: IncomingMessage, response: ServerResponse) {
    const say = (status: number, text: string, headers = {}) =>
      void response.writeHead(status, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...headers }).end(text);

    if (!allowed(request.headers, ours))
      return say(403, "This address isn't on the list (ADMIN_HOSTS), or a web page on another site asked. See docs/development/projects-mcp.md");
    const [path, query] = request.url!.split("?");
    if (path === "/") return say(200, "Projects of rossi.nz. The MCP server is at /mcp. Whole sites go to /sites/<name>. Who came by is at /visits.");
    if (path === "/visits") {
      if (request.method !== "GET" && request.method !== "HEAD") return say(405, "only GET and HEAD work here", { allow: "GET, HEAD" });
      const body = await visitsPage(visits, new URLSearchParams(query));
      return say(200, shell({ title: "Visits to rossi.nz", body }), { "content-type": "text/html; charset=utf-8" });
    }
    if (path === "/upload") {
      if (request.method !== "POST" && request.method !== "PUT") return say(405, "only POST and PUT work here", { allow: "POST, PUT" });
      const bytes = await read(request, mostBytes);
      if (!bytes) return say(413, `bigger than ${mostBytes / 2 ** 20} MB, make the picture smaller first\n`, { connection: "close" });
      if (!bytes.length) return say(400, "nothing came in, is the file's path right?\n");
      return say(200, `upload: ${uploads.keep(bytes)}\nGive this to add_picture within an hour.\n`);
    }
    const [, name] = path!.match(/^\/sites\/([^/]+)\/?$/) ?? [];
    if (name) {
      if (request.method !== "PUT") return say(405, "send the site with PUT, as a .tar.gz", { allow: "PUT" });
      try {
        const { about, warnings } = await hosted.put(name, request);
        return say(200, [
          `${address}/${name}/ is on the site now, upload ${about.number} with ${about.files} files.`,
          ...warnings.map((warning) => `Warning: ${warning}`),
          "",
        ].join("\n"));
      } catch (error) {
        if (!(error instanceof Refused)) throw error;
        return say(400, `Nothing was changed.\n${error.message}\n`, { connection: "close" });
      }
    }
    if (path !== "/mcp") return say(404, "not found");
    if (request.method !== "POST") return say(405, "only POST works here", { allow: "POST" });

    const text = await read(request, mostBody);
    if (!text) return say(413, `more than ${Math.floor(mostBody / 2 ** 20)} MB`, { connection: "close" });
    let body: unknown;
    try {
      body = JSON.parse(text.toString("utf8"));
    } catch {
      return say(400, "that isn't JSON");
    }

    // Nothing is kept between requests, so each one gets a server of its own.
    const scheme = request.headers["x-forwarded-proto"] === "https" ? "https" : "http";
    const server = buildMcp({ store, edits, hosted, visits, address, here: `${scheme}://${request.headers.host}` });
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    response.on("close", () => {
      void transport.close();
      void server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(request, response, body);
  }

  return createServer((request, response) => {
    answer(request, response).catch((error) => {
      if (error.code === "ECONNRESET") return;
      broke(error, `${request.method} ${request.url!.split("?")[0]} on the side for agents`);
      if (response.headersSent) response.destroy();
      else response.writeHead(500, { "content-type": "text/plain" }).end("something broke");
    });
  });
}
