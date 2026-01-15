from fastapi import APIRouter
from app.api.v1.endpoints import auth, routers, vouchers

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(routers.router, prefix="/routers", tags=["routers"])
api_router.include_router(vouchers.router, prefix="/vouchers", tags=["vouchers"])
from app.api.v1.endpoints import dashboard
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
