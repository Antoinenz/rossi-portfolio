import { motion } from "motion/react";
import { GraduationHat } from "../Icons/papicons";

const FormationItem = ({
  year,
  establishment,
  city,
  title,
  subtitle,
  specificity,
  description,
  delay,
}: {
  year: string;
  establishment: string;
  city: string;
  title: string;
  subtitle: string;
  specificity: string;
  description: string;
  delay?: number;
}) => {
  return (
    <motion.div
      className="w-full flex flex-col gap-2"
      initial={{ scale: 0.95, y: 50, opacity: 0 }}
      whileInView={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ type: "spring", duration: 0.9, delay }}
    >
      <div className="px-2 py-0.5 border border-line-strong rounded-full w-fit mb-1">
        <p className="text-sm font-medium">{year}</p>
      </div>
      <div className="flex gap-2 items-center w-full">
        <GraduationHat width={20} height={20} className="w-[20px] h-[20px]" />
        <p className="font-semibold flex-1 truncate">{establishment}</p>
        <p className="font-regular opacity-65 truncate">{city}</p>
      </div>
      <h3 className="text-2xl tracking-tight leading-tight font-semibold">{title}</h3>
      <p className="text-sm opacity-65">
        {subtitle}
        <br />
        {specificity}
      </p>
      <p className="text-md">{description}</p>
    </motion.div>
  );
};

export default FormationItem;
