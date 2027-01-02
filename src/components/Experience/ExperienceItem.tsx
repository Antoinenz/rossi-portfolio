import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useLanguage } from "../../router";

const ExperienceItem = ({
  logo,
  title,
  company,
  location,
  date,
  description,
  delay,
  link,
}: {
  logo: ReactNode;
  title: string;
  company: string;
  location: string;
  date: string;
  description: string;
  delay?: number;
  link?: string;
}) => {
  return (
    <motion.div
      className="flex flex-row gap-4"
      initial={{ scale: 0.95, y: 50, opacity: 0 }}
      whileInView={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ type: "spring", duration: 0.9, delay }}
    >
      {logo}

      <div>
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-md font-semibold">
          {link ? (
            <a className="link-hidden" href={link} target="_blank" rel="noopener">
              {company}
            </a>
          ) : (
            company
          )}
          <span className="opacity-65 font-normal">{useLanguage().t(", in ", ", à ")}</span>
          {location}
        </p>
        <p className="opacity-65">{date}</p>
        <p className="mt-3">{description}</p>
      </div>
    </motion.div>
  );
};

export default ExperienceItem;
