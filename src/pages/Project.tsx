import clsx from "clsx";
import type { CSSProperties } from "react";
import { Button } from "../components/Button/Button";
import Footer from "../components/Footer/Footer";
import GitHubIcon from "../components/Icons/GitHub";
import { Download, ExternalLink } from "../components/Icons/papicons";
import ProjectHeader from "../components/Project/ProjectHeader";
import Story from "../components/Project/Story";
import { tools as toolsList } from "../components/Project/tools";
import { isGrey, useProjects, when } from "../projects";

/** "Live" goes without saying. */
const states = { live: "", "in progress": "In progress", finished: "Finished" };

export function Project({ slug }: { slug: string }) {
  const project = useProjects().find((one) => one.slug === slug)!;
  const { name, line, date, kind, status, made, links, accent } = project;

  return (
    <div
      className="project flex flex-col min-h-screen items-center justify-start pt-3 md:pt-5 lg:pt-12 overflow-x-hidden gap-8 pb-4 px-3 md:px-6 lg:px-0 bg-(--project-background)"
      style={{ "--accent": accent, ...(accent && isGrey(accent) && { "--accent-text": "var(--primary-text)" }) } as CSSProperties}
    >
      <div
        className="w-full h-full fixed top-0 left-0 z-0 opacity-50"
        style={{
          background: "linear-gradient(180deg, var(--accent) 0%, var(--project-background) 40%)",
        }}
      ></div>

      <main
        tabIndex={-1}
        className="outline-none flex min-w-0 w-full max-w-4xl flex-col bg-(--project-paper) rounded-2xl lg:rounded-3xl overflow-hidden z-1"
      >
        <ProjectHeader project={project} />

        <div className="flex flex-col w-full items-center gap-1 mt-6 px-5 text-center">
          <h1 className="text-3xl md:text-4xl tracking-tight font-semibold">{name}</h1>
          <p className="text-lg opacity-80">{line}</p>
        </div>

        <div className="flex flex-row w-full items-center justify-center gap-2 mt-6 flex-wrap px-5">
          <span className="px-3 py-1.5 rounded-full text-sm font-semibold text-white bg-(--accent) dark:ring-1 dark:ring-inset dark:ring-white/25">{when(date)}</span>

          {[kind, states[status]].filter(Boolean).map((tag) => (
            <span key={tag} className="px-3 py-1.5 border border-line rounded-full text-sm">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-row w-full items-center justify-center gap-6 gap-y-4 mt-4 flex-wrap px-5">
          {made.map((tool) => {
            const toolInfo = toolsList[tool];
            if (!toolInfo)
              return (
                <span key={tool} className="text-md font-medium">
                  {tool}
                </span>
              );
            return (
              <a
                key={tool}
                className="relative after:absolute after:-inset-y-2.5 after:-inset-x-2 flex items-center gap-2 text-md font-medium link-hidden"
                href={toolInfo.url}
                target="_blank"
                rel="noopener"
              >
                {toolInfo.icon && (
                  <img
                    src={toolInfo.icon}
                    alt=""
                    width={24}
                    height={24}
                    className={clsx("w-6 h-6", toolInfo.black && "dark:invert")}
                  />
                )}
                {tool}
              </a>
            );
          })}
        </div>

        {links.length > 0 && (
          <div className="flex flex-row w-full items-center justify-center gap-2 mt-6 flex-wrap px-5">
            {links.map(({ label, href }, index) => (
              <Button
                key={href}
                href={href}
                target="_blank"
                variant={index ? "outlined" : "primary"}
                className={index ? undefined : "dark:ring-1 dark:ring-inset dark:ring-white/25"}
                color="var(--accent)"
                leading={
                  /github\.com\/[^/]+\/[^/]+$/.test(href) ? (
                    <GitHubIcon width={24} height={24} />
                  ) : /^Download/.test(label) ? (
                    <Download />
                  ) : (
                    <ExternalLink />
                  )
                }
              >
                {label}
              </Button>
            ))}
          </div>
        )}

        <Story project={project} />
      </main>

      <div className="z-2 w-full flex items-center justify-center">
        <Footer backgroundColor="var(--project-background)" />
      </div>
    </div>
  );
}
