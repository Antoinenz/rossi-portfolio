import { address, links } from "./content";
import { newestFirst, type Project } from "./projects";

const site = "https://rossi.nz";
const me = { "@id": `${site}/#antoine` };

/** What a page is about, for search engines: https://schema.org. Only things that are also on the page. */
export function facts(path: string, projects: Project[]): object | null {
  if (path === "/")
    return {
      "@context": "https://schema.org",
      "@graph": [
        // The name Google shows above a result
        { "@type": "WebSite", name: "Antoine Rossi", alternateName: "rossi.nz", url: `${site}/` },
        {
          "@type": "ProfilePage",
          url: `${site}/`,
          mainEntity: {
            ...me,
            "@type": "Person",
            name: "Antoine Rossi",
            url: `${site}/`,
            image: `${site}/share.jpg`,
            email: address,
            jobTitle: ["Photographer", "Full-stack developer"],
            homeLocation: { "@type": "City", name: "Auckland, New Zealand" },
            knowsLanguage: ["en", "fr"],
            sameAs: [links.github, links.linkedin, links.gallery],
          },
        },
      ],
    };
  if (path === "/projects")
    return {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Projects",
      url: `${site}/projects`,
      author: me,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: newestFirst(projects).map(({ slug, name }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          url: `${site}/projects/${slug}`,
        })),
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
        image: `${site}${ofProject(project)}`,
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

/** The pictures of a shared link. brand/share.mjs draws these, and scripts/pages.mjs makes a project's from its cover. */
const pictures: Record<string, { share: string; shareAlt: string }> = {
  "/projects": { share: "/share-projects.jpg", shareAlt: "Things I’ve made, next to the covers of Catalogr, Podesentar and Kestrel" },
  "/archive": { share: "/share-archive.jpg", shareAlt: "rossi.nz since 2020, next to three old versions of the site" },
  "/brand": { share: "/share-brand.jpg", shareAlt: "The brand of rossi.nz, next to the icon and its colours" },
};
const ofProject = (project: Project) => (project.banner ? `/media/${project.slug}/share.jpg` : "/share.jpg");

export const shareOf = (path: string, project?: Project) =>
  project?.banner
    ? { share: ofProject(project), shareAlt: project.banner.alt }
    : (pictures[path] ?? { share: "/share.jpg", shareAlt: "Antoine Rossi, smiling, next to his name" });
