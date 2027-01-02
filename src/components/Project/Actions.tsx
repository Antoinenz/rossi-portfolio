import { type ReactNode, useSyncExternalStore } from "react";
import type { Language } from "../../language";
import { type Downloads, releases, type System, systems } from "../../downloads";
import { inWords, listed, type Project } from "../../projects";
import { useLanguage } from "../../router";
import { Button } from "../Button/Button";
import GitHubIcon from "../Icons/GitHub";
import { Download, ExternalLink, ScreenSharing, Unavailable } from "../Icons/papicons";

const names: Record<System, string> = { mac: "Mac", windows: "Windows", linux: "Linux" };

/** An iPad says it's a Mac, but no Mac has a touch screen. */
function thisDevice(): System | "phone" {
  const agent = navigator.userAgent;
  if (/android|iphone|ipad|ipod|mobile/i.test(agent)) return "phone";
  if (/macintosh/i.test(agent)) return navigator.maxTouchPoints > 1 ? "phone" : "mac";
  return /windows/i.test(agent) ? "windows" : "linux";
}
const never = () => () => {};

const sized = (bytes: number, language: Language) =>
  `${(bytes / 1e6).toLocaleString(language, { maximumFractionDigits: bytes < 1e7 ? 1 : 0 })} ${language === "fr" ? "Mo" : "MB"}`;

const full = "max-sm:w-full max-sm:h-12";
const main = { color: "var(--accent)", className: `${full} sm:min-w-56 dark:ring-1 dark:ring-inset dark:ring-white/25` };

const Buttons = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col sm:flex-row sm:flex-wrap w-full max-w-sm sm:max-w-none items-center justify-center gap-3 sm:gap-2">
    {children}
  </div>
);

const LinkButton = ({ link: { label, href }, first }: { link: Project["links"][number]; first?: boolean }) => (
  <Button
    href={href}
    target="_blank"
    {...(first ? main : { variant: "outlined", className: full })}
    leading={/github\.com\/[^/]+\/[^/]+$/.test(href) ? <GitHubIcon width={24} height={24} /> : <ExternalLink />}
  >
    {label}
  </Button>
);

/** Starts the download for the computer it's on. None of these open on a phone, so there it sends the page on. */
function WithDownload({ project, label, page, found }: { project: Project; label: string; page: string; found?: Downloads }) {
  const { slug, name, links } = project;
  const device = useSyncExternalStore(never, thisDevice, () => undefined);
  const { language, t, to } = useLanguage();
  const words = inWords(project, language);

  const there = systems.filter((system) => found?.files[system]);
  const onPhone = device === "phone";
  const canSend = onPhone && "share" in navigator;
  const own = there.find((system) => system === device);
  // An app for one system is offered to everybody, but not as if it runs there.
  const system = own ?? (there.length === 1 ? there[0] : undefined);
  const file = system && found?.files[system];

  const facts = [
    onPhone ? there.length > 0 && `${t("For", "Pour")} ${listed(there.map((one) => names[one]), language)}` : file && !own && `${t("Only for", "Seulement pour")} ${names[system]}`,
    found?.version && `Version ${found.version}`,
    !onPhone && file && sized(file.size, language),
  ].filter(Boolean);

  return (
    <>
      <Buttons>
        {canSend ? (
          <Button
            {...main}
            leading={<ScreenSharing />}
            // Closing the sheet again counts as an error.
            onClick={() => void navigator.share({ title: name, url: `${location.origin}${to(`/projects/${slug}`)}` }).catch(() => {})}
          >
            {t("Send to your computer", "Envoyer sur ton ordinateur")}
          </Button>
        ) : onPhone ? (
          <Button {...main} href={page} target="_blank" leading={<Download />}>
            {t("See all downloads", "Voir les téléchargements")}
          </Button>
        ) : (
          <Button {...main} href={`/download/${slug}${system ? `?for=${system}` : ""}`} rel="nofollow" leading={<Download />}>
            {system ? `${t("Download for", "Télécharger pour")} ${names[system]}` : label}
          </Button>
        )}
        {links.filter(({ href }) => href !== page).map((link) => (
          <LinkButton key={link.href} link={{ ...link, label: words(link.label) }} />
        ))}
      </Buttons>
      <p className="text-sm min-h-5 -mt-1">
        <span className="opacity-65">{facts.join(" · ")}</span>
        {(canSend || !onPhone) && (
          <>
            {facts.length > 0 && <span className="opacity-65"> · </span>}
            <a
              href={page}
              target="_blank"
              rel="noopener"
              className="relative whitespace-nowrap after:absolute after:-inset-x-2 after:-inset-y-3 underline underline-offset-2 decoration-line-strong hover:decoration-current"
            >
              {t("All downloads", "Tous les téléchargements")}
            </a>
          </>
        )}
      </p>
    </>
  );
}

/** The links of a project, as buttons. */
export default function Actions({ project, found }: { project: Project; found?: Downloads }) {
  const { links, notYet } = project;
  const { language, t } = useLanguage();
  const words = inWords(project, language);
  const download = links.find(({ href }) => releases.test(href));
  if (!links.length && !notYet) return null;
  return (
    <div className="flex flex-col w-full items-center gap-3 mt-6 px-6 text-center">
      {download ? (
        <WithDownload project={project} label={words(download.label)} page={download.href} found={found} />
      ) : (
        <Buttons>
          {notYet && (
            <Button disabled className={full} leading={<Unavailable />}>
              {t("Not available yet", "Pas encore disponible")}
            </Button>
          )}
          {links.map((link, index) => (
            <LinkButton key={link.href} link={{ ...link, label: words(link.label) }} first={!index && !notYet} />
          ))}
        </Buttons>
      )}
    </div>
  );
}
