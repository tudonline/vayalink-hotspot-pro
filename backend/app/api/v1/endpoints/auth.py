from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Any

from app.db.session import get_db
from app.models.user import User
from app.schemas.user import UserCreate, User as UserSchema
from app.schemas.token import Token
from app.core import security

router = APIRouter()

@router.post("/login", response_model=Token)
async def login_access_token(
    db: AsyncSession = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    # Check user
    result = await db.execute(select(User).where(User.email == form_data.username))
    user = result.scalars().first()
    
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
        
    access_token = security.create_access_token(subject=user.id, tenant_id=user.tenant_id)
    return {
        "access_token": access_token, 
        "token_type": "bearer"
    }

from app.models.tenant import Tenant
import secrets

@router.post("/signup", response_model=UserSchema)
async def create_user(
    *,
    db: AsyncSession = Depends(get_db),
    user_in: UserCreate
) -> Any:
    # 1. Check if user exists
    result = await db.execute(select(User).where(User.email == user_in.email))
    user = result.scalars().first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system.",
        )
    
    # 2. Create a Tenant for this user
    # Generate a unique subdomain or use a placeholder
    tenant_name = f"{user_in.full_name or 'User'}'s Organization"
    # Simple slugify for subdomain
    subdomain = f"{user_in.email.split('@')[0]}-{secrets.token_hex(4)}"
    
    tenant = Tenant(name=tenant_name, subdomain=subdomain)
    db.add(tenant)
    await db.flush() # Get ID
    
    # 3. Create User linked to Tenant
    user = User(
        email=user_in.email,
        hashed_password=security.get_password_hash(user_in.password),
        full_name=user_in.full_name,
        is_superuser=user_in.is_superuser,
        tenant_id=tenant.id # Critical validation fix
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user
