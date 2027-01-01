import { address, links } from "./content";
import type { Project } from "./projects";

const site = "https://rossi.nz";
const me = { "@id": `${site}/#antoine` };

/** What a page is about, for search engines: https://schema.org. Only things that are also on the page. */
export function facts(path: string, projects: Project[]): object | null {
  if (path === "/")
    return {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      url: `${site}/`,
      mainEntity: {
        ...me,
        "@type": "Person",
        name: "Antoine Rossi",
        url: `${site}/`,
        image: `${site}/share.jpg`,
        email: address,
        homeLocation: { "@type": "City", name: "Auckland, New Zealand" },
        knowsLanguage: ["en", "fr"],
        sameAs: [links.github, links.linkedin, links.gallery],
      },
    };
  const project = projects.find(({ slug }) => path === `/projects/${slug}`);
  if (!project) return null;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: project.name,
        description: project.line,
        url: `${site}${path}`,
        image: `${site}${shareOf(project)}`,
        dateCreated: project.date,
        keywords: project.made,
        author: { ...me, "@type": "Person", name: "Antoine Rossi", url: `${site}/` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Projects", item: `${site}/projects` },
          { "@type": "ListItem", position: 2, name: project.name },
        ],
      },
    ],
  };
}

/** The picture of a shared link. A project's is made from its banner by scripts/pages.mjs. */
export const shareOf = (project?: Project) => (project?.banner ? `/media/${project.slug}/share.jpg` : "/share.jpg");
