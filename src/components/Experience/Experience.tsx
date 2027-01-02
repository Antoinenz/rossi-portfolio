import type { ComponentType, SVGProps } from "react";
import tachyon from "../../../assets/brand/tachyon.webp";
import { links } from "../../content";
import { useLanguage } from "../../router";
import { Code, Cutlery } from "../Icons/papicons";
import ExperienceItem from "./ExperienceItem";

const box = "w-[56px] h-[56px] shrink-0 rounded-lg border border-line shadow-sm";

const Tile = ({ Icon }: { Icon: ComponentType<SVGProps<SVGSVGElement>> }) => (
  <span className={`${box} vl-light flex items-center justify-center`}>
    <Icon width={30} height={30} />
  </span>
);

const Experience = () => {
  const { t } = useLanguage();
  const experiences = [
    {
      logo: <img src={tachyon} alt="" width={56} height={56} className={box} />,
      title: t("Founder and developer", "Fondateur et développeur"),
      company: "Tachyon Studios",
      location: "Auckland",
      date: t("since 2023", "depuis 2023"),
      description:
        t(
          "It started as a “company” I made up for a school project. Now it’s a small hobbyist studio with public web apps, which I design, write, host and fix when they break.",
          "Au départ, c’était une « entreprise » inventée pour un projet d’école. Maintenant, c’est un petit studio amateur avec des applis web publiques, que je dessine, code, héberge et répare quand elles cassent.",
        ),
      link: links.tachyon,
    },
    {
      logo: <Tile Icon={Cutlery} />,
      title: t("Front of house", "Service en salle"),
      company: t("A French bakery and café", "Une boulangerie et café français"),
      location: "Auckland",
      date: t("since late 2025, casual", "depuis fin 2025, en extra"),
      description:
        t(
          "Serving customers, taking orders and payments, and keeping things moving when it’s busy. You can order in English or French.",
          "Je sers les clients, je prends les commandes et les paiements, et je fais avancer les choses quand il y a du monde. On peut commander en anglais ou en français.",
        ),
    },
    {
      logo: <Tile Icon={Code} />,
      title: t("Web developer, self-taught", "Développeur web, autodidacte"),
      company: "rossi.nz",
      location: t("Auckland and France", "Auckland et en France"),
      date: t("since 2019", "depuis 2019"),
      description:
        t(
          "It started in a website builder. Then came HTML, CSS and JavaScript by hand, then Python, then servers of my own.",
          "Ça a commencé dans un créateur de sites. Puis le HTML, le CSS et le JavaScript à la main, puis Python, puis mes propres serveurs.",
        ),
    },
  ];

  return (
    <div className="w-full pt-24 flex flex-col gap-10 px-4 md:px-6 lg:px-0">
      <h2 className="text-4xl lg:text-5xl font-light tracking-tight">{t("Work experience", "Expérience")}</h2>

      {experiences.map((experience, index) => (
        <ExperienceItem key={index} {...experience} delay={index * 0.05} />
      ))}
    </div>
  );
};

export default Experience;
