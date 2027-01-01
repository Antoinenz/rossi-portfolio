import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import "./globals.css";

// The old site was at /mine, and some browsers still go there first. See server/public.ts.
if (/^\/mine\/?$/.test(location.pathname)) history.replaceState(history.state, "", "/");

const root = document.getElementById("root")!;
const projects = JSON.parse(document.getElementById("projects-data")?.textContent || "[]");
// The server sends its 404 page for any address that doesn't exist.
const page = (
  <StrictMode>
    <App path={location.pathname} projects={projects} />
  </StrictMode>
);

if (root.firstElementChild) hydrateRoot(root, page);
else createRoot(root).render(page);

if (import.meta.env.MODE === "mockup") {
  void import("./mockup/Notes").then(({ startNotes }) => startNotes());
}
