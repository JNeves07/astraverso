"""Aplicação FastAPI do Astraverso."""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import db
from .config import settings
from .routers import auth, paywall, pedidos, produtos


app = FastAPI(
    title="Astraverso API",
    version="2.0.0",
    description="Loja oficial do Astraverso — livros e lembranças de Alycia Carvalho.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins) or ["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth.router, prefix="/api/auth")
app.include_router(paywall.router, prefix="/api/paywall")
app.include_router(pedidos.router, prefix="/api/pedidos")
app.include_router(produtos.router, prefix="/api/produtos")


@app.get("/healthz", include_in_schema=False)
def healthz():
    return {"ok": True, "versao": "2.0.0"}
