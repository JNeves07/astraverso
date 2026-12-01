import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "..", "src", "data", "catalog.ts"), "utf8");
const siteSrc = readFileSync(join(here, "..", "src", "data", "site.ts"), "utf8");

const problems = [];

function check(condition, message) {
  if (!condition) problems.push(message);
}

check(/id:\s*"livro-lagrimas-de-diamante"/.test(src), "Lágrimas de Diamante ausente do catálogo.");
check(/id:\s*"livro-nao-dedico-este-livro-a-voce"/.test(src), "Edição física ausente do catálogo.");
check(/purchase:\s*"cart"/.test(src), "Nenhum produto com checkout por carrinho.");
check(/availability:\s*"PRE_ORDER"/.test(src), "Nenhuma lembrança marcada como pré-venda.");
check(/whatsapp\s*:/.test(siteSrc), "Arquivo de site sem configuração de WhatsApp.");

// Preços em centavos: nenhum preço com vírgula/ponto decimal.
for (const match of src.matchAll(/priceCents:\s*([0-9.,]+)\s*,/g)) {
  if (/[.,]/.test(match[1])) problems.push(`Preço não inteiro: ${match[1]}`);
}

// Toda entrada do carrinho precisa de capa local.
const cartEntries = [...src.matchAll(/purchase:\s*"cart"[\s\S]{0,900}?cover:\s*"([^"]+)"/g)].map((m) => m[1]);
for (const cover of cartEntries) {
  const file = join(here, "..", "public", cover.replace(/^\//, ""));
  if (!existsSync(file)) problems.push(`Capa do carrinho não encontrada: public${cover}`);
}

if (problems.length) {
  console.error("Catálogo inválido:\n- " + problems.join("\n- "));
  process.exit(1);
}

console.log(`Catálogo validado: ${cartEntries.length} itens com checkout próprio.`);
