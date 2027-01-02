import { motion } from "motion/react";
import { cards } from "../../content";
import { growing } from "../../grow";
import { useLanguage } from "../../router";
import ProjectCard from "./ProjectCard";

const Projects = () => {
  const { language, to } = useLanguage();
  const initialAnimation = { scale: 0.9, opacity: 0, translateY: 40 };
  const finalAnimation = { scale: 1, opacity: 1, translateY: 0 };
  const transition = { type: "spring", duration: 0.9, bounce: 0.5 } as const;

  return (
    <div className="flex flex-col lg:flex-row gap-2 my-16 w-full lg:w-[136%] max-w-[calc(100vw-20px)]">
      {cards.map(({ slug, type, title, info, ...card }, index) => (
        <motion.div
          key={slug}
          initial={growing ? false : initialAnimation}
          animate={finalAnimation}
          transition={{ ...transition, delay: 0.4 + index * 0.05 }}
          className="w-full"
        >
          <ProjectCard
            {...card}
            slug={slug}
            href={to(`/projects/${slug}`)}
            type={type[language]}
            title={title[language]}
            info={info[language]}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default Projects;
