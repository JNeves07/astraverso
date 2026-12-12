/* ==========================================================================
   Astraverso — comportamento da loja
   Carrinho em localStorage, gaveta, busca, filtros, frete estimado e checkout
   via WhatsApp (ou e-mail, quando não há número configurado).
   ========================================================================== */

import { site } from "../data/site";

type CartItem = { id: string; qty: number };

type CatalogEntry = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  priceOriginalCents?: number;
  cover: string;
  format: string;
  availability: string;
  kind: string;
};

type SearchEntry = {
  slug: string;
  name: string;
  kind: string;
  format: string;
  price: number;
  cover: string;
};

const CART_KEY = "astraverso:cart:v1";
const USER_KEY = "astraverso:user:v1";
const ORDER_KEY = "astraverso:orders:v1";
const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
const withBase = (path: string) => `${base}${path.startsWith("/") ? path : `/${path}`}`;

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* modo privado */
  }
}

/* --------------------------------------------------------------------------  
   Conta da leitora (autenticação local para demo estático)
   -------------------------------------------------------------------------- */

type Usuario = {
  id: string;
  nome: string;
  email: string;
  plano: "gratuito" | "leitora";
  criadoEm: string;
};

type Pedido = {
  codigo: string;
  data: string;
  totalCents: number;
  status: "recebido" | "confirmado" | "enviado" | "cancelado";
  itens: { nome: string; qty: number; priceCents: number }[];
};

const PLANOS = {
  gratuito: { nome: "Leitora", precoMensalCents: 0, descontoLembranças: 0 },
  leitora: { nome: "Leitora do Astraverso", precoMensalCents: 1990, descontoLembranças: 15 },
} as const;

let usuario: Usuario | null = readJSON<Usuario | null>(USER_KEY, null);
let pedidos: Pedido[] = readJSON<Pedido[]>(ORDER_KEY, []);

function persistUsuario() {
  writeJSON(USER_KEY, usuario);
}

function persistPedidos() {
  writeJSON(ORDER_KEY, pedidos);
}

function estaLogado() {
  return usuario !== null;
}

function usuarioLogado() {
  return usuario;
}

function cadastrar({ nome, email }: { nome: string; email: string }) {
  if (usuario) throw new Error("Já há uma sessão aberta.");
  const novo: Usuario = {
    id: Date.now().toString(),
    nome,
    email,
    plano: "gratuito",
    criadoEm: new Date().toISOString(),
  };
  usuario = novo;
  persistUsuario();
  return novo;
}

function login({ nome, email }: { nome: string; email: string }) {
  if (usuario) throw new Error("Já há uma sessão aberta.");
  // Demo estático: aceita qualquer e-mail/senha (sem backend real).
  const existente = pedidos.filter((p) => p.codigo.includes(email.split("@")[0]));
  const novo: Usuario = {
    id: Date.now().toString(),
    nome,
    email,
    plano: "gratuito",
    criadoEm: new Date().toISOString(),
  };
  usuario = novo;
  persistUsuario();
  return novo;
}

function logout() {
  usuario = null;
  writeJSON(USER_KEY, null);
}

function adicionarPedido(pedido: Omit<Pedido, "codigo" | "data">) {
  const novo: Pedido = {
    ...pedido,
    codigo: `AST-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`,
    data: new Date().toISOString(),
  };
  pedidos.push(novo);
  persistPedidos();
  return novo;
}

function planoDoUsuario() {
  return usuario ? PLANOS[usuario.plano] : PLANOS.gratuito;
}

function preçoComDesconto(cents: number) {
  if (!usuario || usuario.plano !== "leitora") return cents;
  const desconto = PLANOS.leitora.descontoLembranças;
  return Math.round(cents * ((100 - desconto) / 100));
}

/* --------------------------------------------------------------------------  
   Carrinho
   -------------------------------------------------------------------------- */

const catalog: CatalogEntry[] = (() => {
  const el = $("#cart-catalog");
  if (!el?.textContent) return [];
  try {
    return JSON.parse(el.textContent) as CatalogEntry[];
  } catch {
    return [];
  }
})();

const catalogById = new Map(catalog.map((p) => [p.id, p]));

let cart: CartItem[] = readJSON<CartItem[]>(CART_KEY, []).filter(
  (item) => item && catalogById.has(item.id) && item.qty > 0,
);

function persist() {
  writeJSON(CART_KEY, cart);
  renderCart();
  syncQtyInputs();
}

function cartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal() {
  const plano = planoDoUsuario();
  return cart.reduce(
    (sum, item) => {
      const entry = catalogById.get(item.id);
      if (!entry) return sum;
      const preco = plano.descontoLembranças > 0 && entry.kind !== "book" ? preçoComDesconto(entry.priceCents) : entry.priceCents;
      return sum + preco * item.qty;
    },
    0,
  );
}

function addToCart(id: string, qty = 1) {
  if (!catalogById.has(id)) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.qty = Math.min(99, existing.qty + qty);
  else cart.push({ id, qty: Math.min(99, Math.max(1, qty)) });
  persist();
  const entry = catalogById.get(id)!;
  toast(`${entry.name} foi para a sacola.`);
  openCart();
}

function setQty(id: string, qty: number) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  if (qty <= 0) cart = cart.filter((i) => i.id !== id);
  else item.qty = Math.min(99, qty);
  persist();
}

function removeFromCart(id: string) {
  cart = cart.filter((i) => i.id !== id);
  persist();
}

/* --------------------------------------------------------------------------
   Gaveta da sacola
   -------------------------------------------------------------------------- */

const drawer = $("[data-cart-drawer]");
const overlay = $("[data-cart-overlay]");
let lastFocus: HTMLElement | null = null;

function openCart() {
  if (!drawer) return;
  lastFocus = document.activeElement as HTMLElement;
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  overlay?.classList.add("is-open");
  document.body.classList.add("no-scroll");
  $<HTMLButtonElement>("[data-cart-close]", drawer)?.focus();
}

function closeCart() {
  if (!drawer) return;
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  overlay?.classList.remove("is-open");
  document.body.classList.remove("no-scroll");
  lastFocus?.focus?.();
}

