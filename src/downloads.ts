export const systems = ["mac", "windows", "linux"] as const;
export type System = (typeof systems)[number];

/** What the last version changed, in a few plain sentences. `more` is when its page says more. */
export type News = { date: string; lines: string[]; more: boolean };

/** What a project's page needs to know, from /download/<slug>.json. `page` has every file there is. */
export type Downloads = { version: string; page: string; files: Partial<Record<System, { name: string; size: number }>>; news?: News };

/** Links that the download button takes over. */
export const releases = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/releases\/?$/;
