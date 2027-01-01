import { MotionConfig } from "motion/react";
import { Footer } from "./parts/Footer";
import { Nav } from "./parts/Nav";
import type { Project } from "./projects";
import { Router } from "./router";

export function App({ path, projects }: { path: string; projects: Project[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <Router path={path} projects={projects}>
        {({ Page, slug }, here) => (
          <>
            <Nav />
            <Page key={here} slug={slug} />
            <Footer />
          </>
        )}
      </Router>
    </MotionConfig>
  );
}
