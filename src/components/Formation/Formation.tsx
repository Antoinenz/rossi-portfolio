import { Fragment } from "react";
import { useLanguage } from "../../router";
import FormationItem from "./FormationItem";

const Formation = () => {
  const { t } = useLanguage();
  const formations = [
    {
      year: "2027",
      establishment: t("High school", "Lycée"),
      city: "Auckland",
      title: "NCEA Level 3",
      subtitle: t("Final year of school", "La dernière année de lycée"),
      specificity: t("calculus, physics, computer science, French and media studies", "maths, physique, informatique, français et médias"),
      description: t("The plan after that is electrical engineering.", "Après, l’idée c’est le génie électrique."),
    },
    {
      year: t("2023 to 2025", "2023 à 2025"),
      establishment: "Collège",
      city: t("Vendée, France", "Vendée"),
      title: "Diplôme national du brevet",
      subtitle: t("The French middle school diploma", "Le diplôme de la fin du collège"),
      specificity: t("maths, sciences, history and French", "maths, sciences, histoire et français"),
      description: t("All of it taught and examined in French.", "Les cours et les examens, tout en français."),
    },
  ];

  return (
    <div className="w-full pt-24 flex flex-col gap-10 px-4 md:px-6 lg:px-0">
      <h2 className="text-4xl lg:text-5xl font-light tracking-tight">{t("My education", "Ma scolarité")}</h2>

      <div className="flex flex-col md:flex-row gap-8 px-1">
        {formations.map((formation, index) => (
          <Fragment key={formation.establishment}>
            {index > 0 && <div className="h-0.5 md:h-auto md:w-0.5 bg-line" />}
            <FormationItem {...formation} delay={index * 0.1} />
          </Fragment>
        ))}
      </div>
    </div>
  );
};

export default Formation;
