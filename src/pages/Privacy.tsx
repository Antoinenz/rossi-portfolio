import type { ReactNode } from "react";
import Footer from "../components/Footer/Footer";
import { address, links } from "../content";
import { useLanguage } from "../router";

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-3 max-w-[65ch]">
    <h2 className="text-2xl tracking-tight font-semibold">{title}</h2>
    {children}
  </section>
);

/** The same as docs/legal/privacy.md. What it says about counting is server/visits.ts. */
export function Privacy() {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col min-h-screen items-center justify-start pt-3 md:pt-5 lg:pt-12 overflow-x-hidden gap-8 pb-4 px-3 md:px-6 lg:px-0">
      <main
        tabIndex={-1}
        className="outline-none flex min-w-0 w-full max-w-4xl flex-col gap-10 px-6 lg:px-10 pt-12 lg:pt-16 pb-12 lg:pb-16 bg-paper rounded-2xl lg:rounded-3xl overflow-visible"
      >
        <div className="flex flex-col gap-6 w-full mt-4 lg:mt-0 max-w-[65ch]">
          <h1 className="text-3xl md:text-4xl tracking-tight font-semibold">{t("Privacy", "Vie privée")}</h1>
          <p>
            {t(
              "I count how often pages get opened, because I like to know if anybody reads them. I don’t know who you are, and there are no cookies, ads or accounts.",
              "Je compte combien de fois les pages sont ouvertes, parce que j’aime savoir si quelqu’un les lit. Je ne sais pas qui tu es, et il n’y a ni cookies, ni pub, ni comptes.",
            )}
          </p>
        </div>

        <Part title={t("What I count", "Ce que je compte")}>
          <p>
            {t(
              "For each day: how many people came and from which country, which pages they opened and at what hour, the kind of device and browser, which site had the link they followed, which addresses didn’t exist, and which apps got downloaded.",
              "Pour chaque jour : combien de personnes sont venues et de quel pays, quelles pages elles ont ouvertes et à quelle heure, le genre d’appareil et de navigateur, quel site avait le lien qu’elles ont suivi, quelles adresses n’existaient pas, et quelles applis ont été téléchargées.",
            )}
          </p>
          <p>
            {t(
              "Those are only totals, like “12 from France”. They’re on my own server and nobody else gets them. They’re there to stay, since there’s nobody in them.",
              "Ce sont seulement des totaux, comme « 12 depuis la France ». Ils sont sur mon propre serveur et personne d’autre ne les reçoit. Ils y restent, puisqu’il n’y a personne dedans.",
            )}
          </p>
          <p>
            {t(
              "To not count you twice, the server turns your IP address into a code that can’t be turned back, once by itself and once together with the name of your browser. It only remembers those until the day is over, and never writes them down.",
              "Pour ne pas te compter deux fois, le serveur transforme ton adresse IP en un code qu’on ne peut pas retransformer, une fois toute seule et une fois avec le nom de ton navigateur. Il ne s’en souvient que jusqu’à la fin de la journée, et ne les écrit nulle part.",
            )}
          </p>
          <p>
            {t(
              "If your browser asks sites not to track it (Do Not Track or Global Privacy Control), your visit isn’t counted at all. The old sites in the archive don’t count anything.",
              "Si ton navigateur demande aux sites de ne pas le suivre (Do Not Track ou Global Privacy Control), ta visite n’est pas comptée du tout. Les vieux sites des archives ne comptent rien.",
            )}
          </p>
        </Part>

        <Part title={t("What stays in your browser", "Ce qui reste dans ton navigateur")}>
          <p>
            {t(
              "Light or dark, if you picked one in the footer. Your language, if you picked that. And how far down each page you were, so going back puts you in the same place, until you close the tab. A few old pages in the archive keep their own settings. None of it is sent to me.",
              "Le mode clair ou sombre, si tu en as choisi un en bas de page. La langue, si tu l’as choisie. Et jusqu’où tu étais descendu dans chaque page, pour te remettre au même endroit quand tu reviens en arrière, jusqu’à ce que tu fermes l’onglet. Quelques vieilles pages des archives gardent leurs propres réglages. Rien de tout ça ne m’est envoyé.",
            )}
          </p>
        </Part>

        <Part title={t("Who else is involved", "Qui d’autre est là")}>
          <p>
            {t("The site runs on a computer at my house, and", "Le site tourne sur un ordinateur chez moi, et")}{" "}
            <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener" className="link">
              Cloudflare
            </a>{" "}
            {t(
              "stands in front of it. They pass every request on, so they see your IP address, and they use it to keep attacks out.",
              "se tient devant. Toutes les demandes passent par eux, donc ils voient ton adresse IP, et ils s’en servent pour bloquer les attaques.",
            )}
          </p>
          <p>
            {t("A download button gets its file from", "Un bouton de téléchargement va chercher son fichier chez")}{" "}
            <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener" className="link">
              GitHub
            </a>
            {t(
              ". In the archive, the old Surf page shows a camera that belongs to another site. Everything else, the fonts too, comes from here.",
              ". Dans les archives, la vieille page Surf montre une caméra qui appartient à un autre site. Tout le reste, même les polices, vient d’ici.",
            )}
          </p>
        </Part>

        <Part title={t("Questions", "Des questions ?")}>
          <p>
            {t("Write to me at", "Écris-moi à")}{" "}
            <a href={links.email} className="link">
              {address}
            </a>
            {t(
              ". If you email me, I have your address and what you wrote, and I’ll delete them if you ask.",
              ". Si tu m’écris, j’ai ton adresse et ton message, et je les efface si tu me le demandes.",
            )}
          </p>
          <p className="opacity-65">{t("Last changed on 3 January 2027.", "Dernière modification le 3 janvier 2027.")}</p>
        </Part>
      </main>

      <Footer />
    </div>
  );
}
