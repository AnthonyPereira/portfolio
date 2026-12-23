import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://portfolio.anthonypereira.dpdns.org",
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "en"],
    routing: {
      prefixDefaultLocale: false
    }
  },
  output: "static",
  vite: {
    // La CSP interdit les scripts en ligne : aucune ressource n'est incorporée dans les pages.
    build: { assetsInlineLimit: 0 },
    // Pour « astro dev » seulement ; en production, Traefik route /api/contact vers « back ».
    server: { proxy: { "/api": "http://127.0.0.1:3000" } }
  }
});
