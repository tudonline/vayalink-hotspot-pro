from sqlalchemy import Column, String, ForeignKey, Integer
from sqlalchemy.dialects.postgresql import UUID, INET
from sqlalchemy.orm import relationship
import uuid
from app.models.base import Base

class Router(Base):
    __tablename__ = "routers"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, index=True)
    location = Column(String, nullable=True)
    
    # Network Details
    ip_address = Column(INET, nullable=False) # VPN IP usually
    vpn_public_key = Column(String, nullable=True)
    
    # RADIUS Link (The router acts as a NAS)
    nas_id = Column(Integer, ForeignKey("nas.id"), nullable=True)
    
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    
    tenant = relationship("Tenant", backref="routers")
    nas = relationship("Nas", backref="router_meta")
