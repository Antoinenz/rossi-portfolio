import { homepages, type Old, small } from "../archive";
import Footer from "../components/Footer/Footer";
import { Archive as ArchiveIcon } from "../components/Icons/papicons";
import Image from "../components/Image";
import Row from "../components/Row";
import { when } from "../projects";
import { useLanguage } from "../router";

const List = ({ title, sites, early }: { title: string; sites: Old[]; early?: boolean }) => {
  const { language } = useLanguage();
  return (
  <section className="flex flex-col gap-9 md:gap-6 w-full">
    <h2 className="text-2xl tracking-tight font-semibold">{title}</h2>
    {sites.map((site) => (
      <Row
        key={site.path}
        href={site.path}
        picture={
          <Image
            src={site.picture}
            alt=""
            fill
            priority={early}
            position="50% 0%"
            className="scale-100 group-hover:scale-103 transition-transform duration-200"
          />
        }
        name={site.name}
        date={site.date && when(site.date, language)}
        description={language === "fr" ? site.fr : site.text}
      />
    ))}
  </section>
  );
};

export function Archive() {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col min-h-screen items-center justify-start pt-3 md:pt-5 lg:pt-12 overflow-x-hidden gap-8 pb-4 px-3 md:px-6 lg:px-0">
      <main
        tabIndex={-1}
        className="outline-none flex min-w-0 w-full max-w-4xl flex-col gap-10 px-6 lg:px-10 pt-12 lg:pt-16 pb-12 lg:pb-16 bg-paper rounded-2xl lg:rounded-3xl overflow-visible"
      >
        <div className="flex flex-col gap-6 w-full mt-4 lg:mt-0">
          <div className="flex flex-row items-center gap-3 opacity-100">
            <ArchiveIcon className="w-8 h-8 md:w-10 md:h-10" />
            <h1 className="text-3xl md:text-4xl tracking-tight font-semibold">{t("Archive", "Archives")}</h1>
          </div>

          <p>
            {t(
              "Older versions of this site, and small pages I made while learning. They all still work, more or less.",
              "Les anciennes versions de ce site, et des petites pages que j’ai faites en apprenant. Tout marche encore, plus ou moins.",
            )}
          </p>
        </div>

        <List title={t("Homepages", "Pages d’accueil")} sites={homepages} early />
        <List title={t("Small pages", "Petites pages")} sites={small} />
      </main>

      <Footer />
    </div>
  );
}
