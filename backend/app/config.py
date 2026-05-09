"""
app/config.py
─────────────
Pydantic BaseSettings দিয়ে .env ফাইল থেকে
সব configuration পড়া হয়।

Usage:
    from app.config import settings
    print(settings.DATABASE_URL)
"""

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """
    Application settings — .env ফাইল থেকে automatically load হবে।
    প্রতিটা field এর type validation Pydantic নিজেই করে।
    """

    # ── Database ─────────────────────────────────────────────────
    DATABASE_URL: str

    # ── JWT / Security ────────────────────────────────────────────
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # ── App ───────────────────────────────────────────────────────
    APP_ENV: str = "development"
    FRONTEND_URL: str = "http://localhost:5173"

    # ── Project Info (optional, for OpenAPI docs) ─────────────────
    PROJECT_NAME: str = "SkyTrail API"
    PROJECT_VERSION: str = "1.0.0"

    @property
    def is_production(self) -> bool:
        """Production environment কিনা check করে।"""
        return self.APP_ENV.lower() == "production"

    class Config:
        # .env ফাইলের path
        env_file = ".env"
        # Case-insensitive env var matching
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """
    Settings instance return করে।
    lru_cache দিয়ে singleton pattern — বারবার .env পড়বে না।
    """
    return Settings()


# Global settings object — সব জায়গায় এটা import করো
settings = get_settings()
