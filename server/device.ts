// What a browser says it is, in words people use.
const known = (agent: string, all: [RegExp, string][], other: string) => all.find(([rule]) => rule.test(agent))?.[1] ?? other;

/** An iPad says it's a Mac, unless somebody asked it not to. */
export const deviceOf = (agent = "") =>
  known(agent, [[/iPhone|iPod/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"], [/Windows/, "Windows"], [/CrOS/, "Chromebook"], [/Macintosh|Mac OS X/, "Mac"], [/Linux|X11/, "Linux"]], "Other");

/** Most of them also say they're Chrome or Safari, so those come last. */
export const browserOf = (agent = "") =>
  known(
    agent,
    [
      [/Instagram|FBAN|FBAV|LinkedInApp|Snapchat|TikTok|musical_ly|GSA\//, "Inside an app"],
      [/Edg(e|A|iOS)?\//, "Edge"],
      [/OPR\/|OPiOS/, "Opera"],
      [/SamsungBrowser/, "Samsung Internet"],
      [/Firefox|FxiOS/, "Firefox"],
      [/Chrome|CriOS|Chromium/, "Chrome"],
      [/Safari/, "Safari"],
    ],
    "Other",
  );
