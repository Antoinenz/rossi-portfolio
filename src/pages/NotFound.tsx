import Footer from "../components/Footer/Footer";
import GhostIcon from "../components/Icons/Ghost";

export function NotFound() {
  return (
    <div className="flex flex-col min-h-screen items-center justify-start pt-3 md:pt-5 lg:pt-12 overflow-x-hidden gap-8 pb-4 px-3 md:px-6 lg:px-0">
      <main
        tabIndex={-1}
        className="outline-none flex min-w-0 w-full max-w-4xl flex-col gap-4 p-3 md:p-6 lg:p-16 pb-12 lg:pb-16 bg-card rounded-2xl lg:rounded-3xl overflow-visible"
      >
        <div className="flex flex-col gap-2 items-center justify-center">
          <GhostIcon fill="var(--foreground)" width={64} height={64} />
          <h1 className="text-4xl font-bold leading-tight w-full text-center">There’s nothing here</h1>
          <p className="w-full text-md text-center mt-2">
            This page doesn’t exist, or it moved when I rebuilt the site.
          </p>
          <a href="/" className="link w-full text-md text-center py-2.5 -my-2.5">
            ← Back home
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
