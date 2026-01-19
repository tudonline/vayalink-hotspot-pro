from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings

def setup_cors(app):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:3000", 
            "http://localhost:8000", 
            "http://127.0.0.1:3000", 
            "http://127.0.0.1:8000",
            "http://192.168.100.5:3000",
            "http://192.168.100.5:8000"
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
