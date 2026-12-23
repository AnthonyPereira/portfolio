import { getCollection, type CollectionEntry } from "astro:content";

export type Projet = CollectionEntry<"projets">;

export async function loadProjects(): Promise<Projet[]> {
  const projets = await getCollection("projets", ({ data }) => data.lang === "fr");
  return projets.sort((premier, second) => premier.data.ordre - second.data.ordre);
}

export function extractSlug(projet: Projet): string {
  return projet.id.slice(projet.id.lastIndexOf("/") + 1);
}
