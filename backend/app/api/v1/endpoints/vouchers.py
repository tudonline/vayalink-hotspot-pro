from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta
from typing import List, Any, Optional
import uuid
import secrets
import string

from app.db.session import get_db
from app.api import deps
from app.models.voucher import Voucher
from app.models.radius import RadCheck, RadReply
from app.models.user import User
from app.models.plan import Plan
from app.schemas.voucher import VoucherSchema, VoucherCreate

router = APIRouter()

def generate_code(length=6):
    chars = string.ascii_uppercase + string.digits
    return ''.join(secrets.choice(chars) for _ in range(length))

@router.get("/", response_model=List[VoucherSchema])
async def read_vouchers(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    query = select(Voucher).where(Voucher.tenant_id == current_user.tenant_id).offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

@router.post("/", response_model=List[VoucherSchema])
async def create_vouchers(
    *,
    db: AsyncSession = Depends(get_db),
    voucher_in: VoucherCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    created_vouchers = []
    
    plan = None
    if voucher_in.plan_id:
        result = await db.execute(select(Plan).where(Plan.id == voucher_in.plan_id, Plan.tenant_id == current_user.tenant_id))
        plan = result.scalars().first()
        if not plan:
            raise HTTPException(status_code=404, detail="Plan not found")

    for _ in range(voucher_in.count):
        # 1. Generate unique code
        code = generate_code()
        
        # 2. Determine limits
        data_limit = voucher_in.data_limit_mb
        time_limit = voucher_in.time_limit_minutes
        device_limit = 1
        expires_at = None
        
        if plan:
            data_limit = None # Uncapped by default for plans
            time_limit = plan.duration_days * 24 * 60
            device_limit = plan.device_limit
            expires_at = datetime.utcnow() + timedelta(days=plan.duration_days)

        # 3. Create Voucher record
        db_voucher = Voucher(
            code=code,
            data_limit_mb=data_limit,
            time_limit_minutes=time_limit,
            speed_limit_up=voucher_in.speed_limit_up,
            speed_limit_down=voucher_in.speed_limit_down,
            tenant_id=current_user.tenant_id,
            plan_id=plan.id if plan else None,
            device_limit=device_limit,
            expires_at=expires_at,
            is_active=1
        )
        db.add(db_voucher)
        
        # 4. RADIUS entries (RadCheck)
        # Cleartext-Password
        rc = RadCheck(username=code, attribute="Cleartext-Password", op=":=", value=code)
        db.add(rc)
        
        # Simultaneous-Use (Device Limit)
        rc_sim = RadCheck(username=code, attribute="Simultaneous-Use", op=":=", value=str(device_limit))
        db.add(rc_sim)
        
        # Expiration
        if expires_at:
            exp_str = expires_at.strftime("%d %b %Y %H:%M:%S")
            rc_exp = RadCheck(username=code, attribute="Expiration", op=":=", value=exp_str)
            db.add(rc_exp)
        
        # 5. RADIUS entries (RadReply)
        if voucher_in.speed_limit_down:
             limit_str = f"{voucher_in.speed_limit_down}k/{voucher_in.speed_limit_up}k"
             rr = RadReply(username=code, attribute="Mikrotik-Rate-Limit", op="=", value=limit_str)
             db.add(rr)
        
        if time_limit:
            rr_time = RadReply(username=code, attribute="Session-Timeout", op="=", value=str(time_limit * 60))
            db.add(rr_time)

        created_vouchers.append(db_voucher)
    
    await db.commit()
    return created_vouchers
