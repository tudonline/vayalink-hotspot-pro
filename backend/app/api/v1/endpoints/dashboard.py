from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import Any

from app.db.session import get_db
from app.api import deps
from app.models.router import Router
from app.models.voucher import Voucher
from app.models.radius import RadAcct
from app.models.user import User

router = APIRouter()

@router.get("/stats")
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    # 1. Count Routers
    router_query = select(func.count(Router.id)).where(Router.tenant_id == current_user.tenant_id)
    router_count = await db.scalar(router_query) or 0
    
    # 2. Count Vouchers (Total and Active)
    voucher_total_query = select(func.count(Voucher.id)).where(Voucher.tenant_id == current_user.tenant_id)
    voucher_active_query = select(func.count(Voucher.id)).where(
        and_(Voucher.tenant_id == current_user.tenant_id, Voucher.is_active == 1)
    )
    
    voucher_total = await db.scalar(voucher_total_query) or 0
    voucher_active = await db.scalar(voucher_active_query) or 0
    
    # 3. Active Sessions (RadAcct where stop time is null)
    # Note: RadAcct doesn't strictly have tenant_id directly unless we join via username -> voucher -> tenant
    # For now, let's just count global sessions if isolation is hard, 
    # OR join via username (voucher code)
    
    # Simple approach: Join RadAcct.username == Voucher.code
    active_sessions_query = select(func.count(RadAcct.radacctid)).join(
        Voucher, Voucher.code == RadAcct.username
    ).where(
        and_(
            Voucher.tenant_id == current_user.tenant_id,
            RadAcct.acctstoptime == None
        )
    )
    active_sessions = await db.scalar(active_sessions_query) or 0

    return {
        "total_routers": router_count,
        "total_vouchers": voucher_total,
        "active_vouchers": voucher_active,
        "active_sessions": active_sessions,
        "revenue_mtd": 0 # Placeholder for billing system
    }
