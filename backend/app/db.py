"""Camada de persistência PostgreSQL com pool de conexões."""
from __future__ import annotations

from contextlib import contextmanager
from typing import Any, Iterator

from psycopg.pool import ConnectionPool
from psycopg.rows import dict_row

from .config import settings

_pool: ConnectionPool | None = None


def criar_pool() -> ConnectionPool:
    global _pool
    if _pool is None:
        _pool = ConnectionPool(
            conninfo=settings.database_url,
            min_size=2,
            max_size=10,
            kwargs={"row_factory": dict_row, "autocommit": True},
        )
    return _pool


def obter_pool() -> ConnectionPool:
    if _pool is None:
        return criar_pool()
    return _pool


@contextmanager
def obter_conexao() -> Iterator:
    pool = obter_pool()
    conn = pool.getconn()
    try:
        yield conn
    finally:
        pool.putconn(conn)


def q(sql: str, params: Any = None, one: bool = False, write: bool = False) -> Any:
    """Executa SQL parametrizado."""
    with obter_conexao() as conn:
        cur = conn.execute(sql, params or ())
        if cur.description is None:
            return None
        rows = cur.fetchall()
    return rows[0] if rows and one else (None if one else rows)


def jsonb(valor: Any) -> Any:
    """Valor JSON no formato aceito pelo psycopg."""
    from psycopg.types.json import Jsonb

    return Jsonb(valor)
