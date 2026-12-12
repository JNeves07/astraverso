"""Pedidos da loja Astraverso."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from uuid import uuid4

from .. import db
from ..security import obter_usuario_atual

router = APIRouter(prefix="/pedidos", tags=["pedidos"])


class ItemPedido(BaseModel):
    produto_id: str
    nome: str
    qty: int
    price_cents: int


class PedidoIn(BaseModel):
    itens: list[ItemPedido]
    total_cents: int


class PedidoOut(BaseModel):
    codigo: str
    status: str
    total_cents: int
    criado_em: str


@router.post("", response_model=PedidoOut, status_code=201)
def criar_pedido(body: PedidoIn, usuario: dict = Depends(obter_usuario_atual)):
    usuario_id = usuario["sub"]
    codigo = f"AST-{uuid4().hex[:8].upper()}"
    db.q(
        """
        INSERT INTO pedidos (codigo, usuario_id, total_cents, status, itens_json)
        VALUES (%s, %s, %s, 'recebido', %s::jsonb)
        RETURNING codigo, status, total_cents, criado_em
        """,
        (codigo, usuario_id, body.total_cents, db.jsonb([i.model_dump() for i in body.itens])),
        one=True,
        write=True,
    )
    return PedidoOut(codigo=codigo, status="recebido", total_cents=body.total_cents, criado_em="")
