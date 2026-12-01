/**
 * Catálogo da loja.
 *
 * Os campos espelham o modelo `Product` de `server/database/schema.prisma`
 * (herdado da Etapa 2): preços sempre em centavos, disponibilidade tipada e
 * `isDemo` para separar demonstração de dados reais. Aqui o catálogo é estático
 * porque a vitrine roda no GitHub Pages, sem servidor.
 *
 * PREÇOS E DADOS: títulos, sinopses, páginas, avaliações e preços de capa foram
 * conferidos nas páginas oficiais da Amazon.com.br, UICLAP e Goodreads em
 * novembro de 2026. Preços de lembranças são valores de lançamento da pré-venda
 * e devem ser confirmados pela autora antes da produção.
 */

export type Availability = "AVAILABLE" | "PRE_ORDER" | "OUT_OF_STOCK" | "DISCONTINUED";
export type ProductKind = "book" | "merch" | "bundle";
export type PurchaseMode = "cart" | "amazon";
export type Format = "Físico" | "Kindle" | "Novela" | "Pré-venda";

export interface Series {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  accent: string;
  order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  kind: ProductKind;
  purchase: PurchaseMode;
  format: Format;
  seriesId: string | null;
  seriesOrder: number | null;
  priceCents: number;
  salePriceCents?: number;
  availability: Availability;
  shortDescription: string;
  synopsis: string[];
  pages?: number;
  publishedAt?: string;
  publisher?: string;
  isbn?: string;
  dimensions?: string;
  cover: string;
  coverAlt: string;
  rating?: { value: number; count: number };
  amazonUrl?: string;
  uiclapUrl?: string;
  featured?: boolean;
  badge?: string;
  includes?: string[];
  production?: string;
  triggers?: string;
}

export const series: Series[] = [
  {
    id: "lagrimas",
    name: "Lágrimas de Diamante",
    slug: "lagrimas-de-diamante",
    tagline: "Fantasia de portal épica",
    description:
      "A série principal do Astraverso. Aretta Rose cai em Erytheia, a cidade de diamantes, e se vê no centro de uma guerra entre luz, sombras e artefatos primordiais.",
    accent: "#7FE7F5",
    order: 1,
  },
  {
    id: "casa",
    name: "Casa de Inverno",
    slug: "casa-de-inverno",
    tagline: "Fantasia sombria",
    description:
      "Elizabeth Stark carrega uma maldição que atravessa linhagens, mundos e a própria morte. Uma história sobre perda, identidade e o preço de continuar viva.",
    accent: "#B9D4EA",
    order: 2,
  },
  {
    id: "saint",
    name: "Os Saint-Aulaire",
    slug: "os-saint-aulaire",
    tagline: "Romance histórico",
    description:
      "Escândalos, acordos improváveis e libertinos de coração partido na família mais rica e poderosa de Leto.",
    accent: "#E8C68A",
    order: 3,
  },
  {
    id: "avulsos",
    name: "Fora das séries",
    slug: "fora-das-series",
    tagline: "Romance e contos",
    description:
      "Histórias que também habitam o Astraverso — ou que passam por ele — sem exigir leitura prévia de nenhuma série.",
    accent: "#FFB4A2",
    order: 4,
  },
];

const AMAZON = "https://www.amazon.com.br";

