/* ==========================================================================
   Astraverso — AuthStore da leitora (demo estático, localStorage)
   Em produção, substituir por backend com JWT + Stripe webhook real.
   ========================================================================== */

export type PlanoId = "gratuito" | "leitora";

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  plano: PlanoId;
  criadoEm: string;
}

export interface Pedido {
  codigo: string;
  data: string;
  totalCents: number;
  status: "recebido" | "confirmado" | "enviado" | "cancelado";
  itens: { nome: string; qty: number; priceCents: number }[];
}

export const PLANOS: Record<PlanoId, { nome: string; precoMensalCents: number; descontoLembrancas: number }> = {
  gratuito: { nome: "Leitora", precoMensalCents: 0, descontoLembrancas: 0 },
  leitora: { nome: "Leitora do Astraverso", precoMensalCents: 1990, descontoLembrancas: 15 },
};

const USER_KEY = "astraverso:user:v1";
const ORDER_KEY = "astraverso:orders:v1";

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

let _usuario: Usuario | null = readJSON<Usuario | null>(USER_KEY, null);
let _pedidos: Pedido[] = readJSON<Pedido[]>(ORDER_KEY, []);

export function estaLogado(): boolean {
  return _usuario !== null;
}

export function usuarioLogado(): Usuario | null {
  return _usuario;
}

export function cadastrar({ nome, email }: { nome: string; email: string }): Usuario {
  if (_usuario) throw new Error("Já há uma sessão aberta.");
  const novo: Usuario = {
    id: Date.now().toString(),
    nome,
    email,
    plano: "gratuito",
    criadoEm: new Date().toISOString(),
  };
  _usuario = novo;
  writeJSON(USER_KEY, novo);
  return novo;
}

export function login({ nome, email }: { nome: string; email: string }): Usuario {
  if (_usuario) throw new Error("Já há uma sessão aberta.");
  const novo: Usuario = {
    id: Date.now().toString(),
    nome,
    email,
    plano: "gratuito",
    criadoEm: new Date().toISOString(),
  };
  _usuario = novo;
  writeJSON(USER_KEY, novo);
  return novo;
}

export function logout(): void {
  _usuario = null;
  writeJSON(USER_KEY, null);
}

export function adicionarPedido(pedido: Omit<Pedido, "codigo" | "data">): Pedido {
  const novo: Pedido = {
    ...pedido,
    codigo: `AST-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    data: new Date().toISOString(),
  };
  _pedidos.push(novo);
  writeJSON(ORDER_KEY, _pedidos);
  return novo;
}

export function listarPedidos(): Pedido[] {
  return [..._pedidos].sort((a, b) => b.data.localeCompare(a.data));
}

export function planoDoUsuario() {
  return _usuario ? PLANOS[_usuario.plano] : PLANOS.gratuito;
}

export function precoComDesconto(cents: number, kind: "book" | "merch" | "bundle"): number {
  if (!_usuario || _usuario.plano !== "leitora" || (kind !== "merch" && kind !== "bundle")) return cents;
  const desconto = PLANOS.leitora.descontoLembrancas;
  return Math.round(cents * ((100 - desconto) / 100));
}

/* Checkout via Stripe Payment Link (sem backend — link fixo do Stripe Dashboard) */
export async function criarCheckout(plano: PlanoId): Promise<string> {
  const links: Record<PlanoId, string> = {
    gratuito: "https://buy.stripe.com/test_free",
    leitora: "https://buy.stripe.com/test_4gw3x8fLZ4gE2a85k8",
  };
  return links[plano];
}
