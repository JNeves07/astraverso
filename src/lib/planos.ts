/* Configuração de planos do Astraverso. */

export const PLANOS_ASTRAVERSO = {
  gratuito: {
    id: "gratuito",
    nome: "Leitora",
    precoMensalBRL: 0,
    descontoLembrancas: 0,
    acessoAntecipado: false,
    suportePrioritario: false,
  },
  leitora: {
    id: "leitora",
    nome: "Leitora do Astraverso",
    precoMensalBRL: 19.90,
    descontoLembrancas: 15,
    acessoAntecipado: true,
    suportePrioritario: true,
  },
} as const;
