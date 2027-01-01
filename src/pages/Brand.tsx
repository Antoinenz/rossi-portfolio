import clsx from "clsx";
import { type ReactNode, useEffect, useRef, useState } from "react";
import oldIcon from "../../assets/brand/old-icon.svg";
import { type Colour, type Drawing, dark, icons, light, names } from "../brand";
import Footer from "../components/Footer/Footer";
import Highlight from "../components/Highlight/Highlight";

const box =
  "relative rounded-xl after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:ring-1 after:ring-inset after:ring-foreground/8";

const Section = ({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) => (
  <section className="flex flex-col gap-6 w-full">
    <div className="flex flex-col gap-2">
      <h2 className="text-2xl tracking-tight font-semibold">{title}</h2>
      <p className="max-w-[65ch]">{text}</p>
    </div>
    {children}
  </section>
);

const Files = ({ file, name, of }: Drawing & { of: string }) => (
  <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
    <span className="font-semibold w-full">{name}</span>
    {["svg", "png"].map((kind) => (
      <a
        key={kind}
        href={`/brand/${file}.${kind}`}
        download={`antoine-rossi-${file}.${kind}`}
        aria-label={`${of}, ${name.toLowerCase()}, ${kind.toUpperCase()}`}
        className="link relative after:absolute after:-inset-x-2 after:-inset-y-2.5"
      >
        {kind.toUpperCase()}
      </a>
    ))}
  </p>
);

/** Where the icon comes from. */
const Sum = () => {
  const circle = "w-full max-w-36 aspect-square rounded-full";
  const parts = [
    { picture: <img src={oldIcon} alt="" width={144} height={144} className={clsx(circle, "ring-1 ring-foreground/8")} />, text: "The A from my last site" },
    { picture: <div className={clsx(circle, "bg-linear-to-b from-[#0054DB] to-[#5D9BFF]")} />, text: "The blue from this one" },
    { picture: <img src="/brand/icon.svg" alt="" width={144} height={144} className={circle} />, text: "My icon" },
  ];
  return (
    <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] gap-x-3 md:gap-x-6 gap-y-3 items-center justify-items-center">
      {parts.map(({ picture, text }, index) => (
        <div key={text} className="contents">
          {index > 0 && (
            <span aria-hidden="true" className="text-3xl md:text-5xl font-light opacity-65 row-start-1">
              {index === 1 ? "+" : "="}
            </span>
          )}
          <div className="row-start-1 w-full flex justify-center">{picture}</div>
          <p className={clsx("row-start-2 text-sm md:text-base text-center self-start", ["col-start-1", "col-start-3", "col-start-5"][index])}>
            {text}
          </p>
        </div>
      ))}
    </div>
  );
};

/** Also for pages without HTTPS, where browsers leave the clipboard out. */
const copy = async (text: string) => {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const field = document.createElement("textarea");
  field.value = text;
  field.style.position = "fixed";
  document.body.append(field);
  const before = document.activeElement as HTMLElement | null;
  field.select();
  const done = document.execCommand("copy");
  field.remove();
  before?.focus({ preventScroll: true });
  if (!done) throw new Error("the browser didn't allow it");
};

const Swatch = ({ colour, large }: { colour: Colour; large: boolean }) => {
  const [said, setSaid] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const press = async () => {
    const words = await copy(colour.hex).then(
      () => "Copied",
      () => "Couldn’t copy",
    );
    setSaid(words);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid(""), 1500);
  };

  return (
    <button
      type="button"
      onClick={press}
      className={clsx(
        box,
        "flex flex-col justify-end items-start text-left p-4 min-h-32 transition-transform duration-200 hover:scale-103 active:scale-98",
        colour.dark ? "text-white" : "text-[#26214D]",
        large && "col-span-2 md:row-span-2",
      )}
      style={{ background: colour.hex }}
    >
      <span className={clsx("font-semibold", large && "text-2xl tracking-tight")}>{colour.name}</span>
      <span className="text-sm">{colour.use}</span>
      <span className="text-sm font-medium" role="status">
        {said || colour.hex}
      </span>
    </button>
  );
};

const Swatches = ({ title, colours }: { title: string; colours: Colour[] }) => (
  <div className="flex flex-col gap-3">
    <h3 className="font-semibold">{title}</h3>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {colours.map((colour, index) => (
        <Swatch key={colour.hex} colour={colour} large={index === 0} />
      ))}
    </div>
  </div>
);

const Font = ({ name, href, sample, children }: { name: string; href: string; sample: ReactNode; children: ReactNode }) => (
  <div className="flex flex-col gap-3">
    <p className="text-4xl md:text-6xl tracking-tight leading-tight">{sample}</p>
    <p className="max-w-[65ch]">
      <a href={href} target="_blank" rel="noopener" className="link">
        {name}
      </a>{" "}
      {children}
    </p>
  </div>
);

const Stickers = () => {
  const [turn, setTurn] = useState(0);
  return (
    <div className={clsx(box, "bg-card flex flex-col items-center gap-10 px-4 py-12 md:py-16")}>
      <p key={turn} className="text-3xl md:text-5xl font-light tracking-tight text-center leading-[1.35]">
        One <Highlight>loud one</Highlight> and
        <br />
        one{" "}
        <Highlight className="vl-light" delay={0.15}>
          quiet one
        </Highlight>
      </p>
      <button
        type="button"
        onClick={() => setTurn(turn + 1)}
        className="relative after:absolute after:-inset-y-1 after:inset-x-0 px-4 h-10 rounded-full font-semibold border border-foreground opacity-65 hover:bg-gray-200 dark:hover:bg-white/15 transition-transform active:scale-95"
      >
        Slap them on again
      </button>
    </div>
  );
};

