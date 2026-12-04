"""
Gemini Client Wrapper for Google GenAI SDK.
Gracefully handles missing API keys by raising informative exceptions or returning mock responses in dev.
"""

import os
from google import genai
from app.core.config import settings

def get_gemini_client() -> genai.Client:
    api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
    if not api_key or api_key.strip() == "":
        raise ValueError(
            "GEMINI_API_KEY is not configured. Please set GEMINI_API_KEY in your backend/.env file."
        )
    return genai.Client(api_key=api_key.strip())
