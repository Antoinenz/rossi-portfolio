import type { ReactNode } from "react";
import lightroom from "../../../assets/pictures/skill-lightroom.webp";
import proxmox from "../../../assets/pictures/skill-proxmox.webp";
import rust from "../../../assets/pictures/skill-rust.webp";
import swift from "../../../assets/pictures/skill-swift.webp";
import typescript from "../../../assets/pictures/skill-typescript.webp";
import { links } from "../../content";
import { useLanguage } from "../../router";
import Image from "../Image";

const Detail = ({ title, picture, alt, children }: { title: string; picture: string; alt: string; children: ReactNode }) => (
  <div className="w-full h-full p-[11px] flex gap-4">
    <div className="w-full h-full p-5 flex flex-col gap-4 justify-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </div>
    <div className="w-full h-full relative rounded-lg overflow-hidden">
      <Image src={picture} alt={alt} fill />
    </div>
  </div>
);

const Ours = ({ to: slug, children }: { to: string; children: ReactNode }) => (
  <a href={useLanguage().to(`/projects/${slug}`)} className="link">
    {children}
  </a>
);

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className="link">
    {children}
  </a>
);

export const SkillsDetailRust = () => {
  const { t } = useLanguage();
  return (
    <Detail
      title="Rust"
      picture={rust}
      alt={t("The icons of Catalogr, Fidget, Chit, Tagsort, Tagfill and Tagedit", "Les icônes de Catalogr, Fidget, Chit, Tagsort, Tagfill et Tagedit")}
    >
      <p className="opacity-65">
        {t(
          "Rust is an increasingly popular language for programs that need to be fast and easy on memory. Parts of Android, Windows and Linux are written in it now.",
          "Rust est un langage de plus en plus utilisé pour les programmes qui doivent être rapides et légers en mémoire. Des morceaux d’Android, de Windows et de Linux sont maintenant écrits avec.",
        )}
      </p>
      {t(
        <p>
          Most of my desktop apps are in <Out href="https://rust-lang.org">Rust</Out>: <Ours to="catalogr">Catalogr</Ours>,{" "}
          <Ours to="fidget">Fidget</Ours>, <Ours to="chit">Chit</Ours> and my three <Ours to="tag-apps">tagging apps</Ours>.
          So is <Ours to="openair">OpenAir</Ours>, an AirPlay 2 sender I wrote from scratch, protocol and all.
        </p>,
        <p>
          La plupart de mes applis de bureau sont en <Out href="https://rust-lang.org">Rust</Out>&nbsp;:{" "}
          <Ours to="catalogr">Catalogr</Ours>, <Ours to="fidget">Fidget</Ours>, <Ours to="chit">Chit</Ours> et mes trois{" "}
          <Ours to="tag-apps">applis de tags</Ours>. <Ours to="openair">OpenAir</Ours> aussi, un émetteur AirPlay 2 que j’ai
          écrit de zéro, protocole compris.
        </p>,
      )}
    </Detail>
  );
};

export const SkillsDetailTypeScript = () => {
  const { t } = useLanguage();
  return (
    <Detail
      title={t("TypeScript and React", "TypeScript et React")}
      picture={typescript}
      alt={t("The Picobot app on an iPhone, with a list of chats", "L’appli Picobot sur un iPhone, avec une liste de discussions")}
    >
      <p className="opacity-65">
        {t(
          "TypeScript is JavaScript that finds my mistakes before you do. React is what I build pages with.",
          "TypeScript, c’est du JavaScript qui trouve mes erreurs avant toi. React, c’est ce avec quoi je fais mes pages.",
        )}
      </p>
      {t(
        <p>
          This page is made with <Out href="https://react.dev">React</Out>, and so is the website of{" "}
          <Ours to="picobot">Picobot</Ours>, my chat app for AI agents. The iPhone app itself is{" "}
          <Out href="https://reactnative.dev">React Native</Out>, so it’s the same language all the way through.
        </p>,
        <p>
          Cette page est faite avec <Out href="https://react.dev">React</Out>, et le site de <Ours to="picobot">Picobot</Ours>{" "}
          aussi, mon appli pour discuter avec des agents IA. L’appli iPhone est en{" "}
          <Out href="https://reactnative.dev">React Native</Out>, donc c’est le même langage du début à la fin.
        </p>,
      )}
    </Detail>
  );
};

