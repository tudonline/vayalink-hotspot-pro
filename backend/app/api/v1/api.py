from fastapi import APIRouter
from app.api.v1.endpoints import auth, routers, vouchers

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(routers.router, prefix="/routers", tags=["routers"])
api_router.include_router(vouchers.router, prefix="/vouchers", tags=["vouchers"])
from app.api.v1.endpoints import dashboard, portal, plans, billing, reports, payments
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(portal.router, prefix="/portal", tags=["portal"])
api_router.include_router(plans.router, prefix="/plans", tags=["plans"])
api_router.include_router(billing.router, prefix="/billing", tags=["billing"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(payments.router, prefix="/payments", tags=["payments"])
