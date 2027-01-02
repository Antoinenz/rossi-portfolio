import { motion } from "motion/react";
import { useLanguage } from "../../router";
import { Gears, Tag, TextBubble, Users } from "../Icons/papicons";

const SoftSkills = () => {
  const { t } = useLanguage();
  const softskills = [
    {
      Icon: TextBubble,
      title: t("Two languages", "Deux langues"),
      description: t("English and French, at school and at work. I’ve sat exams in both.", "L’anglais et le français, à l’école comme au travail. J’ai passé des examens dans les deux."),
    },
    {
      Icon: Users,
      title: t("Good with people", "À l’aise avec les gens"),
      description:
        t(
          "I serve customers at the bakery, and I’m often behind a camera or a mixing desk at someone’s event.",
          "Je sers les clients à la boulangerie, et on me trouve souvent derrière une caméra ou une table de mixage à l’événement de quelqu’un.",
        ),
    },
    {
      Icon: Gears,
      title: t("Fixing my own mess", "Réparer mes bêtises"),
      description: t("I host what I make, so when something breaks at 11pm I’m the support team.", "J’héberge ce que je fais, alors quand un truc casse à 23 h, le support, c’est moi."),
    },
    {
      Icon: Tag,
      title: t("Keeping it small", "Rester petit"),
      description:
        t(
          "One app that runs on your own machine, with no telemetry and no Electron, unless there’s a really good reason.",
          "Une appli qui tourne sur ta propre machine, sans télémétrie et sans Electron, sauf s’il y a une très bonne raison.",
        ),
    },
  ];

  return (
    <div className="w-full mt-24 flex-col flex gap-8 px-6 lg:px-0">
      <h2 className="text-4xl lg:text-5xl font-light tracking-tight">{t("Soft skills", "Et à part ça")}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-8">
        {softskills.map(({ Icon, title, description }, index) => (
          <motion.div
            key={index}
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
