import bugatti from "../../../assets/pictures/bugatti.webp";
import katsu from "../../../assets/pictures/katsu.webp";
import Highlight from "../Highlight/Highlight";
import Picture from "../Picture/Picture";

const AboutMe = () => {
  const containerClass =
    "flex flex-col md:flex-row items-center justify-center gap-16 md:gap-6 lg:gap-12 px-6 md:px-0";
  const textContainerClass = "w-full flex flex-col items-start justify-start gap-6";

  return (
    <div className="w-full my-12 flex flex-col gap-12 md:gap-24 relative">
      <div className={containerClass}>
        <div className={textContainerClass}>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
            <Highlight>About</Highlight> me
          </h2>
          <p className="opacity-80 text-md lg:text-lg">
            My grandfather got me into coding. He also registered rossi.nz, back in 2015, and a few years later I started
            filling it with things.
            <br />
            <br />
            The oldest version I still have is mostly about a bunny named Bugatti. You could buy a ringtone for $5, cash.
          </p>
        </div>

        <div className="lg:mr-[-120px]">
          <Picture
            src={bugatti}
            alt="Two fluffy rabbits leaning on each other, one wearing a blue harness"
            description="Bugatti and his sister, Bella. He had most of my first website to himself."
            width={24}
          />
        </div>
      </div>

      <div className={containerClass}>
        <div className="lg:ml-[-120px]">
          <Picture
            src={katsu}
            alt="The silhouette of a cat sitting on a wall, with the sun setting over hills behind it"
            description="Katsu. Good on camera, useless at reviewing code."
            width={24}
            rotate={-3}
            invert
          />
        </div>

        <div className={textContainerClass}>
          <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight">
            <Highlight>My projects</Highlight> and why
          </h2>
          <p className="opacity-80 text-md lg:text-lg">
            It’s nearly always a tool I wanted and couldn’t find. None of it is my job yet: it’s a hobby, practice, or a
            joke that got out of hand.
            <br />
            <br />
            The big one isn’t public, because it’s still far too buggy to hand to anyone. It’s a party host, for people
            who want good music at their event but don’t want a DJ.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutMe;
