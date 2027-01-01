import type { IconName } from "../Icon";

/** What projects are made with. A tool that isn't in here is shown without a link or a logo. */
export const tools: Record<string, { href: string; logo?: IconName }> = {
  Rust: { href: "https://rust-lang.org", logo: "rust" },
  Swift: { href: "https://www.swift.org", logo: "swift" },
  TypeScript: { href: "https://www.typescriptlang.org", logo: "typescript" },
  JavaScript: { href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", logo: "javascript" },
  React: { href: "https://react.dev", logo: "react" },
  "React Native": { href: "https://reactnative.dev", logo: "react" },
  Expo: { href: "https://expo.dev", logo: "expo" },
  SvelteKit: { href: "https://svelte.dev", logo: "svelte" },
  "Next.js": { href: "https://nextjs.org", logo: "nextjs" },
  "Node.js": { href: "https://nodejs.org/en", logo: "nodejs" },
  SQLite: { href: "https://sqlite.org", logo: "sqlite" },
  Tauri: { href: "https://tauri.app", logo: "tauri" },
  Chrome: { href: "https://developer.chrome.com/docs/extensions", logo: "chrome" },
  FFmpeg: { href: "https://ffmpeg.org", logo: "ffmpeg" },
  WebKit: { href: "https://webkit.org" },
  SwiftUI: { href: "https://developer.apple.com/documentation/swiftui", logo: "swift" },
  GPUI: { href: "https://gpui.rs" },
  egui: { href: "https://www.egui.rs" },
  FreeRDP: { href: "https://www.freerdp.com" },
  Ratatui: { href: "https://ratatui.rs" },
};
