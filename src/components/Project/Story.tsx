import clsx from "clsx";
import { Fragment } from "react";
import { type Block, type Picture, pictureSet, pictureUrl, type Project } from "../../projects";
import LightGalleryWrapper from "../Gallery/LightGalleryWrapper";

const link = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/;

function Words({ children }: { children: string }) {
  // Splitting on two groups gives words, label, address, words, label, address, words.
  const parts = children.split(new RegExp(link, "g"));
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null;
    return (
      <a key={i} href={parts[i + 1]} target="_blank" rel="noopener">
        {part}
      </a>
    );
  });
}

type Group = { heading: string } | { text: string } | { pictures: Picture[] };

/** Pictures that follow each other share a row, unless one has a caption. */
function grouped(blocks: Block[]) {
  const groups: Group[] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (!("picture" in block)) groups.push(block);
    else if (last && "pictures" in last && !block.picture.caption && !last.pictures.at(-1)!.caption)
      last.pictures.push(block.picture);
    else groups.push({ pictures: [block.picture] });
  }
  return groups;
}

export default function Story({ project }: { project: Project }) {
  return (
    <div className="prose prose-lg prose-blue dark:prose-invert max-w-none p-6 lg:p-12">
      {grouped(project.story).map((group, i) => {
        if ("heading" in group) return <h2 key={i}>{group.heading}</h2>;
        if ("text" in group)
          return (
            <p key={i}>
              <Words>{group.text}</Words>
            </p>
          );
        return (
          <Fragment key={i}>
            <LightGalleryWrapper className="flex flex-row gap-2 my-8">
              {group.pictures.map((picture) => (
                <a
                  key={picture.file}
                  href={pictureUrl(project, picture)}
                  data-lg-item
                  className="min-w-0"
                  style={{ flex: `0 1 ${picture.width}px` }}
                >
                  <img
                    src={pictureUrl(project, picture)}
                    srcSet={pictureSet(project, picture)}
                    sizes="(max-width: 1000px) 90vw, 800px"
                    width={picture.width}
                    height={picture.height}
                    alt={picture.alt}
                    loading="lazy"
                    className={clsx("w-full min-w-0 my-0!", picture.cut ? "drop-shadow-lg/20" : "rounded-lg border border-line shadow-lg")}
                  />
                </a>
              ))}
            </LightGalleryWrapper>
            {group.pictures[0]!.caption && <sup>{group.pictures[0]!.caption}</sup>}
          </Fragment>
        );
      })}
    </div>
  );
}
