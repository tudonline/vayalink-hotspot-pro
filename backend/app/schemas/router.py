from pydantic import BaseModel, IPvAnyAddress
from uuid import UUID
from typing import Optional

class RouterBase(BaseModel):
    name: str
    location: Optional[str] = None
    ip_address: str # Keeping as string to avoid Pydantic val issues for now, or use IPvAnyAddress
    vpn_public_key: Optional[str] = None

class RouterCreate(RouterBase):
    pass

class RouterUpdate(RouterBase):
    pass

class RouterInDBBase(RouterBase):
    id: UUID
    tenant_id: UUID
    nas_id: Optional[int] = None

    class Config:
        from_attributes = True

class Router(RouterInDBBase):
    pass
