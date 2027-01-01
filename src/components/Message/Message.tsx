import clsx from "clsx";
import type { ReactNode } from "react";
import "./Message.css";

type Props = {
  title: ReactNode;
  children: ReactNode;
  buttons: ReactNode;
  cat: { src: string; alt: string; width: number; height: number };
  /** For when he has his head down. */
  low?: boolean;
};

/** A page that only has something to say, with Katsu on the edge of the sheet. Nothing in here needs a script. */
export default function Message({ title, children, buttons, cat, low }: Props) {
  return (
    <div className={clsx("message", low && "message-low")}>
      <div className="message-sky">
        <div className="message-moon" />
        <img className="message-cat" {...cat} fetchPriority="high" />
      </div>
      <main tabIndex={-1} className="message-sheet">
        <h1>{title}</h1>
        <p>{children}</p>
        <div className="message-buttons">{buttons}</div>
      </main>
    </div>
  );
}
