export const site = {
  name: "Astraverso",
  subtitle: "Loja oficial de Alycia Carvalho",
  title: "Astraverso — Livros de Alycia Carvalho",
  description:
    "A loja oficial do Astraverso: livros físicos e e-books de Alycia Carvalho, lembranças das séries Lágrimas de Diamante e Casa de Inverno, e a ordem de leitura completa.",
  url: "https://jneves07.github.io/astraverso/",
  locale: "pt_BR",
  email: "contatoalyciacarvalho@gmail.com",
  /**
   * Número de WhatsApp para receber pedidos, com DDI e DDD, só dígitos.
   * Ex.: "5511999999999". Enquanto estiver vazio, o pedido é enviado por
   * e-mail (o formulário e a mensagem são os mesmos).
   */
  whatsapp: "",
  instagram: "https://www.instagram.com/alyciabcarvalho/",
  amazon: "https://www.amazon.com.br/s?k=Alycia+Carvalho",
  uiclap: "https://uiclap.bio/astraverso",
  goodreads: "https://www.goodreads.com/author/show/20168969.Alycia_Carvalho",
  author: "Alycia Carvalho",
  authorBio:
    "Alycia Carvalho é autora de fantasia, romance e contos, criadora do Astraverso — um universo de séries interligadas que começa em Lágrimas de Diamante e atravessa mundos, artefatos e personagens. Também assina ilustrações e projetos gráficos.",
  shippingNote:
    "O frete é calculado no atendimento, depois da confirmação do CEP e do formato do pedido.",
  orderNote:
    "Este é um pedido de reserva. Nada é cobrado pelo site: a autora confirma disponibilidade, frete e prazo antes do pagamento.",
  preorderNote:
    "Peças de pré-venda são produzidas sob demanda. Você só paga depois de confirmar os detalhes com a autora.",
};

export const nav = [
  { href: "/livros/", label: "Livros" },
  { href: "/lembrancas/", label: "Lembranças" },
  { href: "/universo/", label: "Universo" },
  { href: "/autora/", label: "Autora" },
];

export const socialLinks = [
  { href: site.instagram, label: "Instagram", handle: "@alyciabcarvalho" },
  { href: site.amazon, label: "Amazon", handle: "Loja Kindle" },
  { href: site.uiclap, label: "UICLAP", handle: "Edições físicas" },
  { href: site.goodreads, label: "Goodreads", handle: "Avaliações" },
];
