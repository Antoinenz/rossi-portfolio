import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import lightroom from "../../../assets/skills/lightroomclassic.svg";
import rust from "../../../assets/skills/rust.svg";
import swift from "../../../assets/skills/swift.svg";
import typescript from "../../../assets/skills/typescript.svg";
import { useLanguage } from "../../router";
import Proxmox from "./Proxmox";
import {
  SkillsDetailLightroom,
  SkillsDetailProxmox,
  SkillsDetailRust,
  SkillsDetailSwift,
  SkillsDetailTypeScript,
} from "./SkillsDetail";

const logo = (src: string, className?: string) => <img src={src} alt="" width={48} height={48} className={className} />;

const skills = [
  {
    slug: "rust",
    icon: logo(rust, "dark:invert"),
    title: "Rust",
    type: { en: "Desktop apps and servers", fr: "Applis de bureau et serveurs" },
    component: SkillsDetailRust,
  },
  {
    slug: "typescript",
    icon: logo(typescript),
    title: "TypeScript",
    type: { en: "Websites and phone apps", fr: "Sites web et applis mobiles" },
    component: SkillsDetailTypeScript,
  },
  {
    slug: "swift",
    icon: logo(swift),
    title: "Swift",
    type: { en: "Mac and iPhone apps", fr: "Applis Mac et iPhone" },
    component: SkillsDetailSwift,
  },
  {
    slug: "proxmox",
    icon: <Proxmox />,
    title: "Proxmox",
    type: { en: "My own servers at home", fr: "Mes serveurs à la maison" },
    component: SkillsDetailProxmox,
  },
  {
    slug: "lightroom",
    icon: logo(lightroom),
    title: "Lightroom",
    type: { en: "Sorting and editing photos", fr: "Trier et retoucher mes photos" },
    component: SkillsDetailLightroom,
  },
];

const Skills = () => {
  const { language, t } = useLanguage();
  const [selectedSkill, setSelectedSkill] = useState<string | null>("rust");
  const selected = skills.find((skill) => skill.slug === selectedSkill);

  return (
    <div className="w-full mt-2 mb-12 flex-col flex gap-4 px-4 lg:px-0">
      <h2 className="text-4xl lg:text-5xl font-light tracking-tight">{t("Technical skills", "Compétences techniques")}</h2>

      <div className="w-full flex gap-2 flex-col lg:flex-row mt-4">
        {skills.map((skill, index) => (
          <motion.div
            key={skill.slug}
            className="flex-1"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.1 + index * 0.1, duration: 0.7, type: "spring" }}
          >
            <div
              className={clsx(
                "relative h-full flex p-4 flex-row lg:flex-col items-center justify-start lg:justify-center bg-card border shadow-md rounded-xl gap-4 lg:gap-0 hover:shadow-lg hover:-translate-y-1 transition-all duration-150 lg:active:scale-95 border-line",
                selectedSkill === skill.slug
                  ? "lg:border-line-strong lg:-translate-y-1"
                  : "lg:hover:border-line-strong",
              )}
            >
              {skill.icon}
              <div className="lg:mt-3 lg:gap-1 flex flex-col items-start lg:items-center">
                <p className="lg:text-center text-lg font-semibold leading-6 tracking-tight">{skill.title}</p>
                <p className="font-sm lg:text-center opacity-65">{skill.type[language]}</p>
              </div>
              {/* The details only fit next to each other, so on a phone there's nothing to open. */}
              <button
                type="button"
                className="hidden lg:block absolute inset-0 rounded-xl"
                aria-label={skill.title}
                aria-expanded={selectedSkill === skill.slug}
                aria-controls="skill-detail"
                onClick={() => setSelectedSkill(selectedSkill === skill.slug ? null : skill.slug)}
              />
            </div>
          </motion.div>
        ))}
      </div>

      <div
        id="skill-detail"
        className={clsx("hidden lg:block transition-height duration-300", selectedSkill ? "h-112" : "h-1")}
      >
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 0.1, duration: 0.5, type: "spring" } }}
              exit={{ opacity: 0, y: -30, scale: 0.95, transition: { duration: 0.15, ease: "easeIn" } }}
              className="h-112 w-full relative bg-card rounded-[20px] border border-line shadow-md"
            >
              <AnimatePresence>
                <motion.div
                  key={selected.slug}
                  className="w-full h-full absolute h-112"
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 0.1, duration: 0.5, type: "spring" } }}
                  exit={{ opacity: 0, y: -30, scale: 0.95, transition: { duration: 0.15, ease: "easeIn" } }}
                >
                  <selected.component />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Skills;
