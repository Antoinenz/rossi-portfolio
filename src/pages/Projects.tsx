import type { CSSProperties } from "react";
import Footer from "../components/Footer/Footer";
import GridIcon from "../components/Icons/Grid";
import Image from "../components/Image";
import Cover from "../components/Project/Cover";
import Filters from "../components/Projects/Filters";
import Row from "../components/Row";
import { filtered, useFilter } from "../filters";
import { inWords, listed, newestFirst, pictureUrl, type Project, useProjects, when } from "../projects";
import { useLanguage } from "../router";

const Letter = ({ project, className }: { project: Project; className: string }) => (
  <span
    aria-hidden="true"
    className={`bg-(--accent) text-white font-semibold flex items-center justify-center shrink-0 ${className}`}
  >
    {project.name[0]}
  </span>
);

const Icon = ({ project }: { project: Project }) =>
  project.icon ? (
    <Image
      src={pictureUrl(project, project.icon, project.icon.widths[0])}
      alt=""
      width={20}
      height={20}
      className="w-[20px] h-[20px] rounded-[22%]"
    />
  ) : (
    <Letter project={project} className="w-[20px] h-[20px] rounded-[22%] text-xs" />
  );

/** Without a banner: its icon on its own colour. */
const Banner = ({ project, early }: { project: Project; early: boolean }) => {
  const { banner, icon } = project;
  if (banner)
    return (
      <Cover
        project={project}
        sizes="(max-width: 768px) 100vw, 240px"
        priority={early}
        className="scale-100 group-hover:scale-103 transition-transform duration-200"
      />
    );
  return (
    <div className="absolute inset-0 bg-(--accent) flex items-center justify-center">
      {icon ? (
        <Image src={pictureUrl(project, icon)} alt="" width={64} height={64} className="w-16 h-16 rounded-[22%]" />
      ) : (
        <Letter project={project} className="w-16 h-16 rounded-[22%] text-3xl border border-white/25" />
      )}
    </div>
  );
};

export function Projects() {
  const all = useProjects();
  const projects = newestFirst(filtered(all, useFilter()));
  const { language, t, to } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen items-center justify-center pt-3 md:pt-5 lg:pt-12 overflow-x-hidden gap-8 pb-4 px-3 md:px-6 lg:px-0">
      <main
        tabIndex={-1}
        className="outline-none flex min-w-0 w-full max-w-4xl flex-col gap-10 px-6 lg:px-10 pt-12 lg:pt-16 pb-12 lg:pb-16 bg-paper rounded-2xl lg:rounded-3xl overflow-visible"
      >
        <div className="flex flex-col gap-6 w-full mt-4 lg:mt-0">
          <div className="flex flex-row items-center gap-3 opacity-100">
            <GridIcon fill="var(--foreground)" className="w-8 h-8 md:w-10 md:h-10" />
            <h1 className="text-3xl md:text-4xl tracking-tight font-semibold">{t("Projects", "Projets")}</h1>
          </div>

          <p>
            {t(
              "Apps, websites and tools I’ve made, newest first. Most of them are free and open source, so you can read the code or run them yourself.",
              "Des applis, des sites et des outils que j’ai faits, du plus récent au plus ancien. La plupart sont gratuits et open source, donc tu peux lire le code ou les faire tourner chez toi.",
            )}
          </p>

          <Filters projects={all} />
        </div>

        <div className="flex flex-col gap-9 md:gap-6 w-full">
          {projects.length === 0 && <p>{t("Nothing in here yet. Come back in a bit.", "Il n’y a encore rien ici. Reviens un peu plus tard.")}</p>}
          {projects.map((project, index) => {
            const words = inWords(project, language);
            return (
            <Row
              key={project.slug}
              href={to(`/projects/${project.slug}`)}
              cover={project.slug}
              style={{ "--accent": project.accent } as CSSProperties}
              picture={<Banner project={project} early={index < 3} />}
              icon={<Icon project={project} />}
              name={project.name}
              date={when(project.date, language)}
              title={words(project.line)}
              description={`${words(project.kind)}${t(", made with", ", avec")} ${listed(project.made, language)}`}
            />
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
