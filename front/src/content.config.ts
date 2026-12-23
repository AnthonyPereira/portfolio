import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const projets = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projets" }),
  schema: z.object({
    lang: z.enum(["fr", "en"]),
    titre: z.string(),
    resume: z.string(),
    // Texte de l'accueil ; sans lui, le corps de la fiche est affiché en entier.
    apercu: z.string().optional(),
    ordre: z.number(),
    github: z.url(),
    demo: z.url().optional()
  })
});

export const collections = { projets };
