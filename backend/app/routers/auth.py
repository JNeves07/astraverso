"""Autenticação de usuários: cadastro, login e perfil."""
from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, HTTPException, status, Depends

from .. import db
from ..config import settings
from ..schemas import CadastroIn, LoginIn, TokenOut, MeOut
from ..security import criar_token, hash_senha, verificar_senha, obter_usuario_atual

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/cadastro", response_model=TokenOut, status_code=201)
def cadastro(body: CadastroIn):
    existente = db.q(
        "SELECT id FROM usuarios WHERE email = %s", (str(body.email),), one=True
    )
    if existente:
        raise HTTPException(status_code=409, detail="E-mail já cadastrado.")

    usuario_id = str(uuid4())
    db.q(
        """
        INSERT INTO usuarios (id, nome, email, senha_hash, plano)
        VALUES (%s, %s, %s, %s, 'gratuito')
        RETURNING id, email, plano
        """,
        (usuario_id, body.nome, str(body.email), hash_senha(body.senha)),
        one=True,
        write=True,
    )
    return TokenOut(
        access_token=criar_token(usuario_id, str(body.email)),
        usuario_id=usuario_id,
        email=str(body.email),
        plano="gratuito",
    )


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn):
    usuario = db.q(
        "SELECT id, email, senha_hash, plano FROM usuarios WHERE email = %s",
        (str(body.email),),
        one=True,
    )
    if not usuario or not verificar_senha(body.senha, usuario["senha_hash"]):
        raise HTTPException(status_code=401, detail="Credenciais inválidas.")
    return TokenOut(
        access_token=criar_token(usuario["id"], usuario["email"]),
        usuario_id=usuario["id"],
        email=usuario["email"],
        plano=usuario["plano"],
    )


@router.get("/me", response_model=MeOut)
def me(usuario: dict = Depends(obter_usuario_atual)):
    usuario_id = usuario["sub"]
    u = db.q(
        "SELECT id, email, nome, plano FROM usuarios WHERE id = %s",
        (usuario_id,),
        one=True,
    )
    if not u:
        raise HTTPException(status_code=404, detail="Usuário não encontrado.")
    return MeOut(id=u["id"], email=u["email"], nome=u["nome"], plano=u["plano"])
