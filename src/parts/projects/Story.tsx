import { type CSSProperties, useRef } from "react";
import { type Block, type Picture, type Project, pictureUrl } from "../../projects";
import { Out } from "../Out";
import { Viewer, type ViewerHandle } from "../Viewer";
import { Photo } from "./Look";

const link = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/;

function Words({ children }: { children: string }) {
  // Splitting on two groups gives words, label, address, words, label, address, words.
  const parts = children.split(new RegExp(link, "g"));
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null;
    return (
      <Out key={i} href={parts[i + 1]!}>
        {part}
      </Out>
    );
  });
}

type Group = { heading: string } | { text: string } | { pictures: Picture[] };

/** Pictures that follow each other share a row. */
function grouped(blocks: Block[]) {
  const groups: Group[] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (!("picture" in block)) groups.push(block);
    else if (last && "pictures" in last) last.pictures.push(block.picture);
    else groups.push({ pictures: [block.picture] });
  }
  return groups;
}

export function Story({ project, blocks }: { project: Project; blocks: Block[] }) {
  const viewer = useRef<ViewerHandle>(null);
  const pictures = blocks.flatMap((block) => ("picture" in block ? [block.picture] : []));

  return (
    <article className="story">
      {grouped(blocks).map((group, i) => {
        if ("heading" in group) return <h2 key={i}>{group.heading}</h2>;
        if ("text" in group)
          return (
            <p key={i}>
              <Words>{group.text}</Words>
            </p>
          );
        return (
          <div className={group.pictures.length > 1 ? "story-pictures several" : "story-pictures"} key={i}>
            {group.pictures.map((picture) => (
              <figure
                key={picture.file}
                style={{ "--wide": `${picture.width}px`, "--ratio": picture.width / picture.height } as CSSProperties}
              >
                <button
                  type="button"
                  onClick={() => viewer.current?.open(pictures.indexOf(picture))}
                  aria-label={`Open picture: ${picture.alt}`}
                >
                  <Photo project={project} picture={picture} sizes="(max-width: 1000px) 90vw, 768px" lazy />
                </button>
                {picture.caption && <figcaption>{picture.caption}</figcaption>}
              </figure>
            ))}
          </div>
        );
      })}
      {pictures.length > 0 && (
        <Viewer
          handle={viewer}
          label={`Pictures of ${project.name}`}
          pictures={pictures.map((picture) => ({
            large: pictureUrl(project, picture),
            small: pictureUrl(project, picture, picture.widths[0]),
            width: picture.width,
            height: picture.height,
            alt: picture.alt,
            caption: picture.caption ?? "",
          }))}
        />
      )}
    </article>
  );
}
