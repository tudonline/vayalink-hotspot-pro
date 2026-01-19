from app.models.base import Base
# Import all models here for Alembic
from app.models.tenant import Tenant
from app.models.user import User
from app.models.radius import RadCheck, RadReply, RadAcct, Nas
from app.models.router import Router
from app.models.voucher import Voucher
from app.models.plan import Plan
from app.models.transaction import Transaction
