import type { CSSProperties } from "react";
import Footer from "../components/Footer/Footer";
import GridIcon from "../components/Icons/Grid";
import Image from "../components/Image";
import Row from "../components/Row";
import { listed, newestFirst, pictureSet, pictureUrl, type Project, useProjects, when } from "../projects";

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
      <Image
        src={pictureUrl(project, banner)}
        srcSet={pictureSet(project, banner)}
        sizes="(max-width: 768px) 100vw, 240px"
        alt=""
        fill
        priority={early}
        position={banner.show ?? "50% 0%"}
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
  const projects = newestFirst(useProjects());

  return (
    <div className="flex flex-col min-h-screen items-center justify-center pt-3 md:pt-5 lg:pt-12 overflow-x-hidden gap-8 pb-4 px-3 md:px-6 lg:px-0">
      <main
        tabIndex={-1}
        className="outline-none flex min-w-0 w-full max-w-4xl flex-col gap-10 px-6 lg:px-10 pt-12 lg:pt-16 pb-12 lg:pb-16 bg-paper rounded-2xl lg:rounded-3xl overflow-visible"
      >
        <div className="flex flex-col gap-6 w-full mt-4 lg:mt-0">
          <div className="flex flex-row items-center gap-3 opacity-100">
            <GridIcon fill="var(--foreground)" className="w-8 h-8 md:w-10 md:h-10" />
            <h1 className="text-3xl md:text-4xl tracking-tight font-semibold">Projects</h1>
          </div>

          <p>
            Apps, websites and tools I’ve made, newest first. Most of them are free and open source, so you can read the
            code or run them yourself.
          </p>
        </div>

        <div className="flex flex-col gap-6 w-full">
          {projects.length === 0 && <p>Nothing in here yet. Come back in a bit.</p>}
          {projects.map((project, index) => (
            <Row
              key={project.slug}
              href={`/projects/${project.slug}`}
              style={{ "--accent": project.accent } as CSSProperties}
              picture={<Banner project={project} early={index < 3} />}
              icon={<Icon project={project} />}
              name={project.name}
              date={when(project.date)}
              title={project.line}
              description={`${project.kind}, made with ${listed(project.made)}`}
            />
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