export const SkillsDetailSwift = () => {
  const { t } = useLanguage();
  return (
    <Detail
      title="Swift"
      picture={swift}
      alt={t("Kestrel open on the Wikipedia page about kestrels", "Kestrel ouvert sur la page Wikipédia en anglais des faucons crécerelles")}
    >
      <p className="opacity-65">
        {t("Swift is Apple’s own language for Mac and iPhone apps.", "Swift est le langage d’Apple pour les applis Mac et iPhone.")}
      </p>
      {t(
        <p>
          I use <Out href="https://www.swift.org">Swift</Out> when a Mac app should feel like a Mac app. The windows, tabs and
          menus of <Ours to="kestrel">Kestrel</Ours>, my browser, are Swift and AppKit, with a Rust core underneath.
        </p>,
        <p>
          J’utilise <Out href="https://www.swift.org">Swift</Out> quand une appli Mac doit se comporter comme une vraie appli
          Mac. Les fenêtres, les onglets et les menus de <Ours to="kestrel">Kestrel</Ours>, mon navigateur, sont en Swift et
          AppKit, avec un cœur en Rust en dessous.
        </p>,
      )}
      <p>
        <Ours to="swiftdenon">SwiftDenon</Ours>
        {t(", my remote for Denon amps, runs on the Mac and the iPhone.", ", ma télécommande pour amplis Denon, tourne sur Mac et sur iPhone.")}
      </p>
    </Detail>
  );
};

export const SkillsDetailProxmox = () => {
  const { t } = useLanguage();
  return (
    <Detail
      title="Proxmox"
      picture={proxmox}
      alt={t(
        "The websites of Tachyon Studios, Picobot and my photo gallery on three phones",
        "Les sites de Tachyon Studios, de Picobot et de ma galerie photo sur trois téléphones",
      )}
    >
      <p className="opacity-65">
        {t(
          "Proxmox splits one computer into lots of small ones, each with its own job.",
          "Proxmox découpe un ordinateur en plein de petits, chacun avec son propre travail.",
        )}
      </p>
      {t(
        <p>
          I run two <Out href="https://www.proxmox.com">Proxmox</Out> machines and a Raspberry Pi at home, overkill on purpose.{" "}
          <Out href={links.podesentar}>podesentar.com</Out>, <Out href={links.picobot}>picobot.app</Out> and{" "}
          <Out href={links.gallery}>my photo gallery</Out> all live on them.
        </p>,
        <p>
          J’ai deux machines <Out href="https://www.proxmox.com">Proxmox</Out> et un Raspberry Pi à la maison, et oui, c’est
          beaucoup trop. <Out href={links.podesentar}>podesentar.com</Out>, <Out href={links.picobot}>picobot.app</Out> et{" "}
          <Out href={links.gallery}>ma galerie photo</Out> tournent tous dessus.
        </p>,
      )}
      <p>
        {t(
          "When the main machine goes down, a spare laptop takes over most of my sites.",
          "Quand la machine principale tombe, un vieux portable prend le relais pour la plupart de mes sites.",
        )}
      </p>
    </Detail>
  );
};

export const SkillsDetailLightroom = () => {
  const { t } = useLanguage();
  return (
    <Detail
      title="Lightroom Classic"
      picture={lightroom}
      alt={t("An empty street between tall buildings in Auckland", "Une rue vide entre de grands immeubles à Auckland")}
    >
      <p className="opacity-65">
        {t("Lightroom Classic is where my photos get finished.", "C’est dans Lightroom Classic que je termine mes photos.")}
      </p>
      {t(
        <p>
          The good ones go to <Out href={links.gallery}>portfolio.rossi.nz</Out>. It runs on <Ours to="vitrine">Vitrine</Ours>,
          a gallery I wrote because I wanted my photos on a site of my own.
        </p>,
        <p>
          Les bonnes vont sur <Out href={links.gallery}>portfolio.rossi.nz</Out>. Il tourne avec{" "}
          <Ours to="vitrine">Vitrine</Ours>, une galerie que j’ai écrite parce que je voulais mes photos sur un site à moi.
        </p>,
      )}
    </Detail>
  );
};
