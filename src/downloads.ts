export const systems = ["mac", "windows", "linux"] as const;
export type System = (typeof systems)[number];

/** What a download button needs to know, from /download/<slug>.json. `page` has every file there is. */
export type Downloads = { version: string; page: string; files: Partial<Record<System, { name: string; size: number }>> };

/** Links that the download button takes over. */
export const releases = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/releases\/?$/;
