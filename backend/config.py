import os
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

class Config:

    SECRET_KEY = os.getenv("SECRET_KEY")

    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "sqlite:///trekking.db"
    )
    
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    if not SECRET_KEY:
        raise RuntimeError("SECRET_KEY is missing from .env")

    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
