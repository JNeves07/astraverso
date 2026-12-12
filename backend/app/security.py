"""Autenticação JWT e hash de senha para o Astraverso."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta

import jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
portador = HTTPBearer(auto_error=False, description="Token Bearer")


def hash_senha(senha: str) -> str:
    return pwd_context.hash(senha)


def verificar_senha(senha_plana: str, hash_armazenado: str) -> bool:
    return pwd_context.verify(senha_plana, hash_armazenado)


def criar_token(usuario_id: str, email: str, minutos: int | None = None) -> str:
    expiracao = minutos or settings.jwt_expiracao_minutos
    agora = datetime.now(UTC)
    payload = {
        "sub": usuario_id,
        "email": email,
        "iat": agora,
        "exp": agora + timedelta(minutes=expiracao),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algoritmo)


def validar_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algoritmo])
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido ou expirado.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


def obter_usuario_atual(
    credenciais: HTTPAuthorizationCredentials | None = Depends(portador),
) -> dict:
    if not credenciais:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Informe o token Bearer.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return validar_token(credenciais.credentials)
