import type { ReactNode } from "react";
import lightroom from "../../../assets/pictures/skill-lightroom.webp";
import proxmox from "../../../assets/pictures/skill-proxmox.webp";
import rust from "../../../assets/pictures/skill-rust.webp";
import swift from "../../../assets/pictures/skill-swift.webp";
import typescript from "../../../assets/pictures/skill-typescript.webp";
import { links } from "../../content";
import Image from "../Image";

const Detail = ({ title, picture, alt, children }: { title: string; picture: string; alt: string; children: ReactNode }) => (
  <div className="w-full h-full p-4 flex gap-4">
    <div className="w-full h-full p-4 flex flex-col gap-4 justify-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </div>
    <div className="w-full h-full relative rounded-xl overflow-hidden">
      <Image src={picture} alt={alt} fill />
    </div>
  </div>
);

const Ours = ({ to, children }: { to: string; children: ReactNode }) => (
  <a href={`/projects/${to}`} className="link">
    {children}
  </a>
);

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className="link">
    {children}
  </a>
);

export const SkillsDetailRust = () => (
  <Detail
    title="Rust"
    picture={rust}
    alt="The icons of Catalogr, Fidget, Chit, Tagsort, Tagfill and Tagedit"
  >
    <p className="opacity-65">
      Rust is a language for programs that start fast and don’t need much memory. You end up with one file to run.
    </p>
    <p>
      Most of my desktop apps are in <Out href="https://rust-lang.org">Rust</Out>: <Ours to="catalogr">Catalogr</Ours>,{" "}
      <Ours to="fidget">Fidget</Ours>, <Ours to="chit">Chit</Ours> and my three <Ours to="tag-apps">tagging apps</Ours>.
      So is <Ours to="openair">OpenAir</Ours>, an AirPlay 2 sender I wrote from scratch, protocol and all.
    </p>
    <p className="opacity-65 text-sm">Those are six of them on the right.</p>
  </Detail>
);

export const SkillsDetailTypeScript = () => (
  <Detail title="TypeScript and React" picture={typescript} alt="The Picobot app on an iPhone, with a list of chats">
    <p className="opacity-65">
      TypeScript is JavaScript that finds my mistakes before you do. React is what I build pages with.
    </p>
    <p>
      This page is made with <Out href="https://react.dev">React</Out>, and so is the website of{" "}
      <Ours to="picobot">Picobot</Ours>, my chat app for AI agents. The iPhone app itself is{" "}
      <Out href="https://reactnative.dev">React Native</Out>, so it’s the same language all the way through.
    </p>
    <p className="opacity-65 text-sm">That’s Picobot on the right.</p>
  </Detail>
);

export const SkillsDetailSwift = () => (
  <Detail title="Swift" picture={swift} alt="Kestrel open on the Wikipedia page about kestrels">
    <p className="opacity-65">Swift is Apple’s own language for Mac and iPhone apps.</p>
    <p>
      I use <Out href="https://www.swift.org">Swift</Out> when a Mac app should feel like a Mac app. The windows, tabs and
      menus of <Ours to="kestrel">Kestrel</Ours>, my browser, are Swift and AppKit, with a Rust core underneath.
    </p>
    <p>
      <Ours to="swiftdenon">SwiftDenon</Ours>, my remote for Denon amps, runs on the Mac and the iPhone.
    </p>
    <p className="opacity-65 text-sm">That’s Kestrel on the right, reading up on kestrels.</p>
  </Detail>
);

export const SkillsDetailProxmox = () => (
  <Detail
    title="Proxmox"
    picture={proxmox}
    alt="The websites of Tachyon Studios, Picobot and my photo gallery on three phones"
  >
    <p className="opacity-65">Proxmox splits one computer into lots of small ones, each with its own job.</p>
    <p>
      I run two <Out href="https://www.proxmox.com">Proxmox</Out> machines and a Raspberry Pi at home, overkill on purpose.{" "}
      <Out href={links.podesentar}>podesentar.com</Out>, <Out href={links.picobot}>picobot.app</Out> and{" "}
      <Out href={links.gallery}>my photo gallery</Out> all live on them.
    </p>
    <p>When the main machine goes down, a spare laptop takes over most of my sites.</p>
  </Detail>
);

export const SkillsDetailLightroom = () => (
  <Detail title="Lightroom Classic" picture={lightroom} alt="An empty street between tall buildings in Auckland">
    <p className="opacity-65">Lightroom Classic is where my photos get finished.</p>
    <p>
      The good ones go to <Out href={links.gallery}>portfolio.rossi.nz</Out>. It runs on{" "}
      <Ours to="vitrine">Vitrine</Ours>, a gallery I wrote because I wanted my photos on a site of my own.
    </p>
    <p className="opacity-65 text-sm">That’s Auckland on the right.</p>
  </Detail>
);
