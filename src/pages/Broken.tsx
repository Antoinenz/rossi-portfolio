import cat from "../../assets/pictures/katsu-sniffing.webp";
import { Button } from "../components/Button/Button";
import HomeIcon from "../components/Icons/Home";
import Message from "../components/Message/Message";
import { useLanguage } from "../router";

/** What the server sends when it trips over itself. It comes without scripts, so the links are plain ones. */
export const Broken = () => {
  const { t, to } = useLanguage();
  return (
  <Message
    title={t(
      <>
        Something <span className="vl-highlight">broke</span>
      </>,
      <>
        Quelque chose a <span className="vl-highlight">cassé</span>
      </>,
    )}
    cat={{ src: cat, alt: t("Katsu the cat, head down, sniffing at the edge of the page", "Katsu le chat, tête baissée, qui renifle le bord de la page"), width: 925, height: 480 }}
    low
    buttons={
      <>
        <Button href="">{t("Try again", "Réessayer")}</Button>
        <Button variant="outlined" leading={<HomeIcon />} href={to("/")}>
          {t("Back home", "Retour à l’accueil")}
        </Button>
      </>
    }
  >
    {t(
      "It wasn’t you, and for once it wasn’t the cat. The server had a problem with this page.",
      "Ce n’est pas toi, et pour une fois ce n’est pas le chat non plus. Le serveur a eu un souci avec cette page.",
    )}
  </Message>
  );
};
