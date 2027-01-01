import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { links, photos } from "../content";
import { Icon } from "./Icon";

export function Gallery() {
  const [at, setAt] = useState<number | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const swipe = useRef<number | null>(null);
  const photo = at === null ? null : photos[at]!;

  useEffect(() => {
    if (at !== null && !box.current?.open) box.current?.showModal();
  }, [at]);

  const step = (by: number) => setAt((now) => (now === null ? now : (now + by + photos.length) % photos.length));
  const keys = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <section className="gallery" id="photos" aria-labelledby="photos-title">
      <h2 className="hidden" id="photos-title">
        photos
      </h2>
      <ul>
        {photos.map((one, i) => (
          <li key={one.large}>
            <button type="button" onClick={() => setAt(i)} aria-label={`open “${one.caption}”`}>
              <img
                src={one.small}
                srcSet={one.small === one.large ? undefined : `${one.small} 700w, ${one.large} 1400w`}
                sizes="(max-width: 700px) 92vw, 348px"
                width={one.width}
                height={one.height}
                alt={one.alt}
                loading="lazy"
              />
            </button>
          </li>
        ))}
      </ul>
      <p className="after">
        plenty more on <a href={links.gallery}>portfolio.rossi.nz</a>.
      </p>

      <dialog
        ref={box}
        className="lightbox"
        aria-label={photo?.caption}
        onClose={() => setAt(null)}
        onKeyDown={keys}
        onClick={(event) => event.target === event.currentTarget && box.current?.close()}
        onPointerDown={(event) => {
          swipe.current = event.pointerType === "mouse" ? null : event.clientX;
        }}
        onPointerUp={(event) => {
          const moved = swipe.current === null ? 0 : event.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(moved) > 48) step(moved < 0 ? 1 : -1);
        }}
      >
        {photo && (
          <figure>
            <img key={photo.large} src={photo.large} width={photo.width} height={photo.height} alt={photo.alt} />
            <figcaption aria-live="polite">{photo.caption}</figcaption>
          </figure>
        )}
        <div className="lightbox-buttons">
          <button type="button" onClick={() => step(-1)} aria-label="previous photo">
            <Icon name="arrow_back" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="next photo">
            <Icon name="arrow_forward" />
          </button>
          <button type="button" onClick={() => box.current?.close()} aria-label="close">
            <Icon name="close" />
          </button>
        </div>
      </dialog>
    </section>
  );
}
