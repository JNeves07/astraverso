-- =====================================================================
-- Astraverso: Schema de produção (Sprint 2)
-- PostgreSQL 16
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------
-- Usuários
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome            TEXT NOT NULL,
    email           TEXT NOT NULL UNIQUE,
    senha_hash      TEXT NOT NULL,
    plano           TEXT NOT NULL DEFAULT 'gratuito',
    cliente_stripe  TEXT,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);

-- ---------------------------------------------------------------------
-- Assinaturas (Stripe)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS assinaturas (
    id              BIGSERIAL PRIMARY KEY,
    usuario_id      UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    plano           TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'ativo',
    stripe_sub_id   TEXT UNIQUE,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_assinaturas_usuario ON assinaturas(usuario_id);
CREATE INDEX IF NOT EXISTS idx_assinaturas_stripe ON assinaturas(stripe_sub_id);

-- ---------------------------------------------------------------------
-- Pedidos
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedidos (
    codigo          TEXT PRIMARY KEY,
    usuario_id      UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    total_cents     INTEGER NOT NULL,
    status          TEXT NOT NULL DEFAULT 'recebido',
    itens_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_criado_em ON pedidos(criado_em DESC);

-- ---------------------------------------------------------------------
-- Produtos (catálogo da loja)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS produtos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome            TEXT NOT NULL,
    slug            TEXT NOT NULL UNIQUE,
    tipo            TEXT NOT NULL, -- book, merch, bundle
    preco_cents     INTEGER NOT NULL,
    formato         TEXT,
    disponibilidade TEXT NOT NULL DEFAULT 'disponivel',
    serie_id        TEXT,
    capa_url        TEXT,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_produtos_tipo ON produtos(tipo);
CREATE INDEX IF NOT EXISTS idx_produtos_serie ON produtos(serie_id);

-- ---------------------------------------------------------------------
-- Sementes iniciais
-- ---------------------------------------------------------------------
INSERT INTO produtos (nome, slug, tipo, preco_cents, formato, disponibilidade, serie_id, capa_url)
VALUES
    ('Lágrimas de Diamante', 'lagrimas-de-diamante', 'book', 1599, 'Kindle', 'disponivel', 'lagrimas', '/covers/lagrimas-de-diamante-800.webp'),
    ('Tear de Prata', 'tear-de-prata', 'book', 1299, 'Kindle', 'disponivel', 'lagrimas', '/covers/tear-de-prata-800.webp'),
    ('Marcador Lágrima de Diamante', 'marcador-lagrima-de-diamante', 'merch', 2990, 'Pré-venda', 'pre_venda', 'lagrimas', '/lembrancas/marcador-lagrima.svg'),
    ('Pôster Mapa de Erytheia', 'poster-erytheia', 'merch', 4490, 'Pré-venda', 'pre_venda', 'lagrimas', '/lembrancas/poster-erytheia.svg')
ON CONFLICT (slug) DO NOTHING;
