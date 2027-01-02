import { useEffect, useState } from "react";
import { type Downloads, releases } from "../../downloads";
import type { Project } from "../../projects";

/** What GitHub has of a project: its files, its version and what changed. The page works without it. */
export function useDownloads({ slug, links }: Project) {
  const [found, setFound] = useState<Downloads>();
  const any = links.some(({ href }) => releases.test(href));

  useEffect(() => {
    if (!any) return;
    const leave = new AbortController();
    fetch(`/download/${slug}.json`, { signal: leave.signal })
      .then((answer) => (answer.ok ? answer.json() : undefined))
      .then(setFound)
      .catch(() => {});
    return () => leave.abort();
  }, [slug, any]);

  return found;
}
