import { About } from "../parts/About";
import { Cards } from "../parts/Cards";
import { Education, Experience } from "../parts/Cv";
import { Gallery } from "../parts/Gallery";
import { Hero } from "../parts/Hero";
import { Podesentar } from "../parts/Podesentar";
import { Skills } from "../parts/Skills";
import { SoftSkills } from "../parts/SoftSkills";
import { TwoHomes } from "../parts/TwoHomes";

export function Home() {
  return (
    <main className="sheet" tabIndex={-1}>
      <Hero />
      <Cards />
      <Skills />
      <Gallery />
      <About />
      <TwoHomes />
      <Education />
      <Experience />
      <Podesentar />
      <SoftSkills />
    </main>
  );
}
