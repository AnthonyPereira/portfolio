import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const projets = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projets" }),
  schema: z.object({
    lang: z.enum(["fr", "en"]),
    titre: z.string(),
    resume: z.string(),
    // Texte de l'accueil ; sans lui, le corps de la fiche y est affiché en entier.
    // Avec lui et sans page, le corps de la fiche n'apparaît nulle part.
    // Vrai si le projet a sa propre page ; `ordre` ne sert qu'au tri.
    page: z.boolean().default(false),
    apercu: z.string().optional(),
    ordre: z.number(),
    github: z.url({ protocol: /^https$/ }),
    demo: z.url({ protocol: /^https$/ }).optional()
  })
});

export const collections = { projets };
