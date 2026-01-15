import pytest
from httpx import AsyncClient
from app.models.router import Router
from app.models.voucher import Voucher
from app.models.radius import Nas, RadCheck, RadReply
from sqlalchemy import select

@pytest.mark.asyncio
async def test_create_router(client: AsyncClient, async_session):
    # 1. Login
    login_res = await client.post(
        "/api/v1/auth/login",
        data={"username": "test@example.com", "password": "password123"}
    )
    # If user doesn't exist (fresh db in memory), create one first
    if login_res.status_code != 200:
        await client.post(
            "/api/v1/auth/signup",
            json={"email": "test@example.com", "password": "password123", "full_name": "Test User"}
        )
        login_res = await client.post(
            "/api/v1/auth/login",
            data={"username": "test@example.com", "password": "password123"}
        )
    
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Create Router
    res = await client.post(
        "/api/v1/routers/",
        json={
            "name": "Main Router",
            "location": "Reception",
            "ip_address": "10.10.10.1",
            "vpn_public_key": "abc123xyz"
        },
        headers=headers
    )
    assert res.status_code == 200
    data = res.json()
    assert data["name"] == "Main Router"
    assert data["ip_address"] == "10.10.10.1"
    
    # 3. Verify NAS created (Query DB directly or check helper)
    # Testing async_session directly
    result = await async_session.execute(select(Nas).where(Nas.nasname == "10.10.10.1"))
    nas = result.scalars().first()
    assert nas is not None
    assert nas.shortname == "Main Router"

@pytest.mark.asyncio
async def test_create_vouchers(client: AsyncClient, async_session):
    # 1. Login
    login_res = await client.post(
        "/api/v1/auth/login",
        data={"username": "test@example.com", "password": "password123"}
    )
    if login_res.status_code != 200:
         # Assume user exists from previous test or create new
        await client.post(
            "/api/v1/auth/signup",
            json={"email": "test@example.com", "password": "password123", "full_name": "Test User"}
        )
        login_res = await client.post(
            "/api/v1/auth/login",
            data={"username": "test@example.com", "password": "password123"}
        )

    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Generate Vouchers
    res = await client.post(
        "/api/v1/vouchers/",
        json={
            "count": 2,
            "data_limit_mb": 1024,
            "time_limit_minutes": 60,
            "speed_limit_down": 512, # 512k
            "speed_limit_up": 256
        },
        headers=headers
    )
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 2
    
    code = data[0]["code"]
    
    # 3. Verify RadCheck (Auth)
    result = await async_session.execute(select(RadCheck).where(RadCheck.username == code))
    check = result.scalars().first()
    assert check is not None
    assert check.value == code # Cleartext password
    
    # 4. Verify RadReply (Limits)
    result = await async_session.execute(select(RadReply).where(RadReply.username == code))
    replies = result.scalars().all()
    
    # Expecting Mikrotik-Rate-Limit and Session-Timeout
    attributes = {r.attribute: r.value for r in replies}
    assert "Mikrotik-Rate-Limit" in attributes
    assert attributes["Mikrotik-Rate-Limit"] == "512k/256k"
    assert "Session-Timeout" in attributes
    assert attributes["Session-Timeout"] == "3600" # 60 * 60
