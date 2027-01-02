import { address, links } from "../../content";
import { keepLanguage } from "../../language";
import { useLanguage } from "../../router";
import { toggleTheme } from "../../theme";
import GitHubBlueIcon from "../Icons/GitHubBlue";
import LinkedInBlueIcon from "../Icons/LinkedinBlue";
import MailIcon from "../Icons/Mail";
import NewspaperIcon from "../Icons/Newspaper";
import { ColorTheme, Globe } from "../Icons/papicons";
import AntoineRossiSVG from "./AntoineRossi";

interface FooterProps {
  backgroundColor?: string;
}

const small = "relative after:absolute after:-inset-3 flex items-center gap-2 text-sm text-white hover:text-[#A3C7FF] shrink-0";
const row = "relative after:absolute after:-inset-y-1.5 after:inset-x-0 flex gap-3 items-center hover:text-[#A3C7FF]";

export default function Footer({ backgroundColor = "var(--background)" }: FooterProps) {
  const { t, to, other } = useLanguage();
  return (
    <footer className="w-full bg-[#26214D] text-white mh-12 min-w-0 w-full max-w-4xl rounded-2xl lg:rounded-3xl p-10 lg:p-20 gap-10 flex flex-col overflow-hidden">
      <p className="text-white text-4xl lg:text-5xl font-light tracking-tight">
        {t("Up for a chat over a flat white or a", "Partant pour discuter autour d’un flat white ou d’un")} <span className="text-[#A3C7FF] font-medium">pain au chocolat</span>
        {t("?", "\u00a0?")}
      </p>

      <div className="flex flex-col lg:grid lg:grid-cols-2 gap-4 max-w-160">
        <a href={links.email} className={row}>
          <MailIcon />
          <p className="font-medium">{address}</p>
        </a>

        <a href={links.cv} target="_blank" className={row}>
          <NewspaperIcon width={32} height={32} viewBox="-1.5 -1.5 27 27" fill="#A3C7FF" />
          <p className="font-medium">{t("See my CV", "Voir mon CV, en anglais")}</p>
        </a>

        <a href={links.linkedin} target="_blank" rel="noopener" className={row}>
          <LinkedInBlueIcon />
          <p className="font-medium">LinkedIn</p>
        </a>

        <a href={links.github} target="_blank" rel="noopener" className={row}>
          <GitHubBlueIcon />
          <p className="font-medium">GitHub</p>
        </a>
      </div>

      <div className="flex flex-col items-start gap-5 lg:flex-row lg:items-end lg:justify-between">
        <p className="text-white/60 text-sm">
          {t("© 2027 Antoine Rossi, for the photos and the words", "© 2027 Antoine Rossi, pour les photos et les textes")}
          <br />
          {t("The design and its code are by", "Le design et son code sont de")}{" "}
          <a href="https://vincelinise.com" target="_blank" rel="noopener" className="link-hidden-stale text-white">
            Vince Linise
          </a>
          {t(", under a", ", sous")}{" "}
          <a
            href="https://github.com/ecnivtwelve/vincelinise.com/blob/main/LICENSE"
            target="_blank"
            rel="noopener"
            className="link-hidden-stale text-white"
          >
            {t("free licence", "licence libre")}
          </a>
          .
          <br />
          {t("My icon and colours are on the", "Mon icône et mes couleurs sont sur la")}{" "}
          <a href={to("/brand")} className="link-hidden-stale text-white">
            {t("brand page", "page identité")}
          </a>
          {t(", and what I count on the", ", et ce que je compte sur la")}{" "}
          <a href={to("/privacy")} className="link-hidden-stale text-white">
            {t("privacy page", "page vie privée")}
          </a>
          .
        </p>
        <div className="flex flex-row lg:flex-col gap-x-8 gap-y-6 shrink-0">
          <a href={other.href} hrefLang={other.language} lang={other.language} onClick={() => keepLanguage(other.language)} className={small}>
            <Globe width={20} height={20} />
            {t("En français", "In English")}
          </a>
          <button type="button" onClick={toggleTheme} className={small}>
            <ColorTheme width={20} height={20} />
            <span className="dark:hidden">{t("Dark mode", "Mode sombre")}</span>
            <span className="hidden dark:inline">{t("Light mode", "Mode clair")}</span>
          </button>
        </div>
      </div>

      <div className="w-full flex justify-center -mb-30">
        <div className="w-[1322px]">
          <AntoineRossiSVG fill={backgroundColor} />
        </div>
      </div>
    </footer>
  );
}
