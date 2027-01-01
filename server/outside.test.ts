import { createServer, request, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, expect, test } from "vitest";
import { isPublic, openOutside, type Ways } from "./outside.ts";

const names: Record<string, string[]> = {
  "pictures.example": ["93.184.216.34"],
  "github.com": ["140.82.112.3"],
  "router.example": ["192.168.1.1"],
  "half.example": ["93.184.216.34", "10.0.0.5"],
};

const answers: RequestListener = (asked, answer) => {
  const sendOn = (location: string) => answer.writeHead(302, { location }).end();
  const path = asked.url!;
  if (path === "/small") return answer.end("picture");
  if (path === "/big") return answer.end("x".repeat(3000));
  if (path === "/stream") {
    // No length given, so only counting notices.
    for (let i = 0; i < 30; i++) answer.write("x".repeat(100));
    return answer.end();
  }
  if (path === "/slow") return;
  if (path === "/on") return sendOn("/small");
  if (path === "/to-router") return sendOn("https://router.example/admin");
  if (path === "/to-loopback") return sendOn("https://127.0.0.1/");
  if (path === "/to-http") return sendOn("http://pictures.example/small");
  if (path === "/round") return sendOn("/round");
  if (path === "/app") return sendOn("/login?next=/app");
  if (path.startsWith("/login")) return answer.end("who are you");
  answer.writeHead(404).end();
};

let server: Server;
let asked: { host: string; to: string }[] = [];
const outside = openOutside({
  find: async (host) => names[host] ?? [],
  ask: ((url: URL, options: { lookup: Function; signal: AbortSignal }, done: () => void) => {
    options.lookup(url.hostname, {}, (_: null, to: string) => asked.push({ host: url.hostname, to }));
    const { port } = server.address() as AddressInfo;
    return request({ host: "127.0.0.1", port, path: url.pathname + url.search, signal: options.signal }, done);
  }) as unknown as Ways["ask"],
});

beforeAll(() => new Promise<void>((done) => (server = createServer(answers)).listen(0, "127.0.0.1", done)));
afterAll(() => {
  server.closeAllConnections();
  server.close();
});

test.each(["8.8.8.8", "93.184.216.34", "172.32.0.1", "100.128.0.1"])("%s is public", (ip) => expect(isPublic(ip)).toBe(true));
test.each([
  ...["127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.50", "100.101.102.103", "169.254.169.254", "0.0.0.0", "224.0.0.1"],
  ...["255.255.255.255", "::1", "::ffff:127.0.0.1", "fd00::1", "fe80::1", "2001:4860:4860::8888", "nonsense"],
])("%s is not", (ip) => expect(isPublic(ip)).toBe(false));

test("gets a file, also after being sent on", async () => {
  asked = [];
  expect(String(await outside.file("https://pictures.example/on", 100))).toBe("picture");
  // Connects to the address that was checked, whatever the name means by then.
  expect(asked).toEqual([
    { host: "pictures.example", to: "93.184.216.34" },
    { host: "pictures.example", to: "93.184.216.34" },
  ]);
});

test.each([
  ["https://router.example/", /private network/],
  ["https://half.example/", /private network/],
  ["https://127.0.0.1/", /private network/],
  ["https://2130706433/", /private network/],
  ["https://0x7f.1/", /private network/],
  ["https://[::1]/", /private network/],
  ["https://pictures.example:8443/", /port of its own/],
  ["http://pictures.example/small", /isn't https/],
  ["https://nowhere.example/", /no server called/],
])("never asks %s", async (from, message) => {
  asked = [];
  await expect(outside.file(from, 1000)).rejects.toThrow(message);
  expect(asked).toEqual([]);
});

test.each([
  ["/to-router", /router\.example is on a private network/],
  ["/to-loopback", /127\.0\.0\.1 is on a private network/],
  ["/to-http", /isn't https/],
  ["/round", /keeps sending on/],
  ["/nope", /answered 404/],
  ["/big", /bigger than/],
  ["/stream", /bigger than/],
])("gives up on %s", async (path, message) => {
  await expect(outside.file(`https://pictures.example${path}`, 1000)).rejects.toThrow(message);
});

test("doesn't wait forever", async () => {
  await expect(outside.file("https://pictures.example/slow", 1000, 0.2)).rejects.toThrow(/took longer than/);
});

test("warns about links that visitors can't open", async () => {
  const warnings = await outside.check(
    ["/small", "/app", "/nope", "/slow"].map((path) => `https://pictures.example${path}`).concat("https://github.com/Antoinenz/secret", "https://router.example/"),
    0.5,
  );
  expect(warnings).toEqual([
    expect.stringMatching(/\/app asks visitors to sign in/),
    expect.stringMatching(/\/nope answers 404/),
    expect.stringMatching(/\/slow couldn't be opened: no answer/),
    expect.stringMatching(/secret answers 404 to visitors\. The repo is private/),
    expect.stringMatching(/router\.example\/ couldn't be opened: .*private network/),
  ]);
});
