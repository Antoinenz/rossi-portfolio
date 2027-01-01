import { motion } from "motion/react";
import { cards } from "../../content";
import ProjectCard from "./ProjectCard";

const Projects = () => {
  const initialAnimation = { scale: 0.9, opacity: 0, translateY: 40 };
  const finalAnimation = { scale: 1, opacity: 1, translateY: 0 };
  const transition = { type: "spring", duration: 0.9, bounce: 0.5 } as const;

  return (
    <div className="flex flex-col lg:flex-row gap-2 my-16 w-full lg:w-[136%] max-w-[calc(100vw-20px)]">
      {cards.map((card, index) => (
        <motion.div
          key={card.href}
          initial={initialAnimation}
          animate={finalAnimation}
          transition={{ ...transition, delay: 0.4 + index * 0.05 }}
          className="w-full"
        >
          <ProjectCard {...card} />
        </motion.div>
      ))}
    </div>
  );
};

export default Projects;
