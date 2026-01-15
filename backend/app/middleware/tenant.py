from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from app.core.context import set_current_tenant_id

class TenantMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Try to get tenant from header
        tenant_id = request.headers.get("X-Tenant-ID")
        
        # Alternatively, could check subdomain
        # host = request.headers.get("host", "")
        # subdomain = host.split(".")[0]
        
        if tenant_id:
            set_current_tenant_id(tenant_id)
        
        response = await call_next(request)
        return response
