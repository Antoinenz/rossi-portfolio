import { useRef } from "react";
import { links, photos } from "../content";
import { Out } from "./Out";
import { Rise } from "./Rise";
import { Viewer, type ViewerHandle } from "./Viewer";

export function Gallery() {
  const viewer = useRef<ViewerHandle>(null);
  return (
    <section className="gallery" aria-labelledby="photos-title">
      <h2 className="hidden" id="photos-title">
        Photos
      </h2>
      <ul>
        {photos.map((one, i) => (
          <Rise key={one.large} order={i}>
            <button type="button" onClick={() => viewer.current?.open(i)} aria-label={`Open “${one.caption}”`}>
              <img
                src={one.small}
                srcSet={one.small === one.large ? undefined : `${one.small} 700w, ${one.large} 1400w`}
                sizes="(max-width: 800px) 46vw, 348px"
                width={one.width}
                height={one.height}
                alt={one.alt}
                loading="lazy"
              />
            </button>
          </Rise>
        ))}
      </ul>
      <p className="after">
        Plenty more on <Out href={links.gallery}>portfolio.rossi.nz</Out>.
      </p>
      <Viewer pictures={photos} label="Photos" handle={viewer} />
    </section>
  );
}
