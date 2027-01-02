import { useSyncExternalStore } from "react";
import type { Project } from "./projects";

/** What a project's kind says it runs on. One can be in two, like "Mac and iPhone", and one that's in none is only under All. */
export const filters = {
  desktop: { en: "Desktop", fr: "Ordinateur", kinds: /desktop|mac|windows|linux/i },
  web: { en: "Web", fr: "Web", kinds: /web|chrome|firefox|extension/i },
  phone: { en: "Phone", fr: "Téléphone", kinds: /phone|ipad|android/i },
} as const;
export type Filter = keyof typeof filters;

export const filtered = (projects: Project[], filter?: Filter) =>
  filter ? projects.filter(({ kind }) => filters[filter].kinds.test(kind)) : projects;

const listeners = new Set<() => void>();
const listen = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const asked = () => {
  const name = new URLSearchParams(location.search).get("show") ?? "";
  return Object.hasOwn(filters, name) ? (name as Filter) : undefined;
};

/** It's in the address, as ?show=web, so going back to the list finds it the way it was. */
export const useFilter = () => useSyncExternalStore(listen, asked, () => undefined);

export const setFilter = (filter?: Filter) => {
  history.replaceState(history.state, "", location.pathname + (filter ? `?show=${filter}` : ""));
  for (const listener of listeners) listener();
};