export const products: Product[] = [
  {
    id: "livro-lagrimas-de-diamante",
    slug: "lagrimas-de-diamante",
    name: "Lágrimas de Diamante",
    kind: "book",
    purchase: "amazon",
    format: "Kindle",
    seriesId: "lagrimas",
    seriesOrder: 1,
    priceCents: 1599,
    availability: "AVAILABLE",
    shortDescription: "Dois destinos se enlaçam quando dois mundos se chocam.",
    synopsis: [
      "Aretta Rose é uma humana que vive uma vida independente e tranquila em Dublin. Não existe rastro de magia em seu mundo além do que vê em séries e filmes. Mas bastou um piscar de olhos para que tudo mudasse.",
      "Acordando em um lugar desconhecido e sem saber como chegou ali, Aretta é jogada em uma nova realidade e guiada por uma estranha chama branca até o coração de uma cidade de diamantes — e para a tutela de Nehra Mitra, o provocante líder de regimento de Niheria.",
      "Presos em uma teia de mentiras e atração, os dois precisam descobrir por que uma humana sem magia foi trazida para o meio do caos. E até onde a presença dela pode influenciar o curso da guerra. Para o bem ou para o mal.",
    ],
    pages: 982,
    publishedAt: "2020-10-12",
    cover: "/covers/lagrimas-de-diamante-800.webp",
    coverAlt: "Capa de Lágrimas de Diamante, com arte em tons escuros e um diamante em destaque",
    rating: { value: 4.8, count: 1374 },
    amazonUrl: `${AMAZON}/L%C3%A1grimas-Diamante-Alycia-Carvalho-ebook/dp/B08L4KBQH1`,
    featured: true,
    badge: "O começo de tudo",
  },
  {
    id: "livro-tear-de-prata",
    slug: "tear-de-prata",
    name: "Tear de Prata",
    kind: "book",
    purchase: "amazon",
    format: "Kindle",
    seriesId: "lagrimas",
    seriesOrder: 2,
    priceCents: 1299,
    availability: "AVAILABLE",
    shortDescription: "Quando dois fios se enlaçam, uma tapeçaria de morte e sangue começa a ser tecida.",
    synopsis: [
      "Após uma traição inesperada, Erytheia está abalada. Mesmo que a cidade de diamantes permaneça de pé e sob a posse de Aerica, a chave dos mundos, há muito mais a se preocupar além da segurança dos Artefatos Primordiais.",
      "Nehra Mitra e os líderes tentam descobrir o paradeiro de Rouran e os próximos passos do exército sombrio, enquanto uma disputa silenciosa começa nos campos da diplomacia de Cithoria. Aretta Rose é jogada novamente aos fantasmas do próprio passado.",
      "A continuação de Lágrimas de Diamante acompanha a jornada de Aretta para se tornar o que nasceu para ser: a Protetora de Erytheia.",
    ],
    pages: 1360,
    publishedAt: "2021-04-21",
    cover: "/covers/tear-de-prata-800.webp",
    coverAlt: "Capa de Tear de Prata, segundo volume de Lágrimas de Diamante",
    rating: { value: 4.8, count: 606 },
    amazonUrl: `${AMAZON}/Tear-Prata-L%C3%A1grimas-Diamante-Livro-ebook/dp/B092N13J3X`,
  },
  {
    id: "livro-princesa-do-abismo",
    slug: "princesa-do-abismo",
    name: "Princesa do Abismo",
    kind: "book",
    purchase: "amazon",
    format: "Novela",
    seriesId: "lagrimas",
    seriesOrder: 2.5,
    priceCents: 699,
    availability: "AVAILABLE",
    shortDescription: "Antes de ser uma agente de Misa, Kolena Shinen era uma princesa das águas.",
    synopsis: [
      "Filha da poderosa Rainha Shivani das Águas do Leste, Kolena tinha tudo para se tornar a sucessora da mãe e assumir um lugar ao lado da soberana. Tudo dependia da Cerimônia de Maturação.",
      "Mas o destino tinha outros planos. E quando um diamante se quebra, uma nova história começa a ser traçada.",
      "Nesta novela de Lágrimas de Diamante, conheça uma nova faceta de uma das protagonistas mais complexas da série — a princesa que um dia pertenceu ao abismo.",
    ],
    pages: 156,
    publishedAt: "2021-12-16",
    cover: "/covers/princesa-do-abismo-800.webp",
    coverAlt: "Capa de Princesa do Abismo, novela de Lágrimas de Diamante",
    rating: { value: 4.6, count: 166 },
    amazonUrl: `${AMAZON}/Princesa-Abismo-novela-L%C3%A1grimas-Diamante-ebook/dp/B09NRBHH2M`,
  },
  {
    id: "livro-alma-de-chuva",
    slug: "alma-de-chuva",
    name: "Alma de Chuva",
    kind: "book",
    purchase: "amazon",
    format: "Kindle",
    seriesId: "lagrimas",
    seriesOrder: 3,
    priceCents: 1299,
    availability: "AVAILABLE",
    shortDescription: "Quando duas almas se conectam, um reino pode ser mudado.",
    synopsis: [
      "O último ataque em Erytheia deixou marcas não só na cidade, como nos corações de seus cidadãos. A missão para recuperar o Tear de Prata foi bem-sucedida, mas o preço cobrado custou mais do que Aretta estava disposta a pagar.",
      "Enquanto Erytheia tenta lidar com o luto e com revelações que ameaçam o frágil equilíbrio do Conselho, uma força capaz de abalar o mundo se ergue da luz e das águas.",
      "Amores são separados, descobertas reviram traumas, confianças se fragilizam e novas jogadas são feitas. Nada é o que parece — e nem deve ser.",
    ],
    pages: 1367,
    publishedAt: "2022-04-28",
    cover: "/covers/alma-de-chuva-800.webp",
    coverAlt: "Capa de Alma de Chuva, terceiro volume de Lágrimas de Diamante",
    rating: { value: 4.7, count: 387 },
    amazonUrl: `${AMAZON}/Alma-Chuva-L%C3%A1grimas-Diamante-Livro-ebook/dp/B09YLS3LSK`,
    triggers: "Conflitos parentais, violência gráfica, depressão, ansiedade, menstruação, luto e menção a suicídio.",
  },
  {
    id: "livro-coracao-de-cristal",
    slug: "coracao-de-cristal",
    name: "Coração de Cristal",
    kind: "book",
    purchase: "amazon",
    format: "Kindle",
    seriesId: "lagrimas",
    seriesOrder: 4,
    priceCents: 1399,
    availability: "AVAILABLE",
    shortDescription: "Quando dois corações se quebram, um cristal começa a brilhar.",
    synopsis: [
      "O surgimento de Eloma trouxe novas respostas e novos questionamentos para Erytheia. A Princesa das Primeiras Águas se prepara para persuadir o Decanato e começa a tecer sua própria teia de conspirações.",
      "Aretta Rose se ergue das cinzas e mergulha em segredos brilhantes, sonhos proféticos e nas almas que precisa salvar. Mesmo com generais inimigos presos e outros mortos, o perigo está longe de acabar.",
      "Uma corrida perturbadora começa pela posse do último Artefato Primordial: o Coração de Cristal.",
    ],
    pages: 1752,
    publishedAt: "2023-04-22",
    cover: "/covers/coracao-de-cristal-800.webp",
    coverAlt: "Capa de Coração de Cristal, quarto volume de Lágrimas de Diamante",
    rating: { value: 4.8, count: 185 },
    amazonUrl: `${AMAZON}/Cora%C3%A7%C3%A3o-Cristal-L%C3%A1grimas-Diamante-Livro-ebook/dp/B0C1Y4MSCR`,
  },
  {
    id: "livro-generais-de-sombras",
    slug: "generais-de-sombras",
    name: "Generais de Sombras",
    kind: "book",
    purchase: "amazon",
    format: "Kindle",
    seriesId: "lagrimas",
    seriesOrder: 4.5,
    priceCents: 899,
    availability: "AVAILABLE",
    shortDescription: "A história secreta dos generais do Imperador Cethin Itzal.",
    synopsis: [
      "Em um futuro distante, uma princesa e um historiador de cidades antigamente inimigas trocam cartas. O conteúdo entrelaça a história de Erytheia e Yula muito antes da Grande Guerra dos Artefatos Primordiais.",
      "Entre lendas e memórias, os excertos revelam detalhes do passado de quinze figuras emblemáticas: o Imperador Cethin Itzal e seus generais.",
      "Mas nem tudo que é dito por sussurros está longe da realidade. E, entre todos os monstros que um dia vagaram por Cithoria, eles não foram os piores.",
    ],
    pages: 468,
    publishedAt: "2024-04-22",
    cover: "/covers/generais-de-sombras-800.webp",
    coverAlt: "Capa de Generais de Sombras, spin-off de Lágrimas de Diamante",
    rating: { value: 4.7, count: 49 },
    amazonUrl: `${AMAZON}/Generais-Sombras-L%C3%A1grimas-Diamante-Carvalho-ebook/dp/B0D1TMSGG1`,
  },
  {
    id: "livro-a-maldicao-da-morte-invernal",
    slug: "a-maldicao-da-morte-invernal",
    name: "A Maldição da Morte Invernal",
    kind: "book",
    purchase: "amazon",
    format: "Kindle",
    seriesId: "casa",
    seriesOrder: 1,
    priceCents: 1099,
    availability: "AVAILABLE",
    shortDescription: "A última e mais trágica perda de Elizabeth Stark foi ela mesma.",
    synopsis: [
      "Milênios atrás, uma maldição misteriosa começou a afetar uma linhagem inteira. Sem origem para ser datada, nem cura conhecida para ser controlada, ela chegou a Elizabeth Stark no dia mais trágico de sua vida — o dia em que ela morreu.",
      "Enquanto fantasmas de perdas e pesadelos a assolam, Elizabeth começa uma jornada fria em busca de respostas através de cartas de alguém que já se foi, acompanhada da própria maldição: ela mesma, ainda mais mortal e invernal.",
      "Elizabeth tentará de tudo para manter vivo o que ainda existe — até sacrificar o próprio coração.",
    ],
    pages: 693,
    publishedAt: "2023-10-12",
    cover: "/covers/a-maldicao-da-morte-invernal-800.webp",
    coverAlt: "Capa de A Maldição da Morte Invernal, de Casa de Inverno",
    rating: { value: 4.2, count: 87 },
    amazonUrl: `${AMAZON}/Maldi%C3%A7%C3%A3o-Morte-Invernal-Inverno-Livro-ebook/dp/B0CJYPD89S`,
    badge: "Porta de entrada",
  },
  {
    id: "livro-as-regras-supremas-da-libertina",
    slug: "as-regras-supremas-da-libertina",
    name: "As Regras Supremas da Libertina",
    kind: "book",
    purchase: "amazon",
    format: "Kindle",
    seriesId: "saint",
    seriesOrder: 1,
    priceCents: 699,
    availability: "AVAILABLE",
    shortDescription: "Todos os libertinos têm regras a que não abrem mão. Libertinas também.",
    synopsis: [
      "Rhea Saint-Aulaire é a maior e mais notória libertina de Ourea. Para Gabriel Roux-Lemaire, o Conde de Evanus, ela é apenas a sua melhor amiga — e a única que pode salvá-lo da ruína.",
      "Sem uma moeda no bolso, Gabriel precisa encontrar uma noiva com dote suficiente para salvar a família. Empenhado em escapar do mercado casamenteiro, recorre à única pessoa engenhosa o bastante para achar a pessoa certa.",
      "Mas negociar com a maior libertina de Leto pode ser um caminho sem volta — principalmente para quem ainda tem um coração para ser quebrado.",
    ],
    pages: 311,
    publishedAt: "2024-07-12",
    cover: "/covers/as-regras-supremas-da-libertina-800.webp",
    coverAlt: "Capa de As Regras Supremas da Libertina, primeiro volume de Os Saint-Aulaire",
    rating: { value: 4.6, count: 99 },
    amazonUrl: `${AMAZON}/Regras-Supremas-Libertina-Saint-Aulaire-Livro-ebook/dp/B0CXLKSD3Q`,
  },
  {
    id: "livro-nao-dedico-este-livro-a-voce",
    slug: "nao-dedico-este-livro-a-voce",
    name: "Não Dedico Este Livro a Você",
    kind: "book",
    purchase: "cart",
    format: "Físico",
    seriesId: "avulsos",
    seriesOrder: 1,
    priceCents: 8580,
    salePriceCents: 8151,
    availability: "AVAILABLE",
    shortDescription: "Para o garoto que eu amei demais e partiu meu coração: não dedico este livro a você.",
    synopsis: [
      "Antônia de Albuquerque jamais pensou que seria uma autora com alcance mundial que emplacaria seu primeiro livro na lista de mais vendidos. Quando escreveu sobre seu fracassado namoro com o “cara número quatro” e se escondeu atrás do pseudônimo Iris Louise, não podia imaginar o alcance que teria.",
      "Quatro anos depois do best-seller “Flora Cheia de Narcisos”, ela está de volta à cidade onde nasceu e cresceu. E o que a espera pode fazê-la se arrepender de ter retornado.",
      "Porque Pietro Hong, o cara número quatro e a sua paixão mais avassaladora, descobriu quem é Iris Louise — e leu seu livro. E não está nada contente.",
    ],
    pages: 388,
    publishedAt: "2023-10-25",
    publisher: "UICLAP",
    dimensions: "15,9 × 23 × 2,1 cm",
    cover: "/covers/nao-dedico-fisico-800.webp",
    coverAlt: "Capa da edição física de Não Dedico Este Livro a Você",
    rating: { value: 4.6, count: 271 },
    amazonUrl: `${AMAZON}/N%C3%A3o-dedico-este-livro-voc%C3%AA-ebook/dp/B0BJV3B1G7`,
    uiclapUrl: "https://loja.uiclap.com/titulo/ua42975/",
    featured: true,
    badge: "Edição física",
  },
  {
    id: "livro-como-jupiter",
    slug: "como-jupiter",
    name: "Como Júpiter",
    kind: "book",
    purchase: "amazon",
    format: "Kindle",
    seriesId: "avulsos",
    seriesOrder: 2,
    priceCents: 599,
    availability: "AVAILABLE",
    shortDescription: "Uma poeta desesperançada, uma cidade de poetas e uma maré de conflitos internos.",
    synopsis: [
      "Ana Luísa dos Anjos é uma poeta desesperançada. Apesar de viver em Caxias, no Maranhão, considerada o berço de poetas como Gonçalves Dias e Álvaro de Azevedo, ela não poderia se sentir mais insignificante.",
      "Até que encontra alguém estranhamente disposto a ajudá-la e se vê irremediavelmente nadando contra uma maré de conflitos internos.",
      "Conto da série Meu Brasil é assim, ambientado no Maranhão.",
    ],
    pages: 23,
    publishedAt: "2022-09-23",
    publisher: "P.S.: Edições",
    cover: "/covers/como-jupiter-800.webp",
    coverAlt: "Capa de Como Júpiter, conto da série Meu Brasil é assim",
    rating: { value: 4.0, count: 10 },
    amazonUrl: `${AMAZON}/Como-J%C3%BApiter-Brasil-assim-Livro-ebook/dp/B0BGCPZB7H`,
  },

  // -------------------------------------------------------------------------
  // Lembranças — pré-venda. Imagens conceituais, produção sob demanda.
  // -------------------------------------------------------------------------
  {
    id: "merch-marcador-lagrima",
    slug: "marcador-lagrima-de-diamante",
    name: "Marcador Lágrima de Diamante",
    kind: "merch",
    purchase: "cart",
    format: "Pré-venda",
    seriesId: "lagrimas",
    seriesOrder: null,
    priceCents: 2990,
    availability: "PRE_ORDER",
    shortDescription: "Marcador metálico em formato de gota, com banho prateado e detalhe em ciano.",
    synopsis: [
      "Um marcador de metal com 12 cm, inspirado na lágrima que dá nome à série. Acabamento fosco, gravação do diamante de Erytheia e fita de cetim ciano.",
      "Peça de pré-venda: a produção é confirmada com a autora antes de qualquer cobrança.",
    ],
    cover: "/lembrancas/marcador-lagrima.svg",
    coverAlt: "Ilustração conceitual de um marcador metálico em forma de gota",
    badge: "Pré-venda",
    includes: ["1 marcador metálico", "Embalagem de papel semente", "Fita de cetim ciano"],
    production: "Produção sob demanda · 20 a 30 dias após a confirmação",
  },
  {
    id: "merch-poster-erytheia",
    slug: "poster-erytheia",
    name: "Pôster Mapa de Erytheia",
    kind: "merch",
    purchase: "cart",
    format: "Pré-venda",
    seriesId: "lagrimas",
    seriesOrder: null,
    priceCents: 4490,
    availability: "PRE_ORDER",
    shortDescription: "A cidade de diamantes em um pôster A3, impresso em papel fosco 250 g.",
    synopsis: [
      "Uma interpretação cartográfica de Erytheia e de Niheria, com os pontos citados na série. Impressão colorida em papel fosco 250 g, formato A3 (29,7 × 42 cm).",
      "A arte é conceitual e será finalizada com a autora antes da produção.",
    ],
    cover: "/lembrancas/poster-erytheia.svg",
    coverAlt: "Ilustração conceitual de um pôster com mapa e planetas",
    badge: "Pré-venda",
    includes: ["1 pôster A3", "Tubete de envio", "Cartão com a ordem de leitura"],
    production: "Produção sob demanda · 15 a 25 dias após a confirmação",
  },
  {
    id: "merch-vela-casa-de-inverno",
    slug: "vela-casa-de-inverno",
    name: "Vela Casa de Inverno",
    kind: "merch",
    purchase: "cart",
    format: "Pré-venda",
    seriesId: "casa",
    seriesOrder: null,
    priceCents: 6490,
    availability: "PRE_ORDER",
    shortDescription: "Cera de soja, pavio de algodão e uma composição amadeirada para ler no frio.",
    synopsis: [
      "Vela de 180 g em copo de vidro âmbar, com cera de soja e pavio de algodão. Notas de cedro, bergamota e um fundo seco de madeira.",
      "Uma lembrança para acompanhar as noites de Casa de Inverno. Tempo de queima aproximado: 35 horas.",
    ],
    cover: "/lembrancas/vela-casa-de-inverno.svg",
    coverAlt: "Ilustração conceitual de uma vela em copo de vidro",
    badge: "Pré-venda",
    includes: ["1 vela de 180 g", "Copo de vidro âmbar", "Selo de cera ciano"],
    production: "Produção artesanal · 20 a 30 dias após a confirmação",
  },
  {
    id: "merch-ecobag-astraverso",
    slug: "ecobag-astraverso",
    name: "Ecobag Astraverso",
    kind: "merch",
    purchase: "cart",
    format: "Pré-venda",
    seriesId: null,
    seriesOrder: null,
    priceCents: 7490,
    availability: "PRE_ORDER",
    shortDescription: "Algodão cru 100%, estampa do símbolo do Astraverso em ciano.",
    synopsis: [
      "Sacola de algodão cru 100%, 38 × 42 cm, com alças reforçadas e estampa em serigrafia ciano.",
      "O símbolo do Astraverso é impresso em uma tinta à base de água, com acabamento suave.",
    ],
    cover: "/lembrancas/ecobag-astraverso.svg",
    coverAlt: "Ilustração conceitual de uma ecobag de algodão com estampa",
    badge: "Pré-venda",
    includes: ["1 ecobag 38 × 42 cm", "Alças reforçadas", "Estampa em serigrafia"],
    production: "Produção sob demanda · 15 a 25 dias após a confirmação",
  },
  {
    id: "merch-caneca-cidade-de-diamantes",
    slug: "caneca-cidade-de-diamantes",
    name: "Caneca Cidade de Diamantes",
    kind: "merch",
    purchase: "cart",
    format: "Pré-venda",
    seriesId: "lagrimas",
    seriesOrder: null,
    priceCents: 5490,
    availability: "PRE_ORDER",
    shortDescription: "Cerâmica 325 ml com o skyline de Erytheia em traço fino.",
    synopsis: [
      "Caneca de cerâmica branca, 325 ml, com ilustração do skyline de Erytheia em traço fino ciano. Pode ir ao micro-ondas e à lava-louças.",
      "Embalagem individual em caixa de papelão reciclado.",
    ],
    cover: "/lembrancas/caneca-cidade-de-diamantes.svg",
    coverAlt: "Ilustração conceitual de uma caneca de cerâmica com desenho de cidade",
    badge: "Pré-venda",
    includes: ["1 caneca 325 ml", "Caixa individual", "Cartão de cuidado"],
    production: "Produção sob demanda · 15 a 25 dias após a confirmação",
  },
  {
    id: "merch-kit-marcadores",
    slug: "kit-seis-marcadores",
    name: "Kit 6 Marcadores das Séries",
    kind: "merch",
    purchase: "cart",
    format: "Pré-venda",
    seriesId: null,
    seriesOrder: null,
    priceCents: 4990,
    availability: "PRE_ORDER",
    shortDescription: "Seis marcadores de papel couché 300 g, um para cada série e livro avulso.",
    synopsis: [
      "Seis marcadores ilustrados em papel couché 300 g, com laminação fosca e corte especial. Cada um representa uma das séries do Astraverso: Lágrimas de Diamante, Casa de Inverno, Os Saint-Aulaire e as histórias avulsas.",
      "O kit vem em um envelope de papel kraft com selo ciano.",
    ],
    cover: "/lembrancas/kit-marcadores.svg",
    coverAlt: "Ilustração conceitual de seis marcadores coloridos enfileirados",
    badge: "Pré-venda",
    includes: ["6 marcadores", "Envelope kraft", "Selo ciano"],
    production: "Produção sob demanda · 10 a 20 dias após a confirmação",
  },
  {
    id: "merch-caixa-colecionador",
    slug: "caixa-colecionador-astraverso",
    name: "Caixa Colecionador Astraverso",
    kind: "bundle",
    purchase: "cart",
    format: "Pré-venda",
    seriesId: null,
    seriesOrder: null,
    priceCents: 18990,
    availability: "PRE_ORDER",
    shortDescription: "Livro físico, marcador metálico, pôster A3 e vela — a primeira caixa do universo.",
    synopsis: [
      "Uma caixa de papelão rígido com impressão ciano, reunindo o livro físico “Não Dedico Este Livro a Você”, o marcador metálico Lágrima de Diamante, o pôster A3 de Erytheia e a vela Casa de Inverno.",
      "Edição de lançamento, montada à mão. A caixa é uma reserva de pré-venda e só é cobrada depois da confirmação de disponibilidade e frete.",
    ],
    cover: "/lembrancas/caixa-colecionador.svg",
    coverAlt: "Ilustração conceitual de uma caixa de colecionador aberta com livros e brindes",
    badge: "Pré-venda · edição de lançamento",
    includes: [
      "1 livro físico Não Dedico Este Livro a Você",
      "1 marcador metálico Lágrima de Diamante",
      "1 pôster A3 Mapa de Erytheia",
      "1 vela Casa de Inverno 180 g",
      "Embalagem de colecionador",
    ],
    production: "Montagem artesanal · 25 a 35 dias após a confirmação",
  },
];

