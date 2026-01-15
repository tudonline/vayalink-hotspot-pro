from fastapi import FastAPI
from app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

@app.get("/")
def read_root():
    return {"message": "Welcome to MzansiLink Hotspot Pro API"}

from app.middleware.tenant import TenantMiddleware
app.add_middleware(TenantMiddleware)

from app.api.v1.api import api_router
app.include_router(api_router, prefix=settings.API_V1_STR)

