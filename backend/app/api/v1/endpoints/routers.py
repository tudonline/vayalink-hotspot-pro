from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Any
import uuid

from app.db.session import get_db
from app.api import deps
from app.models.router import Router
from app.models.radius import Nas
from app.models.user import User
from app.schemas.router import Router as RouterSchema, RouterCreate

router = APIRouter()

@router.get("/", response_model=List[RouterSchema])
async def read_routers(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    # Ensure tenant isolation
    query = select(Router).where(Router.tenant_id == current_user.tenant_id).offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

@router.post("/", response_model=RouterSchema)
async def create_router(
    *,
    db: AsyncSession = Depends(get_db),
    router_in: RouterCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    # 1. Create NAS entry (Radius)
    # The default NAS type is 'other' and we generate a random secret if needed or use a default
    # For now, let's just create the NAS with a dummy secret
    
    nas = Nas(
        nasname=router_in.ip_address, 
        shortname=router_in.name[:32], 
        type="other",
        secret="testing123", # In production, generate this securely
        description=f"Router for Tenant {current_user.tenant_id}"
    )
    db.add(nas)
    await db.flush() # Flush to get the ID
    
    # 2. Create Router entry linked to NAS and Tenant
    db_router = Router(
        name=router_in.name,
        location=router_in.location,
        ip_address=router_in.ip_address,
        vpn_public_key=router_in.vpn_public_key,
        tenant_id=current_user.tenant_id,
        nas_id=nas.id
    )
    db.add(db_router)
    await db.commit()
    await db.refresh(db_router)
    return db_router
