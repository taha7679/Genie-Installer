from google import genai
import json
import re
from core.api_key import get_api_key
from core.ai_guard import allow_ai_call
from core.memorystore import get_cached, set_cache
from utils.system_info import get_os_info as os_info
# -------------------------------
# Gemini Client Setup
# -------------------------------
try:
    client = genai.Client(api_key=get_api_key())
    MODEL_NAME = "gemini-flash-latest"
except Exception as e:
    print(f"❌ API key configuration error: {e}")
    client = None
    MODEL_NAME = None


# -------------------------------
# Main Agent Function
# -------------------------------
def get_installation_command(software_name, os_info):
    """
    Returns installation command JSON.
    Uses cache → Gemini only if needed.
    """

    # -------------------------------
    # Normalize inputs (CRITICAL)
    # -------------------------------
    software = software_name.strip().lower()
    os_name = os_info.get("os", "").strip().lower()

    cache_key = f"install_cmd::{software}::{os_name}"

    # -------------------------------
    # CACHE CHECK (NO AI)
    # -------------------------------
    cached = get_cached(cache_key)
    if cached:
        print("🧠 Using cached Gemini response")
        return cached

    if not MODEL_NAME or not client:
        return {"error": "AI model not configured"}

    # -------------------------------
    # Prompt (keep it lean)
    # -------------------------------
    prompt = f"""
You are AutoSoft Genie.

Return ONLY a single minified JSON object.

Software: {software}
OS: {os_info.get('os')}
Architecture: {os_info.get('architecture')}
OS Version: {os_info.get('version')}

Rules:
- Use official package managers only
- Silent / unattended install
- If not found, return:
  {{ "command": "", "description": "Error: Software not found" }}
"""

    try:
        if not allow_ai_call():
            print("⏳ AI call skipped to avoid rate limit")
            return {"error": "AI rate limit guard triggered"}

        print("🤖 Calling Gemini...")

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        raw_text = response.text.strip()
        print(f"AI Raw Response: {raw_text}")

        # -------------------------------
        # SAFE JSON EXTRACTION
        # -------------------------------
        match = re.search(r"\{.*\}", raw_text, re.S)
        if not match:
            raise ValueError("No JSON object found in AI response")

        json_response = json.loads(match.group())

        # -------------------------------
        # SAVE TO CACHE (CRITICAL)
        # -------------------------------
        set_cache(cache_key, json_response)

        return json_response

    except Exception as e:
        print(f"❌ AI response error: {e}")
        return {"error": f"AI response failed: {str(e)}"}
