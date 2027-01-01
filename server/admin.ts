// The side agents use: MCP at /mcp. There is no login, so this port stays on the LAN and the tailnet.
// Any page open in a browser there could send requests too, and that's what the checks on Host and Origin stop.
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { Edits } from "./edits.ts";
import { buildMcp } from "./mcp.ts";
import { mostBytes } from "./pictures.ts";
import type { Store } from "./store.ts";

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
async function read(request: IncomingMessage) {
  if (Number(request.headers["content-length"]) > mostBody) return null;
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of request) {
    size += part.length;
    if (size > mostBody) return null;
    parts.push(part);
  }
  return Buffer.concat(parts).toString("utf8");
}

type Parts = { store: Store; edits: Edits; address: string; hosts: string[] };

export function adminServer({ store, edits, address, hosts }: Parts) {
  const ours = new Set(["localhost", "127.0.0.1", "[::1]", ...hosts]);

  async function answer(request: IncomingMessage, response: ServerResponse) {
    const say = (status: number, text: string, headers = {}) =>
      void response.writeHead(status, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...headers }).end(text);

    if (!allowed(request.headers, ours))
      return say(403, "This address isn't on the list (ADMIN_HOSTS), or a web page on another site asked. See docs/development/projects-mcp.md");
    const path = request.url!.split("?")[0];
    if (path === "/") return say(200, "Projects of rossi.nz. The MCP server is at /mcp.");
    if (path !== "/mcp") return say(404, "not found");
    if (request.method !== "POST") return say(405, "only POST works here", { allow: "POST" });

    const text = await read(request);
    if (text === null) return say(413, `more than ${Math.floor(mostBody / 2 ** 20)} MB`, { connection: "close" });
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return say(400, "that isn't JSON");
    }

    // Nothing is kept between requests, so each one gets a server of its own.
    const server = buildMcp(store, edits, address);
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
      console.error(error);
      if (response.headersSent) response.destroy();
      else response.writeHead(500, { "content-type": "text/plain" }).end("something broke");
    });
  });
}
