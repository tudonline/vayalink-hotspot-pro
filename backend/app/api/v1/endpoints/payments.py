from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Any
import datetime
import urllib.parse

from app.db.session import get_db
from app.api import deps
from app.models.plan import Plan
from app.models.transaction import Transaction
from app.models.voucher import Voucher
from app.models.user import User
from app.services.payment import NetcashService
from app.core.config import settings
from app.api.v1.endpoints.vouchers import generate_code, RadCheck, RadReply

router = APIRouter()

@router.post("/initiate")
async def initiate_netcash_payment(
    plan_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Initiates a Netcash Pay Now payment.
    Generates a pre-signed form or redirect URL.
    """
    result = await db.execute(select(Plan).where(Plan.id == plan_id, Plan.tenant_id == current_user.tenant_id))
    plan = result.scalars().first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    # 1. Create Transaction in 'pending' state
    transaction = Transaction(
        amount=plan.price,
        status="pending",
        payment_method="netcash",
        reference=f"NC-{datetime.datetime.now().timestamp()}",
        tenant_id=current_user.tenant_id,
        plan_id=plan.id,
        user_id=current_user.id
    )
    db.add(transaction)
    await db.commit()
    await db.refresh(transaction)

    # 2. Generate Netcash Parameters
    params = NetcashService.generate_paynow_params(
        amount=plan.price,
        reference=transaction.reference,
        item_name=plan.name,
        extra_data=str(transaction.id) # Use this to link back in webhook
    )
    
    # 3. Construct URL (for simple redirect if not using form POST on frontend)
    query_string = urllib.parse.urlencode(params)
    paynow_url = f"{settings.NETCASH_PAYNOW_URL}?{query_string}"
    
    return {
        "url": paynow_url,
        "transaction_id": transaction.id,
        "params": params
    }

@router.post("/postback/notify")
async def netcash_notify(
    request: Request,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Netcash Notify URL (Webhook).
    Processes the payment status and provisions the voucher.
    """
    form_data = await request.form()
    data = dict(form_data)
    
    # M5 contains our reference
    reference = data.get("m5")
    # M6 contains our internal transaction_id
    transaction_id = data.get("m6")
    # TransactionAccepted: True/False
    accepted = data.get("TransactionAccepted") == "True"

    if not transaction_id:
        return {"status": "error", "message": "Missing transaction id"}

    result = await db.execute(select(Transaction).where(Transaction.id == transaction_id))
    transaction = result.scalars().first()
    
    if not transaction:
        return {"status": "error", "message": "Transaction not found"}

    if accepted and transaction.status == "pending":
        # 1. Update Transaction
        transaction.status = "completed"
        
        # 2. Provision Voucher
        # Load the plan
        result_plan = await db.execute(select(Plan).where(Plan.id == transaction.plan_id))
        plan = result_plan.scalars().first()
        
        if plan:
            code = generate_code()
            expires_at = datetime.datetime.utcnow() + datetime.timedelta(days=plan.duration_days)
            
            db_voucher = Voucher(
                code=code,
                tenant_id=transaction.tenant_id,
                plan_id=plan.id,
                device_limit=plan.device_limit,
                is_active=1,
                expires_at=expires_at,
                time_limit_minutes=plan.duration_days * 24 * 60
            )
            db.add(db_voucher)
            
            # RADIUS
            rc_pass = RadCheck(username=code, attribute="Cleartext-Password", op=":=", value=code)
            db.add(rc_pass)
            rc_sim = RadCheck(username=code, attribute="Simultaneous-Use", op=":=", value=str(plan.device_limit))
            db.add(rc_sim)
            exp_str = expires_at.strftime("%d %b %Y %H:%M:%S")
            rc_exp = RadCheck(username=code, attribute="Expiration", op=":=", value=exp_str)
            db.add(rc_exp)
            
        await db.commit()
    elif not accepted:
        transaction.status = "failed"
        await db.commit()

    return "OK"

@router.get("/postback/accept")
async def netcash_accept(reference: str):
    """Called after successful payment, redirects user back to Success page on frontend."""
    return RedirectResponse(url=f"{settings.FRONTEND_URL}/portal/success?reference={reference}")

@router.get("/postback/decline")
async def netcash_decline(reference: str):
    """Called after failed payment, redirects user back to Purchase page."""
    return RedirectResponse(url=f"{settings.FRONTEND_URL}/portal/purchase?error=declined&ref={reference}")
