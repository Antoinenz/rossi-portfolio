import { type CSSProperties, type ImgHTMLAttributes, useEffect, useRef } from "react";

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  alt: string;
  /** Covers the box it's in, like the one from Next.js. */
  fill?: boolean;
  position?: string;
  /** For what's on screen first. */
  priority?: boolean;
  /** Also runs when the picture was there before React was. */
  onReady?: () => void;
};

const filled: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

export default function Image({ fill, position, priority, onReady, style, alt, ...rest }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (onReady && ref.current?.complete) onReady();
  }, []);

  return (
    <img
      ref={ref}
      alt={alt}
      decoding="async"
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      onLoad={onReady}
      style={{ color: "transparent", ...(fill && { ...filled, objectPosition: position }), ...style }}
      {...rest}
    />
  );
}
