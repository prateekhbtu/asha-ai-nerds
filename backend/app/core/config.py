from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # Database
    DATABASE_URL: str = "postgresql+asyncpg://localhost/asha_ai"
    DATABASE_URL_SYNC: str = "postgresql://localhost/asha_ai"
    
    # JWT Settings
    JWT_SECRET: str = "your-super-secret-key"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Gemini API (Google Generative Language API)
    # A single Gemini API key now powers the whole app: text chat, speech-to-text
    # (audio understanding) and text-to-speech. Get one at https://aistudio.google.com/apikey
    GEMINI_API_KEY: str = ""
    GEMINI_API_BASE: str = "https://generativelanguage.googleapis.com/v1beta"
    GEMINI_TEXT_MODEL: str = "gemini-2.5-flash"   # chat + data extraction
    GEMINI_STT_MODEL: str = "gemini-2.5-flash"    # audio -> text (transcription)
    GEMINI_TTS_MODEL: str = "gemini-2.5-flash-preview-tts"  # text -> speech
    GEMINI_TTS_VOICE: str = "Kore"                # warm female voice for "Asha Didi"

    # Optional: legacy hosted Gemini text proxy. Used only as a fallback for text
    # generation when GEMINI_API_KEY is not configured. STT/TTS always require the key.
    GEMINI_API_URL: str = ""

    # App Settings
    DEBUG: bool = True
    SQL_ECHO: bool = False  # Set to True to see SQL queries
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"
    
    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance for dependency injection"""
    return Settings()
