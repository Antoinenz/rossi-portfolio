import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/base.css";
import "./styles/hero.css";
import "./styles/sections.css";
import "./styles/projects.css";
import "./styles/archive.css";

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
  void import("../../../src/mockup/Notes").then(({ startNotes }) => startNotes());
}
