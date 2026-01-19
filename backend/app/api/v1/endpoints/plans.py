from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Any, List

from app.db.session import get_db
from app.api import deps
from app.models.plan import Plan
from app.models.user import User
from app.schemas.plan import Plan as PlanSchema, PlanCreate

router = APIRouter()

@router.get("/", response_model=List[PlanSchema])
async def read_plans(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve plans for the tenant.
    """
    result = await db.execute(select(Plan).where(Plan.tenant_id == current_user.tenant_id))
    return result.scalars().all()

@router.post("/", response_model=PlanSchema)
async def create_plan(
    *,
    db: AsyncSession = Depends(get_db),
    plan_in: PlanCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create a new plan.
    """
    plan = Plan(
        **plan_in.model_dump(),
        tenant_id=current_user.tenant_id
    )
    db.add(plan)
    await db.commit()
    await db.refresh(plan)
    return plan

@router.post("/seed", response_model=List[PlanSchema])
async def seed_plans(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Seeds the standard plans requested by the user.
    """
    plans_to_create = [
        {"name": "1 Week", "price": 60.0, "duration_days": 7, "device_limit": 1, "description": "Uncapped for 1 device"},
        {"name": "2 Weeks", "price": 120.0, "duration_days": 14, "device_limit": 1, "description": "Uncapped for 1 device"},
        {"name": "1 Month", "price": 220.0, "duration_days": 30, "device_limit": 2, "description": "Uncapped for 2 devices"},
        {"name": "Unlimited", "price": 300.0, "duration_days": 30, "device_limit": 4, "description": "Uncapped for 4 devices"}
    ]
    
    created_plans = []
    for p_data in plans_to_create:
        # Check if exists
        result = await db.execute(select(Plan).where(Plan.name == p_data["name"], Plan.tenant_id == current_user.tenant_id))
        if result.scalars().first():
            continue
            
        plan = Plan(
            **p_data,
            tenant_id=current_user.tenant_id
        )
        db.add(plan)
        created_plans.append(plan)
        
    await db.commit()
    return created_plans
