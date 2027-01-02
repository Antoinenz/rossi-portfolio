import { pictureUrl, type Project } from "../../projects";
import Image from "../Image";
import Cover from "./Cover";

/** It's just there. Nothing on top of a project's page comes in by itself. */
const ProjectHeader = ({ project }: { project: Project }) => {
  const { icon, name } = project;
  return (
    <>
      <div className="relative w-full h-72 md:h-96 overflow-hidden bg-(--accent)">
        <Cover project={project} sizes="(max-width: 896px) 100vw, 896px" priority />
      </div>

      <div className="relative w-fit mx-auto flex justify-center h-24 md:h-36 -mt-16 drop-shadow-xl/25 transition-all ease-(--bezier-jiggle) duration-200 hover:scale-105 hover:-translate-y-2 hover:drop-shadow-xl/30">
        {icon ? (
          <Image src={pictureUrl(project, icon)} alt="" width={icon.width} height={icon.height} priority className="h-full w-auto rounded-[22%]" />
        ) : (
          <span
            aria-hidden="true"
            className="h-full aspect-square rounded-[22%] bg-(--accent) border border-white/25 text-white text-5xl md:text-7xl font-semibold flex items-center justify-center"
          >
            {name[0]}
          </span>
        )}
      </div>
    </>
  );
};

export default ProjectHeader;
