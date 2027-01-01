import type { CSSProperties } from "react";
import { type Picture, type Project, pictureSet, pictureUrl } from "../../projects";

/** A project's own two colours, for anything inside. */
export const colours = ({ accent, sky }: Project) =>
  ({ ...(accent && { "--accent": accent }), ...(sky && { "--own-sky": sky }) }) as CSSProperties;

/** Decoration: its name is always next to it. */
export function Badge({ project, size, lazy = false }: { project: Project; size: number; lazy?: boolean }) {
  const { icon, name } = project;
  if (!icon)
    return (
      <span className="badge letter" style={{ "--size": `${size}px` } as CSSProperties} aria-hidden="true">
        {name[0]}
      </span>
    );
  return (
    <img
      className="badge"
      src={pictureUrl(project, icon, icon.widths[0])}
      srcSet={pictureSet(project, icon)}
      sizes={`${size}px`}
      width={size}
      height={size}
      alt=""
      loading={lazy ? "lazy" : undefined}
    />
  );
}

type Props = { project: Project; picture: Picture; sizes: string; alt?: string; lazy?: boolean; first?: boolean };

export function Photo({ project, picture, sizes, alt = picture.alt, lazy = false, first = false }: Props) {
  return (
    <img
      src={pictureUrl(project, picture)}
      srcSet={pictureSet(project, picture)}
      sizes={sizes}
      width={picture.width}
      height={picture.height}
      alt={alt}
      loading={lazy ? "lazy" : undefined}
      fetchPriority={first ? "high" : undefined}
      style={{ objectPosition: picture.show ?? "50% 0%" }}
    />
  );
}
