# Astraverso — Loja Oficial

Loja oficial do universo literário **Astraverso**, criado por **Alycia Carvalho**. Site estático publicado no GitHub Pages em <https://jneves07.github.io/astraverso/>.

O projeto reúne e-books da Amazon Kindle, a edição física de _Não Dedico Este Livro a Você_ e lembranças em pré-venda. O carrinho funciona no navegador e gera um pedido para confirmação direta com a autora — o site não processa pagamento.

## Stack

- Astro 5 + TypeScript
- `@astrojs/sitemap`
- Fontes locais via Fontsource
- Deploy por GitHub Actions para o GitHub Pages
- Dados do catálogo em um único arquivo TypeScript

## Rodar localmente

```bash
npm install
npm run dev
```

Abra <http://localhost:4321/astraverso/>.

## Scripts

| Comando        | O que faz                                                      |
| -------------- | -------------------------------------------------------------- |
| `npm run dev`  | Servidor de desenvolvimento                                    |
| `npm run build`| Gera `dist/` e valida páginas e links internos                  |
| `npm run check`| Diagnósticos de TypeScript e Astro                              |
| `npm run validate` | Valida o catálogo (IDs, preços, pré-venda e capas locais)   |
| `npm run preview` | Serve o build local                                          |

## Estrutura

```text
src/
  components/       Header, footer, cards, gaveta de sacola, busca e menu
  data/
    catalog.ts      Catálogo editável: livros, lembranças, preços e links
    site.ts         Identidade, contato, redes e textos de pedido
  layouts/
    Base.astro      SEO, Open Graph, JSON-LD e componentes globais
  lib/
    paths.ts        Prefixo /astraverso e URLs absolutas
  pages/
    index.astro     Página inicial
    livros/         Catálogo com filtros e busca
    lembrancas/     Pré-venda de produtos físicos
    produto/[slug]/ Página de cada obra ou lembrança
    sacola/         Sacola persistida em localStorage
    checkout/       Dados do pedido e estimativa de frete
    pedido/         Confirmação e mensagem pronta para envio
    universo/       Séries, linha do tempo, ordem de leitura e FAQ
    autora/         Sobre Alycia Carvalho
    politicas/      Trocas, envio, privacidade e FAQ
    404.astro
  scripts/
    store.ts        Carrinho, filtros, busca, frete e checkout
  styles/
    global.css      Sistema visual da loja
public/
  art/              Imagem Open Graph
  covers/           Capas reais dos livros em WebP
  lembrancas/       Ilustrações conceituais das lembranças
  favicon.svg
  site.webmanifest
scripts/
  validate-catalog.mjs
  validate-build.mjs
```

## Editando o catálogo

Tudo que aparece na loja vem de `src/data/catalog.ts`:

- `priceCents` é o preço em centavos, sempre inteiro.
- `salePriceCents`, quando presente, é o preço promocional exibido.
- `purchase: "amazon"` leva o leitor à Amazon; `"cart"` adiciona à sacola.
- `availability: "PRE_ORDER"` identifica lembranças produzidas sob demanda.
- `cover` aponta para um arquivo em `public/covers/` ou `public/lembrancas/`.

Os preços dos e-books foram coletados nas páginas públicas da Amazon e o preço da edição física na UICLAP. Se um preço mudar, atualize apenas `catalog.ts`.

## Checkout

1. O visitante monta a sacola em `localStorage` (`astraverso:cart:v1`).
2. Em `/checkout/`, informa nome, e-mail, telefone, CEP e endereço.
3. A loja mostra uma **estimativa** de frete por região; o valor final é confirmado no atendimento.
4. O pedido é salvo em `localStorage` e a confirmação abre em `/pedido/`.
5. A página gera uma mensagem pronta para `wa.me` quando `site.whatsapp` estiver preenchido; enquanto o número não é informado, usa `mailto:`.

Para ativar o WhatsApp, preencha `site.whatsapp` em `src/data/site.ts` com DDI e DDD, apenas dígitos, por exemplo `5511999999999`.

> Nenhum pagamento é cobrado pelo site. Pedidos físicos e lembranças dependem de confirmação de disponibilidade, frete e prazo.

## Publicação

O workflow `.github/workflows/deploy.yml` roda `npm ci`, `npm run validate` e `npm run build`, depois publica `dist/` via GitHub Pages. É necessário habilitar **GitHub Actions** como fonte em **Settings → Pages**.

O `base` do Astro é `/astraverso`, então todos os links internos já saem prefixados para o subdiretório do Pages.

## Notas de conteúdo

- O nome correto da autora é **Alycia Carvalho**.
- A marca guarda-chuva das histórias é **Astraverso**; Lágrimas de Diamante é a série principal.
- As capas dos livros são reais. As artes de lembranças são conceituais e estão sinalizadas no site como visualização, não foto do produto final.
- Os e-books são vendidos pela Amazon/KDP; por isso o site não oferece download de arquivos.

## Licença

Conteúdo e identidade visual pertencem a Alycia Carvalho / Astraverso. O código deste repositório é usado para manter a loja oficial.
