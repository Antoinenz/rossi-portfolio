/** Tells our own server that a page was opened, and nothing else. What it does with that is on /privacy. */
export function countVisit(path: string, from: string) {
  const { globalPrivacyControl, doNotTrack } = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (!import.meta.env.PROD || import.meta.env.MODE === "mockup" || globalPrivacyControl || doNotTrack === "1") return;
  navigator.sendBeacon?.("/visit", JSON.stringify({ path, ...(from && { from }) }));
}
