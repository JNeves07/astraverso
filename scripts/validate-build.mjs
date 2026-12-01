import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "..", "dist");
const problems = [];

if (!existsSync(dist)) {
  console.error("dist/ não existe. Rode `npm run build` antes da validação.");
  process.exit(1);
}

const required = [
  "index.html",
  "livros/index.html",
  "lembrancas/index.html",
  "universo/index.html",
  "autora/index.html",
  "sacola/index.html",
  "checkout/index.html",
  "pedido/index.html",
  "politicas/index.html",
  "404.html",
  "sitemap-index.xml",
  "robots.txt",
];

for (const file of required) {
  if (!existsSync(join(dist, file))) problems.push(`Página ausente: ${file}`);
}

// Percorre os HTMLs e confere links internos com base /astraverso.
function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else yield full;
  }
}

const htmlFiles = [...walk(dist)].filter((f) => f.endsWith(".html"));
let linkCount = 0;

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  if (!html.includes("<title>")) problems.push(`Sem <title>: ${relative(dist, file)}`);
  if (!html.includes('lang="pt-BR"')) problems.push(`Sem lang pt-BR: ${relative(dist, file)}`);

  for (const match of html.matchAll(/href="(\/astraverso\/[^"#?]*)/g)) {
    linkCount += 1;
    const target = match[1].replace(/^\/astraverso\//, "");
    const candidates = [
      join(dist, target, "index.html"),
      join(dist, target),
      join(dist, `${target}.html`),
    ];
    if (!candidates.some((c) => existsSync(c))) {
      problems.push(`Link interno quebrado em ${relative(dist, file)}: ${match[1]}`);
    }
  }
}

if (problems.length) {
  console.error("Build inválido:\n- " + problems.join("\n- "));
  process.exit(1);
}

console.log(`Build validado: ${htmlFiles.length} páginas e ${linkCount} links internos.`);
