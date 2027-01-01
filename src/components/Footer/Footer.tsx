import { address, links } from "../../content";
import { toggleTheme } from "../../theme";
import GitHubBlueIcon from "../Icons/GitHubBlue";
import LinkedInBlueIcon from "../Icons/LinkedinBlue";
import MailIcon from "../Icons/Mail";
import NewspaperIcon from "../Icons/Newspaper";
import { ColorTheme } from "../Icons/papicons";
import AntoineRossiSVG from "./AntoineRossi";

interface FooterProps {
  backgroundColor?: string;
}

const row = "relative after:absolute after:-inset-y-1.5 after:inset-x-0 flex gap-3 items-center hover:text-[#A3C7FF]";

export default function Footer({ backgroundColor = "var(--background)" }: FooterProps) {
  return (
    <footer className="w-full bg-[#26214D] text-white mh-12 min-w-0 w-full max-w-4xl rounded-2xl lg:rounded-3xl p-10 lg:p-20 gap-10 flex flex-col overflow-hidden">
      <p className="text-white text-4xl lg:text-5xl font-light tracking-tight">
        Up for a chat over a flat white or a <span className="text-[#A3C7FF] font-medium">pain au chocolat</span>?
      </p>

      <div className="flex flex-col lg:grid lg:grid-cols-2 gap-4 max-w-160">
        <a href={links.email} className={row}>
          <MailIcon />
          <p className="font-medium">{address}</p>
        </a>

        <a href={links.cv} target="_blank" className={row}>
          <NewspaperIcon width={32} height={32} viewBox="-1.5 -1.5 27 27" fill="#A3C7FF" />
          <p className="font-medium">See my CV</p>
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
          © 2027 Antoine Rossi, for the photos and the words
          <br />
          The design and its code are by{" "}
          <a href="https://vincelinise.com" target="_blank" rel="noopener" className="link-hidden-stale text-white">
            Vince Linise
          </a>
          , under a{" "}
          <a
            href="https://github.com/ecnivtwelve/vincelinise.com/blob/main/LICENSE"
            target="_blank"
            rel="noopener"
            className="link-hidden-stale text-white"
          >
            free licence
          </a>
          .
          <br />
          My icon and colours are on the{" "}
          <a href="/brand" className="link-hidden-stale text-white">
            brand page
          </a>
          .
        </p>
        <button
          type="button"
          onClick={toggleTheme}
          className="relative after:absolute after:-inset-3 flex items-center gap-2 text-sm text-white hover:text-[#A3C7FF] shrink-0"
        >
          <ColorTheme width={20} height={20} />
          <span className="dark:hidden">Dark mode</span>
          <span className="hidden dark:inline">Light mode</span>
        </button>
      </div>

      <div className="w-full flex justify-center -mb-30">
        <div className="w-[1322px]">
          <AntoineRossiSVG fill={backgroundColor} />
        </div>
      </div>
    </footer>
  );
}
