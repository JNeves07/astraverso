"""Modelos Pydantic de requisição e resposta da API do Astraverso."""
from __future__ import annotations

from pydantic import BaseModel, EmailStr


class CadastroIn(BaseModel):
    email: EmailStr
    senha: str
    nome: str


class LoginIn(BaseModel):
    email: EmailStr
    senha: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario_id: str
    email: str
    plano: str


class MeOut(BaseModel):
    id: str
    email: str
    nome: str
    plano: str


class CheckoutIn(BaseModel):
    plano: str


class CheckoutOut(BaseModel):
    url: str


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
