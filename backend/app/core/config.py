from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "MzansiLink Hotspot Pro"
    API_V1_STR: str = "/api/v1"
    
    # Database
    DATABASE_URL: str
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Netcash Config
    NETCASH_PAYNOW_SERVICE_KEY: str
    NETCASH_SOFTWARE_VENDOR_KEY: str
    NETCASH_PAYNOW_URL: str = "https://paynow.netcash.co.za/site/paynow.aspx"
    
    BASE_URL: str = "http://localhost:8000"
    FRONTEND_URL: str = "http://localhost:3000"
    
    class Config:
        env_file = ".env"

settings = Settings()
