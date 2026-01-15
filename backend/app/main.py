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
from app.core.middleware import setup_cors
# Import models to ensure they are registered with SQLAlchemy
from app.models import tenant, user

app.add_middleware(TenantMiddleware)
setup_cors(app)

from app.api.v1.api import api_router
app.include_router(api_router, prefix=settings.API_V1_STR)

