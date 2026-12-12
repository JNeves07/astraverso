"""Configuração de produção do Astraverso via variáveis de ambiente."""
from __future__ import annotations

import os
from dataclasses import dataclass


def _booleano(nome: str, padrao: bool = False) -> bool:
    return os.getenv(nome, "1" if padrao else "0").strip().lower() in {"1", "true", "yes", "on"}


def _inteiro(nome: str, padrao: int, minimo: int = 1) -> int:
    try:
        return max(minimo, int(os.environ.get(nome, str(padrao))))
    except (TypeError, ValueError):
        return padrao


@dataclass(frozen=True)
class Settings:
    database_url: str
    stripe_secret_key: str
    stripe_webhook_secret: str
    stripe_price_leitora: str
    jwt_secret: str
    jwt_algoritmo: str = "HS256"
    jwt_expiracao_minutos: int = 60
    cors_origins: tuple[str, ...] = ()
    log_level: str = "info"

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            database_url=os.getenv(
                "DATABASE_URL",
                "postgresql://astraverso:astraverso_dev@localhost:5432/astraverso",
            ),
            stripe_secret_key=os.getenv("STRIPE_SECRET_KEY", ""),
            stripe_webhook_secret=os.getenv("STRIPE_WEBHOOK_SECRET", ""),
            stripe_price_leitora=os.getenv("STRIPE_PRICE_LEITORA", ""),
            jwt_secret=os.getenv("ASTRAVERSO_JWT_SECRET", "dev-only-change-me-in-production"),
            cors_origins=tuple(
                i.strip() for i in os.getenv("ASTRAVERSO_CORS_ORIGINS", "").split(",") if i.strip()
            ),
            log_level=os.getenv("LOG_LEVEL", "info").strip().lower() or "info",
        )


settings = Settings.from_env()
