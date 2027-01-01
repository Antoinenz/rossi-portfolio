import { type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject, useImperativeHandle, useRef, useState } from "react";
import { Icon } from "./Icon";

export type Shown = { large: string; small: string; width: number; height: number; alt: string; caption: string };
export type ViewerHandle = { open: (i: number) => void };

/** Pictures at full size, over the page. Arrow keys and swipes go through them. */
export function Viewer({ pictures, label, handle }: { pictures: Shown[]; label: string; handle: RefObject<ViewerHandle | null> }) {
  const [at, setAt] = useState(0);
  const [opened, setOpened] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const from = useRef<{ x: number; y: number } | null>(null);

  useImperativeHandle(handle, () => ({
    open(i) {
      setAt(i);
      setOpened(true);
      box.current?.showModal();
    },
  }));

  const step = (by: number) => setAt((now) => (now + by + pictures.length) % pictures.length);
  const keys = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };
  // Sideways for the next one, down to put it away.
  const swipe = (event: PointerEvent) => {
    if (!from.current) return;
    const x = event.clientX - from.current.x;
    const y = event.clientY - from.current.y;
    from.current = null;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1);
    else if (y > 96) box.current?.close();
  };

  return (
    <dialog
      ref={box}
      className="lightbox"
      aria-label={label}
      onKeyDown={keys}
      onClick={(event) => event.target === event.currentTarget && box.current?.close()}
      onPointerDown={(event) => {
        from.current = event.pointerType === "mouse" || !event.isPrimary ? null : { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={swipe}
    >
      {/* Every picture stays in the pile, so the next one is there before the last one has gone. */}
      {opened &&
        pictures.map((picture, i) => (
          <figure key={picture.large} className={i === at ? "on" : undefined} aria-hidden={i !== at}>
            <img
              src={picture.large}
              width={picture.width}
              height={picture.height}
              alt={picture.alt}
              style={
                {
                  "--wide": `${picture.width}px`,
                  "--ratio": picture.width / picture.height,
                  backgroundImage: `url(${picture.small})`,
                } as CSSProperties
              }
            />
            <figcaption>{picture.caption}</figcaption>
          </figure>
        ))}
      <p className="hidden" aria-live="polite">
        {opened && pictures[at]!.caption}
      </p>
      <div className="lightbox-buttons">
        {pictures.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} aria-label="Previous picture">
              <Icon name="arrow_back" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next picture">
              <Icon name="arrow_forward" />
            </button>
          </>
        )}
        <button type="button" onClick={() => box.current?.close()} aria-label="Close">
          <Icon name="close" />
        </button>
      </div>
    </dialog>
  );
}
