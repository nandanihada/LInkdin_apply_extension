from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True)
    
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "linkedin_referral_mvp"
    SECRET_KEY: str = "your-secret-key-change-in-production"
    CORS_ORIGINS: str = "http://localhost:3000"
    GEMINI_API_KEY: str = ""  # Optional, for AI features
    
    def get_cors_origins(self) -> List[str]:
        """Parse CORS_ORIGINS string into list"""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(',')]

settings = Settings()
