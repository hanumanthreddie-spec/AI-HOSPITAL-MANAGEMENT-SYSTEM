from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "AI Hospital Management System"
    DATABASE_URL: str = "mysql+pymysql://root:groot@localhost:3306/aihms"
    SECRET_KEY: str = "supersecretkey" # in a real app, load from env
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "qwen/qwen3.8-27b"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"

    class Config:
        env_file = ".env"

settings = Settings()
