import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://jneves07.github.io/astraverso/",
  base: "/astraverso",
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
    inlineStylesheets: "auto",
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(checkout|pedido|sacola)\//.test(page),
      i18n: undefined,
      changefreq: "monthly",
      priority: 0.7,
    }),
  ],
  vite: {
    build: {
      assetsInlineLimit: 2048,
    },
  },
});
