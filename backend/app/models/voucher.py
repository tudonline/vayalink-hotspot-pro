from sqlalchemy import Column, String, ForeignKey, DateTime, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.models.base import Base

class Voucher(Base):
    __tablename__ = "vouchers"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    code = Column(String, unique=True, index=True, nullable=False) # The username in RADIUS
    
    # Plan Details
    data_limit_mb = Column(Integer, nullable=True)
    time_limit_minutes = Column(Integer, nullable=True)
    speed_limit_up = Column(Integer, nullable=True) # kbps
    speed_limit_down = Column(Integer, nullable=True) # kbps
    
    # Status
    is_active = Column(Integer, default=1) # 1=Active, 0=Used/Disabled
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)
    
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    plan_id = Column(UUID(as_uuid=True), ForeignKey("plans.id"), nullable=True)
    
    device_limit = Column(Integer, default=1)
    
    tenant = relationship("Tenant", backref="vouchers")
    plan = relationship("Plan")
