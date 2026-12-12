export interface Plano {
  id: string;
  nome: string;
  precoMensal: number;
  descricao: string;
  beneficios: string[];
  destaque?: boolean;
}

export const planos: Plano[] = [
  {
    id: "gratuito",
    nome: "Leitora",
    precoMensal: 0,
    descricao: "Acesso ao catálogo completo e preços de capa em todos os livros.",
    beneficios: [
      "Acesso ao catálogo completo",
      "Preços de capa em livros (Amazon/UICLAP)",
      "Preço cheio em lembranças",
    ],
  },
  {
    id: "leitora",
    nome: "Leitora do Astraverso",
    precoMensal: 19.90,
    descricao: "Assinatura mensal com desconto exclusivo em lembranças e acesso antecipado a pré-vendas.",
    beneficios: [
      "15% de desconto em todas as lembranças",
      "Acesso antecipado a pré-vendas",
      "Histórico de pedidos na conta",
      "Suporte por e-mail prioritário",
    ],
    destaque: true,
  },
];

export function formatoBRL(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
