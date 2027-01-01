import bugatti from "../../assets/pictures/bugatti.webp";
import katsu from "../../assets/pictures/katsu.webp";
import { Polaroid } from "./Polaroid";
import { Sticker } from "./Sticker";

export function About() {
  return (
    <section className="about" aria-label="About me">
      <div className="about-row">
        <div className="about-words">
          <h2>
            <Sticker>About</Sticker> me
          </h2>
          <p>
            My grandfather got me into coding. He also registered rossi.nz, back in 2015, and a few years later
            I started filling it with things.
          </p>
          <p>
            The oldest version I still have is mostly about a bunny named Bugatti. You could buy a ringtone
            for $5, cash.
          </p>
        </div>
        <Polaroid
          src={bugatti}
          width={900}
          height={675}
          side="right"
          tilt={3}
          alt="Two fluffy rabbits leaning on each other, one wearing a blue harness"
          caption="Bugatti and a friend, straight off the 2020 website."
        />
      </div>
      <div className="about-row flip">
        <div className="about-words">
          <h2>
            <Sticker>My projects</Sticker> and why
          </h2>
          <p>
            It’s nearly always a tool I wanted and couldn’t find. None of it is my job yet: it’s a hobby,
            practice, or a joke that got out of hand.
          </p>
          <p>
            The big one isn’t public, because it’s still far too buggy to hand to anyone. It’s a party host,
            for people who want good music at their event but don’t want a DJ.
          </p>
        </div>
        <Polaroid
          src={katsu}
          width={900}
          height={600}
          side="left"
          tilt={-3}
          alt="The silhouette of a cat sitting on a wall, with the sun setting over hills behind it"
          caption="Katsu. Good on camera, useless at reviewing code."
        />
      </div>
    </section>
  );
}
