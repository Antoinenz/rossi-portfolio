import { expect, test, vi } from "vitest";
import type { System } from "../src/downloads.ts";
import type { Project } from "../src/projects.ts";
import { newsFrom, openDownloads, pick, systemOf } from "./downloads.ts";

const agents = {
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36",
  linux: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36",
  ubuntu: "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0",
  pi: "Mozilla/5.0 (X11; Linux aarch64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Mobile Safari/537.36",
};

test("knows computers from phones", () => {
  expect(Object.fromEntries(Object.entries(agents).map(([name, agent]) => [name, systemOf(agent)]))).toEqual({
    mac: "mac",
    windows: "windows",
    linux: "linux",
    ubuntu: "linux",
    pi: "linux",
    iphone: undefined,
    android: undefined,
  });
  expect(systemOf()).toBeUndefined();
  expect(systemOf("curl/8.14")).toBeUndefined();
});

const files = (...names: string[]) => names.map((name) => ({ name, size: 9, href: `https://github.com/a/b/releases/download/v1/${name}` }));
// As they are called in the real releases.
const catalogr = files(
  "catalogr-0.5.2-linux-aarch64.tar.gz",
  "catalogr-0.5.2-linux-x86_64.tar.gz",
  "catalogr-0.5.2-macos-universal.dmg",
  "catalogr-0.5.2-macos-universal.zip",
  "catalogr-0.5.2-setup-windows-x86_64.exe",
  "catalogr-0.5.2-windows-x86_64.zip",
  "catalogr-server-0.5.2-linux-aarch64.tar.gz",
  "catalogr-server-0.5.2-linux-x86_64.tar.gz",
  "catalogr_0.5.2_amd64.deb",
  "catalogr_0.5.2_arm64.deb",
  "SHA256SUMS",
  "SHA256SUMS.sig",
);
const claudeometer = files(
  "Claudeometer_0.4.0_amd64.AppImage",
  "Claudeometer_0.4.0_amd64.deb",
  "Claudeometer_0.4.0_universal.dmg",
  "Claudeometer_0.4.0_x64-setup.exe",
  "Claudeometer-0.4.0-1.x86_64.rpm",
  "claudeometer-service-linux-x86_64",
  "claudeometer-service-windows-x86_64.exe",
);

test.each([
  ["mac", "mac", catalogr, "catalogr-0.5.2-macos-universal.dmg"],
  ["windows", "windows", catalogr, "catalogr-0.5.2-setup-windows-x86_64.exe"],
  ["linux", "linux", catalogr, "catalogr-0.5.2-linux-x86_64.tar.gz"],
  ["ubuntu", "linux", catalogr, "catalogr_0.5.2_amd64.deb"],
  ["pi", "linux", catalogr, "catalogr-0.5.2-linux-aarch64.tar.gz"],
  ["mac", "mac", claudeometer, "Claudeometer_0.4.0_universal.dmg"],
  ["windows", "windows", claudeometer, "Claudeometer_0.4.0_x64-setup.exe"],
  ["linux", "linux", claudeometer, "Claudeometer_0.4.0_amd64.AppImage"],
  ["pi", "linux", claudeometer, undefined],
  ["mac", "mac", files("remoteapps-0.5.0-macos-arm64.dmg"), "remoteapps-0.5.0-macos-arm64.dmg"],
  ["windows", "windows", files("battery-tray.exe"), "battery-tray.exe"],
  ["mac", "mac", files("battery-tray.exe"), undefined],
  ["windows", "windows", files("SHA256SUMS", "app-macos.zip", "app-darwin-x64.zip"), undefined],
] as [keyof typeof agents, System, typeof catalogr, string | undefined][])("%s gets the right one (%#)", (who, system, all, name) => {
  expect(pick(all, system, { agent: agents[who] })?.name).toBe(name);
});

test("a .zip without a system in its name is only for the one the project is for", () => {
  const kestrel = files("Kestrel-0.16.0.zip", "update.json");
  expect(pick(kestrel, "mac", { only: "Mac app" })?.name).toBe("Kestrel-0.16.0.zip");
  expect(pick(kestrel, "mac", { only: "Desktop app" })).toBeUndefined();
  expect(pick(kestrel, "windows", { only: "Mac app" })).toBeUndefined();
});

