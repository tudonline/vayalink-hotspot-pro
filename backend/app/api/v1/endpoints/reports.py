from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from typing import Any, List
from datetime import datetime, timedelta

from app.db.session import get_db
from app.api import deps
from app.models.transaction import Transaction
from app.models.radius import RadAcct
from app.models.user import User

router = APIRouter()

@router.get("/revenue", response_model=Any)
async def get_revenue_report(
    days: int = 30,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get revenue data grouped by day.
    """
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Simple aggregation by date (SQLite/Postgres friendly-ish)
    query = (
        select(
            func.date(Transaction.created_at).label("date"),
            func.sum(Transaction.amount).label("total_revenue"),
            func.count(Transaction.id).label("transaction_count")
        )
        .where(
            Transaction.tenant_id == current_user.tenant_id,
            Transaction.status == "completed",
            Transaction.created_at >= start_date
        )
        .group_by(func.date(Transaction.created_at))
        .order_by(desc("date"))
    )
    
    result = await db.execute(query)
    rows = result.all()
    
    return [
        {"date": row.date, "revenue": row.total_revenue, "count": row.transaction_count}
        for row in rows
    ]

@router.get("/usage", response_model=Any)
async def get_usage_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get total data usage (Upload/Download) for the tenant.
    Note: In a multi-tenant setup, RadAcct should ideally have a tenant column,
    but we can join with vouchers to filter by tenant.
    """
    # Assuming RadAcct records are linked by username (Voucher Code)
    from app.models.voucher import Voucher
    
    query = (
        select(
            func.sum(RadAcct.acctinputoctets).label("total_upload"),
            func.sum(RadAcct.acctoutputoctets).label("total_download"),
            func.count(RadAcct.radacctid).label("session_count")
        )
        .join(Voucher, Voucher.code == RadAcct.username)
        .where(Voucher.tenant_id == current_user.tenant_id)
    )
    
    result = await db.execute(query)
    stats = result.one()
    
    return {
        "upload_bytes": stats.total_upload or 0,
        "download_bytes": stats.total_download or 0,
        "total_sessions": stats.session_count or 0
    }

@router.get("/sessions/active", response_model=Any)
async def get_active_sessions(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get currently active RADIUS sessions for the tenant.
    """
    from app.models.voucher import Voucher
    
    query = (
        select(RadAcct)
        .join(Voucher, Voucher.code == RadAcct.username)
        .where(
            Voucher.tenant_id == current_user.tenant_id,
            RadAcct.acctstoptime == None
        )
        .order_by(desc(RadAcct.acctstarttime))
    )
    
    result = await db.execute(query)
    sessions = result.scalars().all()
    return sessions

@router.get("/sessions/history", response_model=Any)
async def get_session_history(
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get past RADIUS sessions for the tenant.
    """
    from app.models.voucher import Voucher
    
    query = (
        select(RadAcct)
        .join(Voucher, Voucher.code == RadAcct.username)
        .where(
            Voucher.tenant_id == current_user.tenant_id,
            RadAcct.acctstoptime != None
        )
        .order_by(desc(RadAcct.acctstoptime))
        .limit(limit)
    )
    
    result = await db.execute(query)
    sessions = result.scalars().all()
    return sessions
