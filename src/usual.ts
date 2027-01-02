/** French for the words that most projects have, so nobody has to send those. The server reads this too. */
const known: Record<string, string> = {
  Website: "Site web",
  "Web app": "Appli web",
  "Desktop app": "Appli de bureau",
  "Desktop apps": "Applis de bureau",
  "Mac app": "Appli Mac",
  "Windows app": "Appli Windows",
  "iPhone app": "Appli iPhone",
  "Mac and iPhone": "Mac et iPhone",
  "Chrome extension": "Extension Chrome",
  Download: "Télécharger",
  "Open the website": "Ouvrir le site",
};

export const usual = (english: string): string | undefined =>
  known[english] ??
  (/^Open \S+$|^Open (?!the |it$)[\w. -]+$|^Download for \w+$|^[\w. -]+ on GitHub$/.test(english)
    ? english
        .replace(/^Open /, "Ouvrir ")
        .replace(/^Download for /, "Télécharger pour ")
        .replace(/^Code on GitHub$/, "Le code sur GitHub")
        .replace(/ on GitHub$/, " sur GitHub")
    : undefined);
