import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://astraverso.vercel.app",
  base: "/",
  output: "static",
  trailingSlash: "always",
  integrations: [sitemap()],
});
