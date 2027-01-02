/** English lives at /projects, and French at /fr/projects. */
export type Language = "en" | "fr";

export const split = (path: string): { language: Language; page: string } =>
  path === "/fr" || path.startsWith("/fr/") ? { language: "fr", page: path.slice(3) || "/" } : { language: "en", page: path };

export const addressIn = (language: Language, page: string) => (language === "en" ? page : page === "/" ? "/fr" : `/fr${page}`);

/** French puts a space before ; : ! ? % and inside « », where a line may not break. */
const spaced = (words: string) => words.replace(/ ([;:!?»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

export const pick = <T>(language: Language, en: T, fr: T): T =>
  language === "en" ? en : typeof fr === "string" ? (spaced(fr) as T) : fr;

/** From then on, index.html doesn't send a browser that's in French to the French page any more. */
export const keepLanguage = (language: Language) => {
  try {
    localStorage.setItem("language", language);
  } catch {
    // Storage can be blocked. Then it asks the browser again next time.
  }
};