export function Brand() {
  return (
    <div className="flex flex-col min-h-screen items-center justify-start pt-3 md:pt-5 lg:pt-12 overflow-x-hidden gap-8 pb-4 px-3 md:px-6 lg:px-0">
      <main
        tabIndex={-1}
        className="outline-none flex min-w-0 w-full max-w-4xl flex-col gap-16 px-6 lg:px-10 pt-12 lg:pt-16 pb-12 lg:pb-16 bg-paper rounded-2xl lg:rounded-3xl overflow-visible"
      >
        <div className="flex flex-col gap-6 w-full mt-4 lg:mt-0">
          <div className="flex flex-row items-center gap-3">
            <img src="/brand/icon.svg" alt="" width={40} height={40} className="w-8 h-8 md:w-10 md:h-10" />
            <h1 className="text-3xl md:text-4xl tracking-tight font-semibold">Brand</h1>
          </div>

          <p>
            My icon, my name, and the colours and fonts of this site. If you’re writing about something I made, or
            linking to me, take the files you need.
          </p>
        </div>

        <Section
          title="Icon"
          text="It’s the A from my last site, with legs that run off the edge of the circle. I made them a bit thicker so they hold up in a browser tab, and painted the rest like a clear sky: deep blue on top, paler lower down."
        >
          <div className={clsx(box, "bg-card px-4 py-10 md:px-10")}>
            <Sum />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6">
            {icons.map((icon) => (
              <div key={icon.file} className="flex flex-col gap-3">
                <div className={clsx(box, icon.on, "aspect-square flex items-center justify-center")}>
                  <img
                    src={`/brand/${icon.file}.svg`}
                    alt=""
                    width={96}
                    height={96}
                    className={clsx("w-1/2 h-auto", icon.file === "icon-square" && "rounded-[22%]")}
                  />
                </div>
                <Files {...icon} of="Icon" />
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-end gap-x-6 gap-y-4 flex-wrap">
              {[16, 24, 32, 48, 64].map((size) => (
                <div key={size} className="flex flex-col items-center gap-2">
                  <img src="/brand/icon.svg" alt="" width={size} height={size} />
                  <span className="text-sm opacity-65">{size} px</span>
                </div>
              ))}
            </div>
            <p className="max-w-[65ch]">
              16 pixels is as small as it goes. Leave a quarter of its width empty around it, and if the blue clashes
              with what’s there, use the ink or the white one. The square is for profile pictures and home screens,
              which cut their own corners.
            </p>
          </div>
        </Section>

        <Section
          title="Name"
          text="It’s set in Sentient, in italics, the same as at the bottom of every page. That’s for big sizes. Next to the icon, or anywhere small, it’s IBM Plex Sans in bold."
        >
          <div className="grid md:grid-cols-2 gap-x-4 gap-y-6">
            {names.map((name) => (
              <div key={name.file} className="flex flex-col gap-3">
                <div className={clsx(box, name.on, "h-40 flex items-center justify-center")}>
                  <img src={`/brand/${name.file}.svg`} alt="Antoine Rossi" width={1322} height={166} className="w-3/4 h-auto" />
                </div>
                <Files {...name} of="Name" />
              </div>
            ))}
          </div>
          <p className={clsx(box, "bg-card h-28 flex items-center justify-center gap-3 font-bold text-xl")}>
            <img src="/brand/icon.svg" alt="" width={36} height={36} />
            Antoine Rossi
          </p>
        </Section>

        <Section
          title="Colours"
          text={
            <>
              Most of the light ones come from{" "}
              <a href="https://vincelinise.com" target="_blank" rel="noopener" className="link">
                Vince Linise’s site
              </a>
              , which this one is built on. Press one to copy it.
            </>
          }
        >
          <Swatches title="By day" colours={light} />
          <Swatches title="By night" colours={dark} />
        </Section>

        <Section title="Fonts" text="Two, and the second one only for stickers and my name.">
          <div className="flex flex-col gap-10">
            <Font
              name="IBM Plex Sans"
              href="https://www.ibm.com/plex/"
              sample={
                <>
                  <span className="font-light">Kia ora,</span> <span className="font-semibold">bonjour</span>
                </>
              }
            >
              does everything else. It has macrons for te reo Māori and accents for French. Big titles are in light,
              smaller ones in semibold.
            </Font>
            <Font
              name="Sentient"
              href="https://www.fontshare.com/fonts/sentient"
              sample={<span className="[font-family:VL-Sentient] italic font-medium">Flat white</span>}
            >
              is the loud one, always in medium italic. It’s free on Fontshare.
            </Font>
          </div>
        </Section>

        <Section
          title="Stickers"
          text="The word that matters in a title gets a sticker. One loud one, and at most one quiet one with it. They lean one degree to the left, and never go on normal text."
        >
          <Stickers />
        </Section>
      </main>

      <Footer />
    </div>
  );
}
