import cat from "../../assets/pictures/katsu-looking.webp";
import { Button } from "../components/Button/Button";
import GridIcon from "../components/Icons/Grid";
import HomeIcon from "../components/Icons/Home";
import Message from "../components/Message/Message";
import { useLanguage } from "../router";

export const NotFound = () => {
  const { t, to } = useLanguage();
  return (
  <Message
    title={t(
      <>
        There’s <span className="vl-highlight">nothing</span> here
      </>,
      <>
        Il n’y a <span className="vl-highlight">rien</span> ici
      </>,
    )}
    cat={{ src: cat, alt: t("Katsu, a black and white cat, sitting on the edge of the page and looking into the distance", "Katsu, un chat noir et blanc, assis sur le bord de la page, le regard au loin"), width: 676, height: 760 }}
    buttons={
      <>
        <Button leading={<HomeIcon />} href={to("/")}>
          {t("Back home", "Retour à l’accueil")}
        </Button>
        <Button variant="outlined" leading={<GridIcon />} href={to("/projects")}>
          {t("Projects", "Projets")}
        </Button>
      </>
    }
  >
    {t(
      "Katsu had a look around too. This page doesn’t exist, or it moved when I rebuilt the site.",
      "Katsu a cherché aussi. Cette page n’existe pas, ou elle a déménagé quand j’ai refait le site.",
    )}
  </Message>
  );
};
