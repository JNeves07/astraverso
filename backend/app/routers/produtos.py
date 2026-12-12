"""Catálogo de produtos do Astraverso."""
from __future__ import annotations

from fastapi import APIRouter, Query

from .. import db

router = APIRouter(prefix="/produtos", tags=["produtos"])


@router.get("")
def listar_produtos(
    serie: str | None = Query(None),
    tipo: str | None = Query(None),
    limite: int = Query(20, ge=1, le=100),
):
    sql = "SELECT id, nome, preco_cents, formato, disponibilidade FROM produtos WHERE 1=1"
    params = []
    if serie:
        sql += " AND serie_id = %s"
        params.append(serie)
    if tipo:
        sql += " AND tipo = %s"
        params.append(tipo)
    sql += " LIMIT %s"
    params.append(limite)
    return db.q(sql, params)
