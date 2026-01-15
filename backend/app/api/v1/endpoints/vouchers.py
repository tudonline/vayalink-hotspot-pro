from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Any
import uuid
import secrets
import string

from app.db.session import get_db
from app.api import deps
from app.models.voucher import Voucher
from app.models.radius import RadCheck, RadReply
from app.models.user import User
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
    
    for _ in range(voucher_in.count):
        # 1. Generate unique code
        code = generate_code()
        
        # 2. Create Voucher record
        db_voucher = Voucher(
            code=code,
            data_limit_mb=voucher_in.data_limit_mb,
            time_limit_minutes=voucher_in.time_limit_minutes,
            speed_limit_up=voucher_in.speed_limit_up,
            speed_limit_down=voucher_in.speed_limit_down,
            tenant_id=current_user.tenant_id
        )
        db.add(db_voucher)
        
        # 3. Create RadCheck entries (Cleartext-Password)
        # Check Attribute
        rc = RadCheck(username=code, attribute="Cleartext-Password", op=":=", value=code)
        db.add(rc)
        
        # 4. Create RadReply entries (Limits)
        if voucher_in.speed_limit_down:
             # Mikrotik-Rate-Limit = rx-rate[/tx-rate] 
             # e.g 1M/1M
             limit_str = f"{voucher_in.speed_limit_down}k/{voucher_in.speed_limit_up}k"
             rr = RadReply(username=code, attribute="Mikrotik-Rate-Limit", op="=", value=limit_str)
             db.add(rr)
        
        if voucher_in.time_limit_minutes:
            # Session-Timeout
            rr_time = RadReply(username=code, attribute="Session-Timeout", op="=", value=str(voucher_in.time_limit_minutes * 60))
            db.add(rr_time)

        created_vouchers.append(db_voucher)
    
    await db.commit()
    return created_vouchers
