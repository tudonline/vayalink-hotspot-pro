from sqlalchemy import Column, String, Float, ForeignKey, DateTime, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.models.base import Base

class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    amount = Column(Float, nullable=False)
    currency = Column(String, default="ZAR")
    status = Column(String, default="pending") # pending, completed, failed
    payment_method = Column(String, nullable=True) # card, voucher, etc.
    reference = Column(String, unique=True, index=True) # Payment provider ref
    
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    plan_id = Column(UUID(as_uuid=True), ForeignKey("plans.id"), nullable=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True) # Optional link to admin or end-user
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    tenant = relationship("Tenant")
    plan = relationship("Plan")
    user = relationship("User")
