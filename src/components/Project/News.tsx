import type { Downloads } from "../../downloads";
import { useLanguage } from "../../router";

const days = { en: "en-NZ", fr: "fr-FR" };

/** What changed in the last version, as its release on GitHub says it. Those are always in English. */
export default function News({ version, page, news }: Downloads) {
  const { language, t } = useLanguage();
  if (!news) return null;
  const date = new Intl.DateTimeFormat(days[language], { dateStyle: "long" }).format(new Date(news.date));
  return (
    <section className="prose prose-lg prose-blue dark:prose-invert max-w-none px-6 pb-6 lg:px-12 lg:pb-12 lg:-mt-6">
      <h2 className="mt-0!">{t(`New in ${version}`, `Nouveau dans la ${version}`)}</h2>
      <p className="opacity-80">
        {date}
        {t("", ", en anglais")}
      </p>
      <ul lang="en">
        {news.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p>
        <a href={page} target="_blank" rel="noopener">
          {news.more ? t("The rest, and every other version", "La suite, et toutes les autres versions") : t("Every version", "Toutes les versions")}
        </a>
      </p>
    </section>
  );
}
