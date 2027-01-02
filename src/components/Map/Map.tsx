import cabins from "../../../assets/pictures/cabins.webp";
import { useLanguage } from "../../router";
import Highlight from "../Highlight/Highlight";
import Picture from "../Picture/Picture";
import Places from "./Places";

const Map = () => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col w-full -mt-12 relative overflow-hidden md:overflow-visible">
      <Places />

      <div className="absolute top-72 -left-45 hidden lg:block">
        <Picture
          src={cabins}
          alt={t("A row of white wooden beach cabins in soft pink evening light", "Une rangée de cabines de plage en bois blanc dans une douce lumière rose du soir")}
          description={t("Beach cabins on Noirmoutier, near where I lived.", "Des cabines de plage à Noirmoutier, pas loin de là où j’habitais.")}
          invert
        />
      </div>

      <div className="w-[80%] lg:w-[57%] ml-8 lg:ml-0 -mt-6 md:-mt-20 lg:-mt-40 flex flex-col items-start justify-start gap-6">
        <h2 className="text-4xl lg:text-5xl font-semibold">
          <Highlight>{t("Kia ora!", "Kia ora !")}</Highlight>
        </h2>
        <p className="opacity-80 text-md lg:text-lg">
          {t(
            "I spent two years at school in France, then moved home to Auckland. That’s 18,905 km, and you can’t move a lot further than that without starting to come back.",
            "J’ai passé deux ans à l’école en France, puis je suis rentré à Auckland. Ça fait 18\u00a0905\u00a0km, et on ne peut pas partir beaucoup plus loin sans commencer à revenir.",
          )}
          <br />
          <br />
          {t(
            "Then I got a job at a French bakery, so I’m not sure it worked.",
            "Ensuite j’ai trouvé du travail dans une boulangerie française, alors je ne suis pas sûr que ça ait marché.",
          )}
        </p>
      </div>
    </div>
  );
};

export default Map;
