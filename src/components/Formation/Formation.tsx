import { Fragment } from "react";
import FormationItem from "./FormationItem";

const Formation = () => {
  const formations = [
    {
      year: "2027",
      establishment: "High school",
      city: "Auckland",
      title: "NCEA Level 3",
      subtitle: "Final year of school",
      specificity: "calculus, physics, computer science, French and media studies",
      description: "The plan after that is electrical engineering.",
    },
    {
      year: "2023 to 2025",
      establishment: "Collège",
      city: "Vendée, France",
      title: "Diplôme national du brevet",
      subtitle: "The French middle school diploma",
      specificity: "maths, sciences, history and French",
      description: "All of it taught and examined in French.",
    },
  ];

  return (
    <div className="w-full pt-24 flex flex-col gap-10 px-4 md:px-6 lg:px-0">
      <h2 className="text-4xl lg:text-5xl font-light tracking-tight">My education</h2>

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
