from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Any

from app.db.session import get_db
from app.models.voucher import Voucher

router = APIRouter()

@router.post("/validate")
async def validate_voucher(
    code: str,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Validates a voucher code for the captive portal.
    This doesn't require authentication because it's used by end-users.
    """
    result = await db.execute(select(Voucher).where(Voucher.code == code))
    voucher = result.scalars().first()
    
    if not voucher:
        raise HTTPException(status_code=404, detail="Invalid voucher code")
    
    if voucher.is_active == 0:
        raise HTTPException(status_code=400, detail="Voucher has already been used or is expired")
    
    # In a real scenario, we would also verify if the voucher has remaining data/time
    # For now, we return the limits
    return {
        "valid": True,
        "id": str(voucher.id),
        "code": voucher.code,
        "data_limit_mb": voucher.data_limit_mb,
        "time_limit_minutes": voucher.time_limit_minutes,
        "device_limit": voucher.device_limit,
        "message": "Voucher is valid. You can now connect."
    }
