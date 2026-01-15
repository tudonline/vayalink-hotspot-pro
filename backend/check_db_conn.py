import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
from app.core.config import settings
import uuid

async def check_db():
    print(f"Connecting to {settings.DATABASE_URL}")
    try:
        engine = create_async_engine(settings.DATABASE_URL)
        async with engine.connect() as conn:
            print("Successfully connected to database!")
            
            # Check tables
            result = await conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"))
            tables = result.fetchall()
            print("Tables found:", [t[0] for t in tables])
            
            # Try inserting a user manually (raw SQL)
            # We need a tenant first? No, tenant_id is nullable.
            try:
                user_id = uuid.uuid4()
                # Use text() properly
                await conn.execute(
                    text("INSERT INTO users (id, email, hashed_password, full_name, is_active, is_superuser) VALUES (:id, :email, :pwd, :name, :active, :super)"),
                    {"id": user_id, "email": "manualtest@example.com", "pwd": "hashedpassword", "name": "Manual Test", "active": True, "super": False}
                )
                await conn.commit()
                print("Manual user insertion successful!")
            except Exception as insert_err:
                print(f"Insertion failed: {insert_err}")
                
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    asyncio.run(check_db())
