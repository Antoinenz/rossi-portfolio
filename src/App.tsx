import { MotionConfig } from "motion/react";
import Navigation from "./components/Navigation/Navigation";
import SmoothScroll from "./components/SmoothScroll";
import type { Project } from "./projects";
import { Router } from "./router";

export function App({ path, projects }: { path: string; projects: Project[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <Router path={path} projects={projects}>
        {({ Page, slug }, here) => (
          <>
            <div className="gradient-bg"></div>
            <Navigation />
            <SmoothScroll />
            <Page key={here} slug={slug} />
          </>
        )}
      </Router>
    </MotionConfig>
  );
}
