import type { CSSProperties } from "react";
import { pictureSet, pictureUrl, type Project } from "../../projects";
import Image from "../Image";

type Props = {
  project: Project;
  /** How wide it gets, as in `sizes`. */
  sizes: string;
  priority?: boolean;
  className?: string;
  onReady?: () => void;
};

/** A project's banner, filling the box it's in. Phones get the one that was drawn for them, if there is one. */
export default function Cover({ project, sizes, priority, className = "", onReady }: Props) {
  const { banner, phone } = project;
  if (!banner) return null;
  return (
    <picture style={{ "--wide": banner.show ?? "50% 0%", "--small": (phone ?? banner).show ?? "50% 0%" } as CSSProperties}>
      {phone && <source media="(max-width: 519px)" srcSet={pictureSet(project, phone)} sizes="100vw" />}
      <Image
        src={pictureUrl(project, banner)}
        srcSet={pictureSet(project, banner)}
        sizes={sizes}
        alt=""
        fill
        priority={priority}
        onReady={onReady}
        className={`[object-position:var(--wide)] max-[520px]:[object-position:var(--small)] ${className}`}
      />
    </picture>
  );
}
