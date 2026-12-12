import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://jneves07.github.io/astraverso/",
  base: "/astraverso/",
  output: "static",
  trailingSlash: "always",
  integrations: [sitemap()],
});
