import chrome from "../../../assets/tools/chrome.svg";
import expo from "../../../assets/tools/expo.svg";
import ffmpeg from "../../../assets/tools/ffmpeg.svg";
import javascript from "../../../assets/tools/javascript.svg";
import nextjs from "../../../assets/tools/nextjs.svg";
import nodejs from "../../../assets/tools/nodejs.svg";
import react from "../../../assets/tools/react.svg";
import rust from "../../../assets/tools/rust.svg";
import sqlite from "../../../assets/tools/sqlite.svg";
import svelte from "../../../assets/tools/svelte.svg";
import swift from "../../../assets/tools/swift.svg";
import tauri from "../../../assets/tools/tauri.svg";
import typescript from "../../../assets/tools/typescript.svg";

/** What projects are made with. A tool that isn't in here is shown without a link or a logo. */
export const tools: Record<string, { url: string; icon?: string; black?: boolean }> = {
  Rust: { url: "https://rust-lang.org", icon: rust, black: true },
  Swift: { url: "https://www.swift.org", icon: swift },
  TypeScript: { url: "https://www.typescriptlang.org", icon: typescript },
  JavaScript: { url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", icon: javascript },
  React: { url: "https://react.dev", icon: react },
  "React Native": { url: "https://reactnative.dev", icon: react },
  Expo: { url: "https://expo.dev", icon: expo, black: true },
  SvelteKit: { url: "https://svelte.dev", icon: svelte },
  "Next.js": { url: "https://nextjs.org", icon: nextjs, black: true },
  "Node.js": { url: "https://nodejs.org/en", icon: nodejs },
  SQLite: { url: "https://sqlite.org", icon: sqlite },
  Tauri: { url: "https://tauri.app", icon: tauri },
  Chrome: { url: "https://developer.chrome.com/docs/extensions", icon: chrome },
  FFmpeg: { url: "https://ffmpeg.org", icon: ffmpeg },
  WebKit: { url: "https://webkit.org" },
  SwiftUI: { url: "https://developer.apple.com/documentation/swiftui", icon: swift },
  GPUI: { url: "https://gpui.rs" },
  egui: { url: "https://www.egui.rs" },
  FreeRDP: { url: "https://www.freerdp.com" },
  Supabase: { url: "https://supabase.com" },
  Ratatui: { url: "https://ratatui.rs" },
};
