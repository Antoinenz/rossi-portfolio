import { motion } from "motion/react";
import { links, runs } from "../../content";
import { useLanguage } from "../../router";
import { Button } from "../Button/Button";
import Highlight from "../Highlight/Highlight";
import GitHubIcon from "../Icons/GitHub";
import GridIcon from "../Icons/Grid";
import NewspaperIcon from "../Icons/Newspaper";
import User from "./User";

export default function Hero() {
  const { t, to } = useLanguage();
  const initialAnimation = { scale: 0.9, opacity: 0, translateY: 40 };
  const finalAnimation = { scale: 1, opacity: 1, translateY: 0 };
  const transition = { type: "spring", duration: 0.9, bounce: 0.5 } as const;

  return (
    <div className="w-full items-center justify-center flex flex-col gap-5 max-w-2xl">
      <User />

      <motion.h1
        initial={initialAnimation}
        animate={finalAnimation}
        transition={{ ...transition, delay: 0.1 }}
        className="text-3xl md:text-[2.5rem] tracking-tight leading-[2.8rem] md:leading-[2.9rem] text-center mt-[-10px]"
      >
        {t("Yo, it’s", "Yo, moi c’est")} <Highlight delay={0.2}>Antoine Rossi</Highlight>
        {"\u00a0,"}
        <br />
        <Highlight delay={0.5} className="vl-light">
          {t("photographer", "photographe")}
        </Highlight>{" "}
        & <span className="whitespace-nowrap">{t("full-stack dev", "dév full-stack")}</span>
      </motion.h1>

      <motion.p
        className="text-center"
        initial={initialAnimation}
        animate={finalAnimation}
        transition={{ ...transition, delay: 0.2 }}
      >
        {t("Kiwi and French, living in Auckland. I build", "Kiwi et français, j’habite à Auckland. Je fais des")}{" "}
        <a className="link" href={to("/projects")}>
          {t("small, fast things", "petites choses rapides")}
        </a>{" "}
        {t("you can run on your own machine, and take", "à faire tourner sur ta propre machine, et des")}{" "}
        <a className="link" href={links.gallery} target="_blank" rel="noopener">
          {t("photos", "photos")}
        </a>{" "}
        {t("of the city, the sea and a cat.", "de la ville, de la mer et d’un chat.")}
      </motion.p>

      <motion.div className="flex gap-2">
        <motion.div
          initial={initialAnimation}
          animate={finalAnimation}
          transition={{ ...transition, delay: 0.35 }}
          className="hidden md:block"
        >
          <Button variant="outlined" leading={<GridIcon />} href={to("/projects")}>
            {t("Projects", "Projets")}
          </Button>
        </motion.div>

        <motion.div
          initial={initialAnimation}
          animate={finalAnimation}
          transition={{ ...transition, delay: 0.3 }}
        >
          <Button leading={<NewspaperIcon />} href={links.cv} target="_blank">
            {t("See my CV", "Voir mon CV")}
          </Button>
        </motion.div>

        <motion.div
          initial={initialAnimation}
          animate={finalAnimation}
          transition={{ ...transition, delay: 0.35 }}
        >
          <Button
            href={links.github}
            target="_blank"
            variant="outlined"
            leading={<GitHubIcon width={24} height={24} viewBox="1.25 1.25 29.5 29.5" />}
          >
            GitHub
          </Button>
        </motion.div>
      </motion.div>

      <div className="flex gap-4 flex-col items-center mt-2">
        <motion.div
          initial={initialAnimation}
          animate={finalAnimation}
          transition={{ ...transition, delay: 0.4 }}
        >
          <motion.p className="opacity-65">{t("I also run", "Je m’occupe aussi de")}</motion.p>
        </motion.div>
        <motion.ul
          className="flex flex-wrap justify-center gap-x-5 gap-y-3 md:gap-6 items-center"
          initial={initialAnimation}
          animate={finalAnimation}
          transition={{ ...transition, delay: 0.5 }}
        >
          {runs.map((site) => (
            <li key={site.name}>
              <a
                href={site.href}
                target="_blank"
                rel="noopener"
                className="group relative after:absolute after:-inset-y-2 after:inset-x-0 flex items-center gap-2"
              >
                <img src={site.logo} alt="" width={28} height={28} className="rounded-[22%] ring-1 ring-foreground/10" />
                <span className="text-lg font-semibold tracking-tight opacity-65 group-hover:opacity-100 transition-opacity">
                  {site.name}
                </span>
              </a>
            </li>
          ))}
        </motion.ul>
      </div>
    </div>
  );
}
