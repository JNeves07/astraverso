-- =====================================================================
-- Astraverso: Schema de produção (documentação — app é estático no GitHub Pages)
-- Em produção real, este schema rodaria em PostgreSQL ao lado do backend.
-- =====================================================================

CREATE TABLE IF NOT EXISTS usuarios (
    id              TEXT PRIMARY KEY,
    nome            TEXT NOT NULL,
    email           TEXT NOT NULL UNIQUE,
    senha_hash      TEXT NOT NULL,
    plano           TEXT NOT NULL DEFAULT 'gratuito',
    cliente_stripe  TEXT,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);

CREATE TABLE IF NOT EXISTS assinaturas (
    id              BIGSERIAL PRIMARY KEY,
    usuario_id      TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    plano           TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'ativo',
    stripe_sub_id   TEXT UNIQUE,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_assinaturas_usuario ON assinaturas(usuario_id);

CREATE TABLE IF NOT EXISTS pedidos (
    codigo          TEXT PRIMARY KEY,
    usuario_id      TEXT REFERENCES usuarios(id) ON DELETE SET NULL,
    total_cents     INTEGER NOT NULL,
    status          TEXT NOT NULL DEFAULT 'recebido',
    itens_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos(usuario_id);