function renderCart() {
  const body = $("[data-cart-body]");
  const foot = $("[data-cart-foot]");
  const total = $("[data-cart-total]");
  const summary = $("[data-cart-summary]");
  const count = cartCount();

  $$("[data-cart-count]").forEach((el) => {
    el.textContent = String(count);
    el.classList.toggle("is-visible", count > 0);
  });

  if (summary) {
    summary.textContent = count === 0 ? "0 itens" : `${count} ${count === 1 ? "item" : "itens"}`;
  }

  if (!body) return;

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
        <p>Sua sacola está vazia. Os livros e lembranças do Astraverso esperam por você.</p>
        <a class="btn btn--sm" href="${withBase("/livros/")}">Explorar livros</a>
      </div>`;
    if (foot) foot.hidden = true;
    return;
  }

  body.innerHTML = cart
    .map((item) => {
      const p = catalogById.get(item.id)!;
      return `
        <div class="cart-line" data-line="${p.id}">
          <div class="cart-line__img"><img src="${withBase(p.cover)}" alt="" width="124" height="155" loading="lazy" /></div>
          <div class="cart-line__body">
            <div class="cart-line__title">${escapeHtml(p.name)}</div>
            <div class="cart-line__meta">${escapeHtml(p.format)}</div>
            <div class="cart-line__controls">
              <div class="qty">
                <button type="button" data-line-dec aria-label="Diminuir quantidade">−</button>
                <input type="text" inputmode="numeric" value="${item.qty}" data-line-qty aria-label="Quantidade" />
                <button type="button" data-line-inc aria-label="Aumentar quantidade">+</button>
              </div>
              <button class="cart-line__remove" type="button" data-line-remove>Remover</button>
            </div>
          </div>
          <div class="cart-line__price">${brl(p.priceCents * item.qty)}</div>
        </div>`;
    })
    .join("");

  if (foot) foot.hidden = false;
  if (total) total.textContent = brl(cartTotal());
}

/* --------------------------------------------------------------------------
   Página da sacola e checkout
   -------------------------------------------------------------------------- */

function renderCartPage() {
  const root = $("[data-cart-page]");
  if (!root) return;
  const table = $("[data-cart-table]", root);
  const empty = $("[data-cart-page-empty]", root);
  const content = $("[data-cart-page-content]", root);
  if (!table || !empty || !content) return;

  if (cart.length === 0) {
    table.innerHTML = "";
    empty.classList.add("is-visible");
    content.hidden = true;
    return;
  }

  empty.classList.remove("is-visible");
  content.hidden = false;

  table.innerHTML = cart
    .map((item) => {
      const p = catalogById.get(item.id)!;
      return `
        <div class="cart-row" data-line="${p.id}">
          <div class="cart-row__img"><img src="${withBase(p.cover)}" alt="${escapeHtml(p.name)}" width="184" height="230" loading="lazy" /></div>
          <div>
            <div class="cart-row__title"><a href="${withBase(`/produto/${p.slug}/`)}">${escapeHtml(p.name)}</a></div>
            <div class="cart-row__meta">${escapeHtml(p.format)} · ${p.availability === "PRE_ORDER" ? "Pré-venda" : "Disponível"}</div>
            <div class="cart-row__controls">
              <div class="qty">
                <button type="button" data-line-dec aria-label="Diminuir quantidade">−</button>
                <input type="text" inputmode="numeric" value="${item.qty}" data-line-qty aria-label="Quantidade" />
                <button type="button" data-line-inc aria-label="Aumentar quantidade">+</button>
              </div>
              <button class="cart-line__remove" type="button" data-line-remove>Remover</button>
            </div>
          </div>
          <div class="cart-row__price">
            ${brl(p.priceCents * item.qty)}
            ${p.priceOriginalCents ? `<small>${escapeHtml(p.format)}</small>` : `<small>${escapeHtml(p.format)}</small>`}
          </div>
        </div>`;
    })
    .join("");

  const subtotal = $("[data-cart-subtotal]", root);
  if (subtotal) subtotal.textContent = brl(cartTotal());
}

function renderCheckout() {
  const root = $("[data-checkout-page]");
  if (!root) return;

  const lines = $("[data-checkout-lines]", root);
  const subtotalEl = $("[data-checkout-subtotal]", root);
  const shippingEl = $("[data-checkout-shipping]", root);
  const totalEl = $("[data-checkout-total]", root);
  const countEl = $("[data-checkout-count]", root);
  const submit = $<HTMLButtonElement>("[data-checkout-submit]", root);
  const form = $<HTMLFormElement>("[data-checkout-form]", root);
  const cepInput = $<HTMLInputElement>("[data-checkout-cep]", root);

  if (!lines || !form || !submit || !subtotalEl || !totalEl) return;

  if (cart.length === 0) {
    lines.innerHTML = `<p class="muted" style="font-size:13px">Sua sacola está vazia. <a class="link-arrow" href="${withBase("/livros/")}" style="display:inline-flex">Explorar o catálogo</a></p>`;
    submit.disabled = true;
    submit.setAttribute("aria-disabled", "true");
    if (shippingEl) shippingEl.textContent = brl(0);
    totalEl.textContent = brl(0);
    return;
  }

  lines.innerHTML = cart
    .map((item) => {
      const p = catalogById.get(item.id)!;
      return `
        <div class="checkout-line">
          <img src="${withBase(p.cover)}" alt="" width="84" height="105" loading="lazy" />
          <div class="checkout-line__body">
            <div class="checkout-line__title">${escapeHtml(p.name)}</div>
            <div class="checkout-line__meta">${item.qty} × ${brl(p.priceCents)}</div>
          </div>
          <div class="checkout-line__price">${brl(p.priceCents * item.qty)}</div>
        </div>`;
    })
    .join("");

  const subtotal = cartTotal();
  const shipping = estimateShipping(cepInput?.value ?? "", subtotal);
  subtotalEl.textContent = brl(subtotal);
  if (shippingEl) shippingEl.textContent = shipping === null ? "Informe o CEP" : shipping === 0 ? "A confirmar" : brl(shipping);
  if (countEl) countEl.textContent = String(cartCount());
  totalEl.textContent = brl(subtotal + (shipping ?? 0));

  cepInput?.addEventListener("input", () => {
    const value = estimateShipping(cepInput.value, subtotal);
    if (shippingEl) shippingEl.textContent = value === null ? "Informe o CEP" : value === 0 ? "A confirmar" : brl(value);
    totalEl.textContent = brl(subtotal + (value ?? 0));
    updateWhatsAppLink(subtotal + (value ?? 0));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (cart.length === 0) return;

    const data = new FormData(form);
    const name = String(data.get("nome") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("telefone") ?? "").trim();
    const cep = String(data.get("cep") ?? "").trim();
    const address = String(data.get("endereco") ?? "").trim();
    const notes = String(data.get("observacoes") ?? "").trim();
    const ship = estimateShipping(cep, subtotal) ?? 0;
    const code = orderCode();

    const summary = buildOrderMessage({
      code,
      name,
      email,
      phone,
      cep,
      address,
      notes,
      items: cart.map((item) => {
        const p = catalogById.get(item.id)!;
        return { name: p.name, format: p.format, qty: item.qty, priceCents: p.priceCents };
      }),
      subtotal,
      shipping: ship,
      total: subtotal + ship,
    });

    // Salva o pedido na conta da leitora (se logada)
    if (usuario) {
      adicionarPedido({
        totalCents: subtotal + ship,
        status: "recebido",
        itens: cart.map((item) => {
          const p = catalogById.get(item.id)!;
          return { name: p.name, qty: item.qty, priceCents: p.priceCents };
        }),
      });
    }

    writeJSON("astraverso:last-order", {
      code,
      name,
      summary,
      total: subtotal + ship,
      createdAt: new Date().toISOString(),
      items: cart.map((item) => {
        const p = catalogById.get(item.id)!;
        return { name: p.name, qty: item.qty, priceCents: p.priceCents };
      }),
    });

    cart = [];
    writeJSON(CART_KEY, cart);
    renderCart();

    window.location.href = `${withBase("/pedido/")}?codigo=${encodeURIComponent(code)}&canal=${site.whatsapp ? "whatsapp" : "email"}`;
  });

  updateWhatsAppLink(subtotal);
}

function updateWhatsAppLink(total: number) {
  const link = $<HTMLAnchorElement>("[data-checkout-whatsapp]");
  if (!link) return;
  const url = site.whatsapp
    ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Olá! Quero fazer um pedido pelo site do Astraverso.")}`
    : `https://wa.me/?text=${encodeURIComponent("Olá! Quero fazer um pedido pelo site do Astraverso.")}`;
  link.href = url;
  link.dataset.total = String(total);
}

