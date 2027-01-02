import { type CSSProperties, type ReactNode, useRef } from "react";
import { useAppear } from "../appear";

/** One line in the lists of projects and old sites. */
export default function Row({
  href,
  cover,
  picture,
  icon,
  name,
  date,
  title,
  description,
  style,
}: {
  href: string;
  /** The project it’s the cover of, which then grows into its page. */
  cover?: string;
  picture: ReactNode;
  icon?: ReactNode;
  name: string;
  date?: string;
  title?: string;
  description: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useAppear(ref);
  return (
    <div ref={ref} className="appears group relative" style={style}>
      <a href={href} className="flex flex-col md:flex-row gap-3 md:gap-6">
        <div
          data-cover={cover}
          className="rounded-xl overflow-hidden relative aspect-video w-full md:w-auto md:h-31 group-hover:scale-108 transition-transform duration-200 after:absolute after:inset-0 after:rounded-xl after:ring-1 after:ring-inset after:ring-foreground/8"
        >
          {picture}
        </div>
        <div className="flex flex-col gap-2 flex-1 min-w-0 py-1">
          <div className="flex gap-2 items-center w-full">
            {icon}
            <p className="font-semibold flex-1 md:truncate text-sm md:text-base">{name}</p>
            {date && <p className="font-regular opacity-65 shrink-0 whitespace-nowrap text-sm md:text-base">{date}</p>}
          </div>
          {title && <h2 className="font-semibold text-md md:text-xl tracking-tight leading-tight">{title}</h2>}
          <p className="font-regular opacity-65 text-sm md:text-base">{description}</p>
        </div>
      </a>
    </div>
  );
}
