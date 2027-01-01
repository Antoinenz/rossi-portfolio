const files = import.meta.glob<string>("../../assets/icons/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

const icons = Object.fromEntries(
  Object.entries(files).map(([path, svg]) => [
    path.split("/").pop()!.replace(".svg", ""),
    svg.replace(/<title>.*?<\/title>/, "").replace(' role="img"', "").replace("<svg", '<svg aria-hidden="true"'),
  ]),
);

export type IconName =
  | "archive"
  | "arrow_back"
  | "arrow_forward"
  | "bakery_dining"
  | "build"
  | "cable"
  | "chrome"
  | "close"
  | "description"
  | "directions_boat"
  | "dns"
  | "download"
  | "expo"
  | "ffmpeg"
  | "flight"
  | "github"
  | "graphic_eq"
  | "grid_view"
  | "groups"
  | "headphones"
  | "home"
  | "instagram"
  | "javascript"
  | "keyboard"
  | "linkedin"
  | "mail"
  | "memory"
  | "music_note"
  | "nextjs"
  | "nightlight"
  | "nodejs"
  | "open_in_new"
  | "partly_cloudy_night"
  | "pause"
  | "pets"
  | "photo_camera"
  | "react"
  | "replay"
  | "rust"
  | "school"
  | "sd_card"
  | "sell"
  | "sqlite"
  | "svelte"
  | "swift"
  | "tauri"
  | "terminal"
  | "translate"
  | "typescript"
  | "wifi";

/** Always decoration: the words next to it, or the control's label, say what it means. */
export function Icon({ name }: { name: IconName }) {
  return <span className="icon" dangerouslySetInnerHTML={{ __html: icons[name] ?? "" }} />;
}
