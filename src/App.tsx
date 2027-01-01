import { MotionConfig } from "motion/react";
import { About } from "./parts/About";
import { Cards } from "./parts/Cards";
import { Education, Experience } from "./parts/Cv";
import { Footer } from "./parts/Footer";
import { Gallery } from "./parts/Gallery";
import { Hero } from "./parts/Hero";
import { Nav } from "./parts/Nav";
import { Podesentar } from "./parts/Podesentar";
import { Skills } from "./parts/Skills";
import { SoftSkills } from "./parts/SoftSkills";
import { TwoHomes } from "./parts/TwoHomes";

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Nav />
      <main className="sheet" id="top">
        <Hero />
        <Cards />
        <Skills />
        <Gallery />
        <About />
        <TwoHomes />
        <div id="cv">
          <Education />
          <Experience />
        </div>
        <Podesentar />
        <SoftSkills />
      </main>
      <Footer />
    </MotionConfig>
  );
}
