from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional

class VoucherBase(BaseModel):
    data_limit_mb: Optional[int] = None
    time_limit_minutes: Optional[int] = None
    speed_limit_up: Optional[int] = None
    speed_limit_down: Optional[int] = None

class VoucherCreate(VoucherBase):
    count: int = 1 # Number of vouchers to generate
    plan_id: Optional[UUID] = None

class VoucherSchema(VoucherBase):
    id: UUID
    code: str
    is_active: int
    created_at: datetime
    expires_at: Optional[datetime] = None
    device_limit: int = 1
    plan_id: Optional[UUID] = None
    tenant_id: UUID

    class Config:
        from_attributes = True
