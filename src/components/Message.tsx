import type { ReactNode } from "react";
import Footer from "./Footer/Footer";
import GhostIcon from "./Icons/Ghost";

/** A page that only has something to say, like that there's nothing here. */
export default function Message({ title, children, link }: { title: string; children: ReactNode; link: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen items-center justify-start pt-3 md:pt-5 lg:pt-12 overflow-x-hidden gap-8 pb-4 px-3 md:px-6 lg:px-0">
      <main
        tabIndex={-1}
        className="outline-none flex min-w-0 w-full max-w-4xl flex-col gap-4 px-3 md:px-6 lg:px-16 pt-16 pb-12 lg:pb-16 bg-card rounded-2xl lg:rounded-3xl overflow-visible"
      >
        <div className="flex flex-col gap-2 items-center justify-center">
          <GhostIcon fill="var(--foreground)" width={64} height={64} />
          <h1 className="text-4xl font-bold leading-tight w-full text-center">{title}</h1>
          <p className="w-full text-md text-center mt-2">{children}</p>
          {link}
        </div>
      </main>

      <Footer />
    </div>
  );
}
