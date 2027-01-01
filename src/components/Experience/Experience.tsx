import type { ComponentType, SVGProps } from "react";
import tachyon from "../../../assets/brand/tachyon.webp";
import { links } from "../../content";
import { Code, Cutlery } from "../Icons/papicons";
import ExperienceItem from "./ExperienceItem";

const box = "w-[56px] h-[56px] shrink-0 rounded-lg border border-line shadow-sm";

const Tile = ({ Icon }: { Icon: ComponentType<SVGProps<SVGSVGElement>> }) => (
  <span className={`${box} vl-light flex items-center justify-center`}>
    <Icon width={30} height={30} />
  </span>
);

const Experience = () => {
  const experiences = [
    {
      logo: <img src={tachyon} alt="" width={56} height={56} className={box} />,
      title: "Founder and developer",
      company: "Tachyon Studios",
      location: "Auckland",
      date: "since 2023",
      description:
        "It started as a “company” I made up for a school project. Now it’s a small hobbyist studio with public web apps, which I design, write, host and fix when they break.",
      link: links.tachyon,
    },
    {
      logo: <Tile Icon={Cutlery} />,
      title: "Front of house",
      company: "A French bakery and café",
      location: "Auckland",
      date: "since late 2025, casual",
      description:
        "Serving customers, taking orders and payments, and keeping things moving when it’s busy. You can order in English or French.",
    },
    {
      logo: <Tile Icon={Code} />,
      title: "Web developer, self-taught",
      company: "rossi.nz",
      location: "Auckland and France",
      date: "since 2019",
      description:
        "It started in a website builder. Then came HTML, CSS and JavaScript by hand, then Python, then servers of my own.",
    },
  ];

  return (
    <div className="w-full pt-24 flex flex-col gap-10 px-4 md:px-6 lg:px-0">
      <h2 className="text-4xl lg:text-5xl font-light tracking-tight">Work experience</h2>

      {experiences.map((experience, index) => (
        <ExperienceItem key={experience.company} {...experience} delay={index * 0.05} />
      ))}
    </div>
  );
};

export default Experience;
