import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { links, photos } from "../content";
import { Icon } from "./Icon";

export function Gallery() {
  const [at, setAt] = useState(0);
  const [opened, setOpened] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const from = useRef<{ x: number; y: number } | null>(null);

  const open = (i: number) => {
    setAt(i);
    setOpened(true);
    box.current?.showModal();
  };
  const step = (by: number) => setAt((now) => (now + by + photos.length) % photos.length);
  const keys = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };
  // Sideways for the next photo, down to put it away.
  const swipe = (event: PointerEvent) => {
    if (!from.current) return;
    const x = event.clientX - from.current.x;
    const y = event.clientY - from.current.y;
    from.current = null;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1);
    else if (y > 96) box.current?.close();
  };

  return (
    <section className="gallery" id="photos" aria-labelledby="photos-title">
      <h2 className="hidden" id="photos-title">
        Photos
      </h2>
      <ul>
        {photos.map((one, i) => (
          <li key={one.large}>
            <button type="button" onClick={() => open(i)} aria-label={`Open “${one.caption}”`}>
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
          </li>
        ))}
      </ul>
      <p className="after">
        Plenty more on <a href={links.gallery}>portfolio.rossi.nz</a>.
      </p>

      <dialog
        ref={box}
        className="lightbox"
        aria-label="Photos"
        onKeyDown={keys}
        onClick={(event) => event.target === event.currentTarget && box.current?.close()}
        onPointerDown={(event) => {
          from.current = event.pointerType === "mouse" || !event.isPrimary ? null : { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={swipe}
      >
        {/* Every photo stays in the pile, so the next one is there before the last one has gone. */}
        {opened &&
          photos.map((photo, i) => (
            <figure key={photo.large} className={i === at ? "on" : undefined} aria-hidden={i !== at}>
              <img
                src={photo.large}
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
                style={
                  {
                    "--wide": `${photo.width}px`,
                    "--ratio": photo.width / photo.height,
                    backgroundImage: `url(${photo.small})`,
                  } as CSSProperties
                }
              />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        <p className="hidden" aria-live="polite">
          {opened && photos[at]!.caption}
        </p>
        <div className="lightbox-buttons">
          <button type="button" onClick={() => step(-1)} aria-label="Previous photo">
            <Icon name="arrow_back" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next photo">
            <Icon name="arrow_forward" />
          </button>
          <button type="button" onClick={() => box.current?.close()} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
      </dialog>
    </section>
  );
}
