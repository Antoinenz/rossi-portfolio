import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";
import Footer from "../components/Footer/Footer";
import Actions from "../components/Project/Actions";
import News from "../components/Project/News";
import ProjectHeader from "../components/Project/ProjectHeader";
import Story from "../components/Project/Story";
import { tools as toolsList } from "../components/Project/tools";
import { useDownloads } from "../components/Project/useDownloads";
import { inWords, isGrey, useProjects, when } from "../projects";
import { useLanguage } from "../router";

/** "Live" goes without saying. */
const states = { live: { en: "", fr: "" }, "in progress": { en: ", in progress", fr: ", en cours" }, finished: { en: ", finished", fr: ", terminé" } };

const Fact = ({ name, whole, children }: { name: string; whole?: boolean; children: ReactNode }) => (
  <div className={clsx("flex flex-col gap-1 min-w-0", whole && "max-sm:col-span-2")}>
    <dt className="text-sm opacity-65">{name}</dt>
    <dd className="font-medium">{children}</dd>
  </div>
);

const Tool = ({ name }: { name: string }) => {
  const known = toolsList[name];
  if (!known) return <span>{name}</span>;
  return (
    <a
      className="relative after:absolute after:-inset-y-2.5 after:-inset-x-2 flex items-center gap-1.5 link-hidden"
      href={known.url}
      target="_blank"
      rel="noopener"
    >
      {known.icon && <img src={known.icon} alt="" width={20} height={20} className={clsx("w-5 h-5", known.black && "dark:invert")} />}
      {name}
    </a>
  );
};

export function Project({ slug }: { slug: string }) {
  const project = useProjects().find((one) => one.slug === slug)!;
  const { name, line, date, kind, status, made, accent } = project;
  const { language, t } = useLanguage();
  const words = inWords(project, language);
  const downloads = useDownloads(project);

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

        <div className="flex flex-col w-full items-center gap-1 mt-6 px-6 text-center">
          <h1 className="text-3xl md:text-4xl tracking-tight font-semibold">{name}</h1>
          <p className="text-lg opacity-80 text-balance">{words(line)}</p>
        </div>

        <Actions project={project} found={downloads} />

        <dl className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-x-6 sm:gap-x-12 gap-y-5 mt-7 mx-6 lg:mx-12 py-5 border-y border-line">
          <Fact name={t("Started", "Commencé")}>{when(date, language)}</Fact>
          <Fact name={t("Kind", "Genre")}>{words(kind) + states[status][language]}</Fact>
          <Fact name={t("Made with", "Fait avec")} whole>
            <span className="flex flex-row items-center gap-x-4 gap-y-3 flex-wrap">
              {made.map((tool) => (
                <Tool key={tool} name={tool} />
              ))}
            </span>
          </Fact>
        </dl>

        <Story project={project} />
        {downloads && <News {...downloads} />}
      </main>

      <div className="z-2 w-full flex items-center justify-center">
        <Footer backgroundColor="var(--project-background)" />
      </div>
    </div>
  );
}
