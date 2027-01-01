import { useProjects } from "../projects";

export function Project({ slug }: { slug: string }) {
  const project = useProjects().find((one) => one.slug === slug)!;
  return (
    <main className="sheet" tabIndex={-1}>
      <h1>{project.name}</h1>
      <p>{project.line}</p>
    </main>
  );
}
