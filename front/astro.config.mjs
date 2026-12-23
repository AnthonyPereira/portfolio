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
  output: "static"
});