const projects = [
  { slug: "catalogr", kind: "Desktop app", links: [{ label: "Download", href: "https://github.com/a/b/releases" }] },
  { slug: "site", kind: "Website", links: [{ label: "Open", href: "https://example.com" }] },
] as Project[];
const release = (tag: string) =>
  Buffer.from(JSON.stringify({ tag_name: tag, assets: catalogr.map(({ name, size, href }) => ({ name, size, browser_download_url: href })) }));

test("asks GitHub once in half an hour, and keeps the old answer when it doesn't work", async () => {
  let time = 0;
  const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
  const file = vi.fn(async (_from: string) => release("v1.0.0"));
  const downloads = openDownloads(() => projects, { file }, () => time);

  const [one, two] = await Promise.all([downloads.list("catalogr", agents.linux), downloads.address("catalogr", agents.mac)]);
  expect(one).toEqual({
    version: "1.0.0",
    page: "https://github.com/a/b/releases",
    files: {
      mac: { name: "catalogr-0.5.2-macos-universal.dmg", size: 9 },
      windows: { name: "catalogr-0.5.2-setup-windows-x86_64.exe", size: 9 },
      linux: { name: "catalogr-0.5.2-linux-x86_64.tar.gz", size: 9 },
    },
  });
  expect(two).toBe("https://github.com/a/b/releases/download/v1/catalogr-0.5.2-macos-universal.dmg");
  time = 29 * 60_000;
  await downloads.list("catalogr");
  expect(file).toHaveBeenCalledTimes(1);
  expect(file.mock.calls[0]![0]).toBe("https://api.github.com/repos/a/b/releases/latest");

  time = 31 * 60_000;
  file.mockRejectedValueOnce(new Error("403"));
  expect((await downloads.list("catalogr"))!.version).toBe("1.0.0");
  await vi.waitFor(() => expect(quiet).toHaveBeenCalledOnce());
  expect((await downloads.list("catalogr"))!.version).toBe("1.0.0");
  expect(file).toHaveBeenCalledTimes(2);

  time = 34 * 60_000;
  file.mockResolvedValueOnce(release("v1.1.0"));
  await downloads.list("catalogr");
  await vi.waitFor(async () => expect((await downloads.list("catalogr"))!.version).toBe("1.1.0"));
  quiet.mockRestore();
});

test("goes to the page with all files when nothing fits or GitHub doesn't answer", async () => {
  const page = "https://github.com/a/b/releases";
  const good = openDownloads(() => projects, { file: async () => release("v1") });
  expect(await good.address("catalogr", agents.iphone)).toBe(page);
  expect(await good.address("catalogr", agents.iphone, "windows")).toMatch(/setup-windows-x86_64\.exe$/);
  expect(await good.address("catalogr", agents.mac, "nonsense")).toMatch(/\.dmg$/);
  expect([await good.address("site", agents.mac), await good.list("site"), await good.list("nope")]).toEqual([undefined, undefined, undefined]);

  const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
  const bad = openDownloads(() => projects, { file: async () => Buffer.from("<html>") });
  expect(await bad.address("catalogr", agents.mac)).toBe(page);
  expect(await bad.list("catalogr")).toEqual({ version: "", page, files: {} });
  quiet.mockRestore();
});

test("takes the news out of the notes of a release", () => {
  const notes = (text: string) => newsFrom(text, "2026-12-15T10:04:57Z");
  expect(notes("First release.\r\n\r\n- **The graph runs out to the edge.** History is written\n  every half minute.\n- `{month}` in [notes](https://example.com) — it didn't before.\n")).toEqual({
    date: "2026-12-15T10:04:57Z",
    lines: ["The graph runs out to the edge", "{month} in notes, it didn’t before"],
    more: false,
  });
  // What GitHub adds by itself, and how to install it, isn't news.
  expect(notes("## What's Changed\n* Add a service by @Antoinenz in https://github.com/a/b/pull/2\n\n**Full Changelog**: https://github.com/a/b")?.lines).toEqual(["Add a service"]);
  expect(notes("### Installation\n- **Windows** — the `.msi`\n- **macOS** — the `.dmg`")).toBeUndefined();
  expect(notes("**Full Changelog**: https://github.com/a/b")).toBeUndefined();
  expect(notes(Array.from({ length: 8 }, (_, i) => `- Thing ${i}`).join("\n"))).toMatchObject({ lines: { length: 5 }, more: true });
});
