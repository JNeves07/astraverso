/// <reference types="astro/client" />

const rawBase = import.meta.env.BASE_URL || "/";
export const base = rawBase.endsWith("/") ? rawBase.slice(0, -1) : rawBase;

/** Prefixa um caminho absoluto com a base do GitHub Pages. */
export function url(path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${base}${clean}`;
}

/** URL absoluta para metadados e feeds. */
export function absolute(path = "/"): string {
  return new URL(url(path).replace(/^\//, ""), "https://jneves07.github.io/").toString();
}
