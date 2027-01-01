import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/base.css";
import "./styles/hero.css";
import "./styles/sections.css";

const root = document.getElementById("root")!;
const page = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (root.firstElementChild) hydrateRoot(root, page);
else createRoot(root).render(page);

if (import.meta.env.MODE === "mockup") {
  void import("../../../src/mockup/Notes").then(({ startNotes }) => startNotes());
}
