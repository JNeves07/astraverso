import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://jneves07.github.io/astraverso/",
  base: "/astraverso/",
  output: "static",
  trailingSlash: "always",
  // Sem @astrojs/sitemap: a versão compatível com o Astro 4 quebra o build
  // (destinationDir absoluto no Windows / API de rotas no Linux).
});