export const books = products.filter((p) => p.kind === "book");
export const merch = products.filter((p) => p.kind !== "book");

export const kindLabels: Record<string, string> = {
  book: "Livro",
  merch: "Lembrança",
  bundle: "Caixa",
};

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function productById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function productBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function seriesById(id: string | null): Series | undefined {
  return id ? series.find((s) => s.id === id) : undefined;
}

export function booksInSeries(seriesId: string): Product[] {
  return books
    .filter((p) => p.seriesId === seriesId && p.format !== "Físico")
    .sort((a, b) => (a.seriesOrder ?? 99) - (b.seriesOrder ?? 99));
}

export function readingOrder(): Product[] {
  const ids = [
    "livro-lagrimas-de-diamante",
    "livro-tear-de-prata",
    "livro-princesa-do-abismo",
    "livro-alma-de-chuva",
    "livro-coracao-de-cristal",
    "livro-generais-de-sombras",
    "livro-a-maldicao-da-morte-invernal",
    "livro-as-regras-supremas-da-libertina",
    "livro-nao-dedico-este-livro-a-voce",
    "livro-como-jupiter",
  ];
  return ids.map((id) => productById(id)!).filter(Boolean);
}

/** Versão enxuta usada pelo carrinho no navegador. */
export const cartCatalog = products
  .filter((p) => p.purchase === "cart")
  .map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    priceCents: p.salePriceCents ?? p.priceCents,
    priceOriginalCents: p.salePriceCents ? p.priceCents : undefined,
    cover: p.cover,
    format: p.format,
    availability: p.availability,
    kind: p.kind,
  }));
