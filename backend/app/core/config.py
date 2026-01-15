from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "MzansiLink Hotspot Pro"
    API_V1_STR: str = "/api/v1"
    
    # Database
    # Default to a local postgres instance for dev
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/mzansilink"
    
    # Security
    SECRET_KEY: str = "your-super-secret-key-change-this-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    class Config:
        env_file = ".env"

settings = Settings()
