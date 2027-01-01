import bugatti from "../../assets/pictures/bugatti.webp";
import katsu from "../../assets/pictures/katsu.webp";
import { Polaroid } from "./Polaroid";
import { Sticker } from "./Sticker";

export function About() {
  return (
    <section className="about" aria-label="about me">
      <div className="about-row">
        <div className="about-words">
          <h2>
            <Sticker>about</Sticker> me
          </h2>
          <p>
            my grandfather got me into coding. he also registered rossi.nz, back in 2015, and a few years later
            i started filling it with things.
          </p>
          <p>
            the oldest version i still have is mostly about a bunny named Bugatti. you could buy a ringtone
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
            <Sticker>my projects</Sticker> and why
          </h2>
          <p>
            it’s nearly always a tool i wanted and couldn’t find. none of it is my job yet: it’s a hobby,
            practice, or a joke that got out of hand.
          </p>
          <p>
            the big one isn’t public, because it’s still far too buggy to hand to anyone. it’s a party host,
            for people who want good music at their event but don’t want a dj.
          </p>
        </div>
        <Polaroid
          src={katsu}
          width={900}
          height={600}
          side="left"
          tilt={-3}
          alt="The silhouette of a cat sitting on a wall, with the sun setting over hills behind it"
          caption="Katsu. good on camera, useless at reviewing code."
        />
      </div>
    </section>
  );
}
