from core.ai_guard import allow_ai_call
from google import genai
from core.api_key import get_api_key
from core.memorystore import get_cached, set_cache

client = genai.Client(api_key=get_api_key())
MODEL_NAME = "models/gemini-flash-latest"

def classify_profile(software_name):
    """
    Returns one of:
    - runtime
    - cli
    - gui
    - service
    """

    key = f"profile::{software_name.lower()}"
    cached = get_cached(key)
    if cached:
        return cached

    if not allow_ai_call():
        return "gui"  # safest default

    prompt = f"""
Classify this software into one category:

runtime - language runtimes, SDKs, environments
cli - command line tools
gui - desktop applications
service - background services or databases

Software: {software_name}

Return ONLY ONE word:
runtime, cli, gui, or service
"""

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        text = getattr(response, "text", "").strip().lower()

        if text not in ("runtime", "cli", "gui", "service"):
            return "gui"

        set_cache(key, text)
        return text

    except Exception:
        return "gui"
