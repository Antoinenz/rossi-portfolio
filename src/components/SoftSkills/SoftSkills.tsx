import { motion } from "motion/react";
import { Gears, Tag, TextBubble, Users } from "../Icons/papicons";

const SoftSkills = () => {
  const softskills = [
    {
      Icon: TextBubble,
      title: "Two languages",
      description: "English and French, at school and at work. I’ve sat exams in both.",
    },
    {
      Icon: Users,
      title: "Good with people",
      description:
        "I serve customers at the bakery, and I’m often behind a camera or a mixing desk at someone’s event.",
    },
    {
      Icon: Gears,
      title: "Fixing my own mess",
      description: "I host what I make, so when something breaks at 11pm I’m the support team.",
    },
    {
      Icon: Tag,
      title: "Keeping it small",
      description:
        "One app that runs on your own machine, with no telemetry and no Electron, unless there’s a really good reason.",
    },
  ];

  return (
    <div className="w-full mt-24 flex-col flex gap-8 px-6 lg:px-0">
      <h2 className="text-4xl lg:text-5xl font-light tracking-tight">Soft skills</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-8">
        {softskills.map(({ Icon, title, description }, index) => (
          <motion.div
            key={title}
            className="w-full flex flex-col gap-2"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.1 + index * 0.05, duration: 0.5, type: "spring" }}
          >
            <div className="flex items-center gap-2">
              <Icon />
              <h3 className="text-xl font-semibold">{title}</h3>
            </div>
            <p className="opacity-70 leading-relaxed">{description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default SoftSkills;
