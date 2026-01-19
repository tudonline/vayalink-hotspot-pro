from sqlalchemy import Column, String, Integer, Float, ForeignKey, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.models.base import Base

class Plan(Base):
    __tablename__ = "plans"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, nullable=False) # e.g. "1 Week", "2 Weeks", "1 Month", "Unlimited"
    description = Column(String, nullable=True)
    price = Column(Float, nullable=False) # in R (ZAR)
    duration_days = Column(Integer, nullable=False) # 7, 14, 30
    device_limit = Column(Integer, default=1) # 1, 2, 4
    is_uncapped = Column(Integer, default=1) # 1=True, 0=False
    
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    tenant = relationship("Tenant", backref="plans")
    
    created_at = Column(DateTime, default=datetime.utcnow)
