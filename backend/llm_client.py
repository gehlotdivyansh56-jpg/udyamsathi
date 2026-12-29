import json
import os
import re
from typing import Any, Optional, Tuple
from dotenv import load_dotenv

load_dotenv()

try:
    from google import genai
    from google.genai import types
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False


def get_gemini_config() -> Tuple[Optional[str], str]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    if not api_key or api_key == "your_gemini_api_key_here":
        return None, model
    return api_key, model


def is_live_gemini_enabled() -> bool:
    api_key, _ = get_gemini_config()
    return bool(api_key and GENAI_AVAILABLE)


def generate_json(prompt: str, system_instruction: str) -> Optional[dict]:
    """Call Gemini API and parse JSON response cleanly. Returns None if unavailable or failed."""
    api_key, model = get_gemini_config()
    if not api_key or not GENAI_AVAILABLE:
        return None

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                temperature=0.3,
            ),
        )
        text = (response.text or "").strip()
        if not text:
            return None
        # Strip markdown fences if any
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.IGNORECASE | re.DOTALL).strip()
        return json.loads(text)
    except Exception:
        return None
