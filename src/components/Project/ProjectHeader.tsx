import { motion } from "motion/react";
import { useState } from "react";
import { growing } from "../../grow";
import { pictureUrl, type Project } from "../../projects";
import Image from "../Image";
import Cover from "./Cover";

const ProjectHeader = ({ project }: { project: Project }) => {
  const { banner, icon, name, slug } = project;
  // It grew out of the list, so it's there already.
  const [grown] = useState(growing);
  const [bannerLoaded, setBannerLoaded] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(!icon);

  return (
    <>
      <div data-cover={slug} className="relative w-full h-72 md:h-96 overflow-hidden rounded-t-2xl lg:rounded-t-3xl bg-(--accent)">
        {banner && (
          <motion.div
            initial={grown ? false : { scale: 1.1, opacity: 0 }}
            whileInView={bannerLoaded || grown ? { scale: 1, opacity: 1 } : undefined}
            transition={{ duration: 1.5, ease: [0, 0, 0, 1] }}
            className="relative w-full h-72 md:h-96"
          >
            <Cover project={project} sizes="(max-width: 896px) 100vw, 896px" priority onReady={() => setBannerLoaded(true)} />
          </motion.div>
        )}
      </div>

      <div data-icon className="relative w-fit mx-auto flex justify-center h-24 md:h-36 -mt-16 drop-shadow-xl/25 transition-all ease-(--bezier-jiggle) duration-200 hover:scale-105 hover:-translate-y-2 hover:drop-shadow-xl/30">
        <motion.div
          initial={grown ? false : { scale: 0.8, opacity: 0 }}
          animate={logoLoaded || grown ? { scale: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
          className="relative h-24 md:h-36 flex justify-center"
        >
          {icon ? (
            <Image
              src={pictureUrl(project, icon)}
              alt=""
              width={icon.width}
              height={icon.height}
              priority
              // The one from the list, until the big one is there.
              style={grown && !logoLoaded ? { background: `url("${pictureUrl(project, icon, icon.widths[0])}") center / 100% 100%` } : undefined}
              className="h-full w-auto rounded-[22%]"
              onReady={() => setLogoLoaded(true)}
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-full aspect-square rounded-[22%] bg-(--accent) border border-white/25 text-white text-5xl md:text-7xl font-semibold flex items-center justify-center"
            >
              {name[0]}
            </span>
          )}
        </motion.div>
      </div>
    </>
  );
};

export default ProjectHeader;
