from pydantic import BaseModel
from uuid import UUID
from typing import Optional
from datetime import datetime

class PlanBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    duration_days: int
    device_limit: int = 1
    is_uncapped: bool = True

class PlanCreate(PlanBase):
    pass

class PlanUpdate(PlanBase):
    name: Optional[str] = None
    price: Optional[float] = None

class PlanInDBBase(PlanBase):
    id: UUID
    tenant_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class Plan(PlanInDBBase):
    pass
