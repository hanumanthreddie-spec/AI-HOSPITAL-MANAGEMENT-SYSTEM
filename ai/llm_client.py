"""
Groq & Gemini Unified AI Client Provider.
Prioritizes Groq API when GROQ_API_KEY is present, with fallback to Gemini or local dev response.
"""

import os
from app.core.config import settings

def get_groq_client():
    api_key = settings.GROQ_API_KEY or os.environ.get("GROQ_API_KEY", "")
    if not api_key or api_key.strip() == "":
        raise ValueError(
            "GROQ_API_KEY is not configured. Please set GROQ_API_KEY in your backend/.env file."
        )
    from groq import Groq
    return Groq(api_key=api_key.strip())

def get_gemini_client():
    api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
    if not api_key or api_key.strip() == "":
        raise ValueError(
            "GEMINI_API_KEY is not configured. Please set GEMINI_API_KEY in your backend/.env file."
        )
    from google import genai
    return genai.Client(api_key=api_key.strip())

def get_active_llm_provider():
    """
    Returns ('groq', client) if GROQ_API_KEY is configured,
    else ('gemini', client) if GEMINI_API_KEY is configured.
    """
    groq_key = settings.GROQ_API_KEY or os.environ.get("GROQ_API_KEY", "")
    if groq_key and groq_key.strip():
        from groq import Groq
        return "groq", Groq(api_key=groq_key.strip())

    gemini_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
    if gemini_key and gemini_key.strip():
        from google import genai
        return "gemini", genai.Client(api_key=gemini_key.strip())

    raise ValueError(
        "No AI API key found! Please add GROQ_API_KEY to your backend/.env file."
    )
