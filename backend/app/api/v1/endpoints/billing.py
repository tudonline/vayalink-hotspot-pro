from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Any
import datetime

from app.db.session import get_db
from app.api import deps
from app.models.voucher import Voucher
from app.models.plan import Plan
from app.models.transaction import Transaction
from app.models.radius import RadCheck, RadReply
from app.models.user import User
from app.api.v1.endpoints.vouchers import generate_code

router = APIRouter()

@router.post("/purchase")
async def purchase_plan_voucher(
    plan_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Simulates purchasing a voucher for a specific plan.
    """
    result = await db.execute(select(Plan).where(Plan.id == plan_id, Plan.tenant_id == current_user.tenant_id))
    plan = result.scalars().first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
        
    # 1. Create Transaction
    transaction = Transaction(
        amount=plan.price,
        status="completed", # Simulation
        payment_method="simulation",
        reference=f"SIM-{datetime.datetime.now().timestamp()}",
        tenant_id=current_user.tenant_id,
        plan_id=plan.id,
        user_id=current_user.id
    )
    db.add(transaction)
    
    # 2. Create Voucher
    code = generate_code()
    expires_at = datetime.datetime.utcnow() + datetime.timedelta(days=plan.duration_days)
    
    db_voucher = Voucher(
        code=code,
        tenant_id=current_user.tenant_id,
        plan_id=plan.id,
        device_limit=plan.device_limit,
        is_active=1,
        expires_at=expires_at,
        data_limit_mb=None, # Uncapped
        time_limit_minutes=plan.duration_days * 24 * 60
    )
    db.add(db_voucher)
    
    # 3. RADIUS entries
    # Password
    rc_pass = RadCheck(username=code, attribute="Cleartext-Password", op=":=", value=code)
    db.add(rc_pass)
    
    # Device Limit
    rc_sim = RadCheck(username=code, attribute="Simultaneous-Use", op=":=", value=str(plan.device_limit))
    db.add(rc_sim)
    
    # Expiration (Format: 2 Feb 2026 10:00:00)
    exp_str = expires_at.strftime("%d %b %Y %H:%M:%S")
    rc_exp = RadCheck(username=code, attribute="Expiration", op=":=", value=exp_str)
    db.add(rc_exp)
    
    await db.commit()
    await db.refresh(db_voucher)
    
    return {
        "voucher": db_voucher,
        "transaction": transaction
    }

@router.post("/vouchers/{voucher_id}/add-device")
async def add_device_to_voucher(
    voucher_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Adds an extra device to an existing voucher for R20.
    """
    result = await db.execute(select(Voucher).where(Voucher.id == voucher_id, Voucher.tenant_id == current_user.tenant_id))
    voucher = result.scalars().first()
    if not voucher:
        raise HTTPException(status_code=404, detail="Voucher not found")
        
    # 1. Create Transaction for the add-on
    transaction = Transaction(
        amount=20.0,
        status="completed",
        payment_method="simulation",
        reference=f"ADDON-{datetime.datetime.now().timestamp()}",
        tenant_id=current_user.tenant_id,
        user_id=current_user.id
    )
    db.add(transaction)
    
    # 2. Increment device limit
    voucher.device_limit += 1
    
    # 3. Update RADIUS Simultaneous-Use
    result_rc = await db.execute(select(RadCheck).where(RadCheck.username == voucher.code, RadCheck.attribute == "Simultaneous-Use"))
    rc_sim = result_rc.scalars().first()
    if rc_sim:
        rc_sim.value = str(voucher.device_limit)
    else:
        rc_sim = RadCheck(username=voucher.code, attribute="Simultaneous-Use", op=":=", value=str(voucher.device_limit))
        db.add(rc_sim)
        
    await db.commit()
    return {"message": "Device added successfully", "new_limit": voucher.device_limit}
