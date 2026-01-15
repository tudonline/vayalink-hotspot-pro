from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional

class TenantBase(BaseModel):
    name: str
    subdomain: str

class TenantCreate(TenantBase):
    pass

class TenantUpdate(TenantBase):
    name: Optional[str] = None
    subdomain: Optional[str] = None

class TenantInDBBase(TenantBase):
    id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class Tenant(TenantInDBBase):
    pass