function orderCode() {
  const now = new Date();
  const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AST-${stamp}-${rand}`;
}

/**
 * Frete ESTIMADO por região (valores de referência, confirmados no atendimento).
 * Retorna null quando o CEP ainda não tem 8 dígitos e 0 quando não há estimativa.
 */
function estimateShipping(cepRaw: string, subtotalCents: number): number | null {
  const cep = cepRaw.replace(/\D/g, "");
  if (cep.length !== 8) return null;
  const prefix = Number(cep.slice(0, 2));
  let value = 3290;
  if (prefix <= 39) value = 1990;
  else if (prefix <= 65) value = 3290;
  else if (prefix <= 69) value = 3990;
  else if (prefix <= 79) value = 2790;
  else value = 2490;

  // Pedidos acima de R$ 300 ganham frete estimado reduzido.
  if (subtotalCents >= 30000) value = Math.max(0, value - 1000);
  return value;
}

function buildOrderMessage(order: {
  code: string;
  name: string;
  email: string;
  phone: string;
  cep: string;
  address: string;
  notes: string;
  items: { name: string; format: string; qty: number; priceCents: number }[];
  subtotal: number;
  shipping: number;
  total: number;
}) {
  const lines = [
    `*Pedido Astraverso — ${order.code}*`,
    "",
    ...order.items.map(
      (item) => `• ${item.qty}× ${item.name} (${item.format}) — ${brl(item.priceCents * item.qty)}`,
    ),
    "",
    `Subtotal: ${brl(order.subtotal)}`,
    `Frete estimado: ${brl(order.shipping)}`,
    `*Total estimado: ${brl(order.total)}*`,
    "",
    `Nome: ${order.name}`,
    `E-mail: ${order.email}`,
    `Telefone: ${order.phone}`,
    `CEP: ${order.cep}`,
    `Endereço: ${order.address}`,
  ];
  if (order.notes) lines.push(`Observações: ${order.notes}`);
  lines.push("", "Pedido feito pelo site astraverso — aguardo a confirmação de disponibilidade e frete.");
  return lines.join("\n");
}

/* --------------------------------------------------------------------------
   Página de confirmação
   -------------------------------------------------------------------------- */

function renderConfirmation() {
  const root = $("[data-order-page]");
  if (!root) return;
  const order = readJSON<{
    code: string;
    name: string;
    summary: string;
    total: number;
    items: { name: string; qty: number; priceCents: number }[];
  } | null>("astraverso:last-order", null);

  const codeEl = $("[data-order-code]", root);
  const summaryEl = $("[data-order-summary]", root);
  const nameEl = $("[data-order-name]", root);
  const whatsappBtn = $<HTMLAnchorElement>("[data-order-whatsapp]", root);
  const emailBtn = $<HTMLAnchorElement>("[data-order-email]", root);
  const copyBtn = $<HTMLButtonElement>("[data-order-copy]", root);

  if (!order) {
    if (codeEl) codeEl.textContent = "—";
    if (summaryEl) summaryEl.innerHTML = `<p class="muted" style="font-size:13px">Nenhum pedido recente neste navegador. Se você acabou de finalizar, volte à sacola e tente novamente.</p>`;
    if (whatsappBtn) whatsappBtn.hidden = true;
    if (emailBtn) emailBtn.hidden = true;
    if (copyBtn) copyBtn.hidden = true;
    return;
  }

  if (codeEl) codeEl.textContent = order.code;
  if (nameEl) nameEl.textContent = order.name.split(" ")[0] || "leitora";
  if (summaryEl) {
    summaryEl.innerHTML = `
      <ul>
        ${order.items.map((item) => `<li><span>${item.qty}× ${escapeHtml(item.name)}</span><b>${brl(item.priceCents * item.qty)}</b></li>`).join("")}
        <li><span>Total estimado</span><b>${brl(order.total)}</b></li>
      </ul>`;
  }

  if (whatsappBtn) {
    const href = site.whatsapp
      ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(order.summary)}`
      : `https://wa.me/?text=${encodeURIComponent(order.summary)}`;
    whatsappBtn.href = href;
  }

  if (emailBtn) {
    const subject = `Pedido ${order.code} — Astraverso`;
    emailBtn.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(order.summary)}`;
  }

  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(order.summary);
      toast("Resumo do pedido copiado.");
    } catch {
      toast("Não foi possível copiar. Selecione o resumo manualmente.");
    }
  });
}

/* --------------------------------------------------------------------------
   Busca
   -------------------------------------------------------------------------- */

const searchModal = $("[data-search-modal]");
const searchInput = $<HTMLInputElement>("[data-search-input]");
const searchResults = $("[data-search-results]");
const searchIndex: SearchEntry[] = (() => {
  const el = $("#search-index");
  if (!el?.textContent) return [];
  try {
    return JSON.parse(el.textContent) as SearchEntry[];
  } catch {
    return [];
  }
})();

function openSearch() {
  if (!searchModal) return;
  lastFocus = document.activeElement as HTMLElement;
  searchModal.classList.add("is-open");
  searchModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  searchInput?.focus();
  runSearch("");
}

function closeSearch() {
  if (!searchModal) return;
  searchModal.classList.remove("is-open");
  searchModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  lastFocus?.focus?.();
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function runSearch(query: string) {
  if (!searchResults) return;
  const q = normalize(query.trim());
  const matches = (q ? searchIndex.filter((p) => normalize(p.name).includes(q)) : searchIndex).slice(0, 8);

  if (matches.length === 0) {
    searchResults.innerHTML = `<div class="search-empty">Nenhum resultado para “${escapeHtml(query)}”. Tente outro título ou série.</div>`;
    return;
  }

  searchResults.innerHTML = matches
    .map(
      (p) => `
        <a class="search-result" href="${withBase(`/produto/${p.slug}/`)}">
          <img src="${withBase(p.cover)}" alt="" width="44" height="55" loading="lazy" />
          <span>
            <span class="search-result__title">${escapeHtml(p.name)}</span>
            <span class="search-result__meta">${escapeHtml(p.format)}</span>
          </span>
          <span class="search-result__price">${brl(p.price)}</span>
        </a>`,
    )
    .join("");
}

/* --------------------------------------------------------------------------
   Menu mobile, toast e revelações
   -------------------------------------------------------------------------- */

const mobileMenu = $("[data-mobile-menu]");

function openMenu() {
  if (!mobileMenu) return;
  mobileMenu.classList.add("is-open");
  mobileMenu.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  $<HTMLButtonElement>("[data-menu-close]", mobileMenu)?.focus();
}

function closeMenu() {
  if (!mobileMenu) return;
  mobileMenu.classList.remove("is-open");
  mobileMenu.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

let toastTimer: number | undefined;
function toast(message: string) {
  const el = $("[data-toast]");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove("is-visible"), 3200);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* --------------------------------------------------------------------------
   Delegação de eventos
   -------------------------------------------------------------------------- */

document.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;

  const addBtn = target.closest<HTMLElement>("[data-add]");
  if (addBtn) {
    event.preventDefault();
    const id = addBtn.dataset.id;
    if (!id) return;
    const qtyInput = $<HTMLInputElement>("[data-buy-qty]");
    const qty = Number(addBtn.dataset.qty ?? (qtyInput?.value || 1)) || 1;
    addToCart(id, qty);
    return;
  }

  if (target.closest("[data-cart-open]")) {
    event.preventDefault();
    openCart();
    return;
  }
  if (target.closest("[data-cart-close]") || target === overlay) {
    closeCart();
    return;
  }
  if (target.closest("[data-search-open]")) {
    event.preventDefault();
    openSearch();
    return;
  }
  if (target === searchModal) {
    closeSearch();
    return;
  }
  if (target.closest("[data-menu-open]")) {
    openMenu();
    return;
  }
  if (target.closest("[data-menu-close]")) {
    closeMenu();
    return;
  }

  const line = target.closest<HTMLElement>("[data-line]");
  if (line) {
    const id = line.dataset.line!;
    if (target.closest("[data-line-inc]")) {
      const item = cart.find((i) => i.id === id);
      setQty(id, (item?.qty ?? 0) + 1);
    } else if (target.closest("[data-line-dec]")) {
      const item = cart.find((i) => i.id === id);
      setQty(id, (item?.qty ?? 1) - 1);
    } else if (target.closest("[data-line-remove]")) {
      removeFromCart(id);
      toast("Item removido da sacola.");
    }
  }

  const qtyStep = target.closest<HTMLElement>("[data-qty-step]");
  if (qtyStep) {
    const input = $<HTMLInputElement>("[data-buy-qty]");
    if (input) {
      const next = Math.min(99, Math.max(1, (Number(input.value) || 1) + Number(qtyStep.dataset.qtyStep)));
      input.value = String(next);
    }
  }

  const filter = target.closest<HTMLElement>("[data-filter]");
  if (filter) applyFilter(filter.dataset.filter ?? "todos");
});

document.addEventListener("change", (event) => {
  const input = (event.target as HTMLElement).closest<HTMLInputElement>("[data-line-qty]");
  if (!input) return;
  const line = input.closest<HTMLElement>("[data-line]");
  if (!line) return;
  const qty = Number(input.value.replace(/\D/g, "")) || 0;
  setQty(line.dataset.line!, qty);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeSearch();
    closeMenu();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openSearch();
  }
  if (event.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test((event.target as HTMLElement).tagName)) {
    event.preventDefault();
    openSearch();
  }
});

searchInput?.addEventListener("input", () => runSearch(searchInput.value));

/* --------------------------------------------------------------------------
   Filtros do catálogo
   -------------------------------------------------------------------------- */

function applyFilter(value: string) {
  const params = new URLSearchParams(window.location.search);
  if (value === "todos") params.delete("serie");
  else params.set("serie", value);
  const qs = params.toString();
  history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);

  const cards = $$("[data-product-card]");
  cards.forEach((card) => {
    const productSeries = card.dataset.series ?? "";
    const kind = card.dataset.kind ?? "";
    const show =
      value === "todos" ||
      value === productSeries ||
      (value === "lembrancas" && kind !== "book") ||
      (value === "livros" && kind === "book");
    card.closest<HTMLElement>("[data-product-wrap]")?.toggleAttribute("hidden", !show);
  });

  $$("[data-filter]").forEach((btn) => {
    const isActive = btn.dataset.filter === value;
    btn.setAttribute("aria-pressed", String(isActive));
  });

  const visible = $$("[data-product-wrap]").filter((el) => !el.hasAttribute("hidden")).length;
  const count = $("[data-filter-count]");
  if (count) count.textContent = `${visible} ${visible === 1 ? "resultado" : "resultados"}`;

  const empty = $("[data-catalog-empty]");
  empty?.classList.toggle("is-visible", visible === 0);
}

function syncQtyInputs() {
  /* Mantém os campos de quantidade das linhas em sincronia após re-render. */
}

/* --------------------------------------------------------------------------
   Inicialização
   -------------------------------------------------------------------------- */

renderCart();
renderCartPage();
renderCheckout();
renderConfirmation();

const initialFilter = new URLSearchParams(window.location.search).get("serie");
if ($("[data-filter]")) applyFilter(initialFilter && $(`[data-filter="${initialFilter}"]`) ? initialFilter : "todos");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  $$(".reveal").forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------  
   Exportação da conta da leitora
   -------------------------------------------------------------------------- */

export {
  estaLogado,
  usuarioLogado,
  cadastrar,
  login,
  logout,
  adicionarPedido,
  planoDoUsuario,
  preçoComDesconto,
  PLANOS,
};
