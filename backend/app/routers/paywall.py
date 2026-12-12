"""Pagamentos com Stripe: checkout e webhook de assinatura."""
import stripe
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from .. import db
from ..config import settings
from ..security import obter_usuario_atual

router = APIRouter(prefix="/paywall", tags=["paywall"])

if settings.stripe_secret_key:
    stripe.api_key = settings.stripe_secret_key


class CheckoutIn(BaseModel):
    plano: str


class CheckoutOut(BaseModel):
    url: str


@router.post("/checkout", response_model=CheckoutOut)
def checkout(body: CheckoutIn, usuario: dict = Depends(obter_usuario_atual)):
    if not settings.stripe_secret_key:
        raise HTTPException(status_code=501, detail="Stripe não configurado.")

    usuario_id = usuario["sub"]
    if body.plano != "leitora":
        raise HTTPException(status_code=400, detail="Plano inválido.")

    sessao = stripe.checkout.Session.create(
        mode="subscription",
        payment_method_types=["card"],
        line_items=[{
            "price_data": {
                "currency": "brl",
                "product_data": {"name": "Astraverso - Leitora do Astraverso"},
                "unit_amount": 1990,
                "recurring": {"interval": "month"},
            },
            "quantity": 1,
        }],
        metadata={"usuario_id": usuario_id, "plano": "leitora"},
        success_url="https://app.astraverso.com.br/conta/sucesso",
        cancel_url="https://app.astraverso.com.br/conta/cancelado",
    )
    return CheckoutOut(url=sessao.url)


@router.post("/webhook")
async def webhook(request: Request):
    if not settings.stripe_webhook_secret:
        raise HTTPException(status_code=501, detail="Webhook não configurado.")

    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")
    try:
        evento = stripe.Webhook.construct_event(payload, sig, settings.stripe_webhook_secret)
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Assinatura inválida.")

    if evento["type"] == "checkout.session.completed":
        sessao = evento["data"]["object"]
        usuario_id = sessao["metadata"]["usuario_id"]
        plano = sessao["metadata"]["plano"]
        stripe_sub_id = sessao.get("subscription")

        db.q(
            """
            INSERT INTO assinaturas (usuario_id, plano, status, stripe_sub_id)
            VALUES (%s, %s, 'ativo', %s)
            ON CONFLICT (usuario_id) DO UPDATE
            SET plano = EXCLUDED.plano, status = 'ativo', stripe_sub_id = EXCLUDED.stripe_sub_id
            """,
            (usuario_id, plano, stripe_sub_id),
            write=True,
        )
        db.q(
            "UPDATE usuarios SET plano = %s WHERE id = %s",
            (plano, usuario_id),
            write=True,
        )

    return {"status": "ok"}
