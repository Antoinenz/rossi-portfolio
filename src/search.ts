import { address, links } from "./content";
import { type Language, pick, split } from "./language";
import { inWords, newestFirst, type Project } from "./projects";

const site = "https://rossi.nz";
const me = { "@id": `${site}/#antoine` };

/** What a page is about, for search engines: https://schema.org. Only things that are also on the page. */
export function facts(path: string, projects: Project[]): object | null {
  const { language, page } = split(path);
  const own = language === "fr" ? "/fr" : "";
  const projectsPage = { name: pick(language, "Projects", "Projets"), url: `${site}${own}/projects` };
  if (page === "/")
    return {
      "@context": "https://schema.org",
      "@graph": [
        // The name Google shows above a result
        { "@type": "WebSite", name: "Antoine Rossi", alternateName: "rossi.nz", url: `${site}/`, inLanguage: ["en-NZ", "fr"] },
        {
          "@type": "ProfilePage",
          url: `${site}${own || "/"}`,
          mainEntity: {
            ...me,
            "@type": "Person",
            name: "Antoine Rossi",
            url: `${site}/`,
            image: `${site}/share.jpg`,
            email: address,
            jobTitle: pick(language, ["Photographer", "Full-stack developer"], ["Photographe", "Développeur full-stack"]),
            homeLocation: { "@type": "City", name: pick(language, "Auckland, New Zealand", "Auckland, Nouvelle-Zélande") },
            knowsLanguage: ["en", "fr"],
            sameAs: [links.github, links.linkedin, links.gallery],
          },
        },
      ],
    };
  if (page === "/projects")
    return {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      ...projectsPage,
      author: me,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: newestFirst(projects).map(({ slug, name }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          url: `${site}${own}/projects/${slug}`,
        })),
      },
    };
  const project = projects.find(({ slug }) => page === `/projects/${slug}`);
  if (!project) return null;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: project.name,
        description: inWords(project, language)(project.line),
        url: `${site}${path}`,
        image: `${site}${ofProject(project)}`,
        dateCreated: project.date,
        keywords: project.made,
        author: { ...me, "@type": "Person", name: "Antoine Rossi", url: `${site}/` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: projectsPage.name, item: projectsPage.url },
          { "@type": "ListItem", position: 2, name: project.name },
        ],
      },
    ],
  };
}

/** The pictures of a shared link. brand/share.mjs draws these in both languages, and scripts/pages.mjs makes a project's from its cover. */
const pictures: Record<string, { file: string; alt: Record<Language, string> }> = {
  "/": { file: "share", alt: { en: "Antoine Rossi, smiling, next to his name", fr: "Antoine Rossi, souriant, à côté de son nom" } },
  "/projects": {
    file: "share-projects",
    alt: {
      en: "Things I’ve made, next to the covers of Catalogr, Podesentar and Kestrel",
      fr: "Ce que j’ai fait, à côté des couvertures de Catalogr, Podesentar et Kestrel",
    },
  },
  "/archive": {
    file: "share-archive",
    alt: { en: "rossi.nz since 2020, next to three old versions of the site", fr: "rossi.nz depuis 2020, à côté de trois vieilles versions du site" },
  },
  "/brand": {
    file: "share-brand",
    alt: { en: "The brand of rossi.nz, next to the icon and its colours", fr: "L’identité de rossi.nz, à côté de l’icône et de ses couleurs" },
  },
};
const ofProject = (project: Project) => (project.banner ? `/media/${project.slug}/share.jpg` : "/share.jpg");

export function shareOf(path: string, project?: Project) {
  const { language, page } = split(path);
  if (project?.banner) return { share: ofProject(project), shareAlt: inWords(project, language)(project.banner.alt) };
  const { file, alt } = pictures[page] ?? pictures["/"]!;
  return { share: `/${file}${language === "fr" ? "-fr" : ""}.jpg`, shareAlt: alt[language] };
}
