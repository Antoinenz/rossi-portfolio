import bugatti from "../../../assets/pictures/bugatti.webp";
import katsu from "../../../assets/pictures/katsu.webp";
import { useLanguage } from "../../router";
import Highlight from "../Highlight/Highlight";
import Picture from "../Picture/Picture";

const AboutMe = () => {
  const { t } = useLanguage();
  const containerClass =
    "flex flex-col md:flex-row items-center justify-center gap-16 md:gap-6 lg:gap-12 px-6 md:px-0";
  const textContainerClass = "w-full flex flex-col items-start justify-start gap-6";

  return (
    <div className="w-full my-12 flex flex-col gap-12 md:gap-24 relative">
      <div className={containerClass}>
        <div className={textContainerClass}>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
            {t(
              <>
                <Highlight>About</Highlight> me
              </>,
              <>
                <Highlight>À propos</Highlight> de moi
              </>,
            )}
          </h2>
          <p className="opacity-80 text-md lg:text-lg">
            {t(
              "My grandfather got me into coding. He also registered rossi.nz, back in 2015, and a few years later I started filling it with things.",
              "C’est mon grand-père qui m’a mis au code. C’est aussi lui qui a réservé rossi.nz, en 2015, et quelques années plus tard j’ai commencé à le remplir.",
            )}
            <br />
            <br />
            {t(
              "The oldest version I still have is mostly about a bunny named Bugatti. You could buy a ringtone for $5, cash.",
              "La plus vieille version que j’ai gardée parle surtout d’un lapin qui s’appelle Bugatti. On pouvait y acheter une sonnerie à 5 $, en liquide.",
            )}
          </p>
        </div>

        <div className="lg:mr-[-120px]">
          <Picture
            src={bugatti}
            alt={t("Two fluffy rabbits leaning on each other, one wearing a blue harness", "Deux lapins tout doux appuyés l’un contre l’autre, dont un avec un harnais bleu")}
            description={t("Bugatti and his sister, Bella. He had most of my first website to himself.", "Bugatti et sa sœur, Bella. Il avait presque tout mon premier site pour lui.")}
            width={24}
          />
        </div>
      </div>

      <div className={containerClass}>
        <div className="lg:ml-[-120px]">
          <Picture
            src={katsu}
            alt={t("The silhouette of a cat sitting on a wall, with the sun setting over hills behind it", "La silhouette d’un chat assis sur un mur, avec le soleil qui se couche derrière des collines")}
            description={t("Katsu. Good on camera, useless at reviewing code.", "Katsu. Très bon en photo, nul en relecture de code.")}
            width={24}
            rotate={-3}
            invert
          />
        </div>

        <div className={textContainerClass}>
          <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight">
            {t(
              <>
                <Highlight>My projects</Highlight> and why
              </>,
              <>
                <Highlight>Mes projets</Highlight> et pourquoi
              </>,
            )}
          </h2>
          <p className="opacity-80 text-md lg:text-lg">
            {t(
              "It’s nearly always a tool I wanted and couldn’t find. None of it is my job yet: it’s a hobby, practice, or a joke that got out of hand.",
              "C’est presque toujours un outil que je voulais et que je ne trouvais pas. Rien de tout ça n’est mon métier pour l’instant : c’est un loisir, de l’entraînement, ou une blague qui est allée trop loin.",
            )}
            <br />
            <br />
            {t(
              "The big one isn’t public, because it’s still far too buggy to hand to anyone. It’s a party host, for people who want good music at their event but don’t want a DJ.",
              "Le plus gros n’est pas public, parce qu’il a encore beaucoup trop de bugs pour que je le confie à quelqu’un. Il anime des soirées, pour ceux qui veulent de la bonne musique à leur fête mais pas de DJ.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutMe;
