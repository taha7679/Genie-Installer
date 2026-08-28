from google import genai
from core.api_key import get_api_key
from tools.domain_whitelist import is_domain_trusted
from core.memorystore import get_cached, set_cache
from core.ai_guard import allow_ai_call
from tools.search_fallback import search_official_site

# -------------------------------
# Gemini Client
# -------------------------------
client = genai.Client(api_key=get_api_key())
MODEL_NAME = "models/gemini-flash-latest"


def discover_official_site(software_name):
    """
    Discover official vendor website.
    Uses cache → AI → search fallback.
    """

    # -------------------------------
    # Normalize + Cache Key
    # -------------------------------
    if not software_name:
        return None

    software = software_name.strip().lower()
    cache_key = f"official_site::{software}"

    # -------------------------------
    # CACHE CHECK (NO AI)
    # -------------------------------
    cached = get_cached(cache_key)
    if cached:
        print("🧠 Using cached official website")
        return cached

    # -------------------------------
    # AI RATE GUARD (BEFORE CALL)
    # -------------------------------
    if not allow_ai_call():
        print("⏳ AI skipped. Using search fallback.")
        return search_official_site(software)

    # -------------------------------
    # Prompt
    # -------------------------------
    prompt = f"""
Find the OFFICIAL website for the Windows desktop application:
"{software}"

Rules:
- Return ONLY ONE URL
- Must be official vendor site
- No blogs, no mirrors, no aggregators
- If unsure, return NONE
"""

    try:
        print("🔍 Discovering official website via Gemini...")

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        # -------------------------------
        # SAFE RESPONSE HANDLING
        # -------------------------------
        text = getattr(response, "text", None)
        if not text:
            print("⚠ Gemini returned empty response. Using search fallback.")
            return search_official_site(software)

        raw_url = text.strip()
        print(f"AI Raw URL: {raw_url}")

        # -------------------------------
        # AI SAID "NONE" → FALLBACK
        # -------------------------------
        if not raw_url or raw_url.upper() == "NONE":
            print("⚠ AI returned NONE. Using search fallback.")
            return search_official_site(software)

        # -------------------------------
        # BASIC VALIDATION
        # -------------------------------
        if not raw_url.startswith("http"):
            return search_official_site(software)

        if not is_domain_trusted(raw_url):
            print("❌ Domain not trusted. Using search fallback.")
            return search_official_site(software)

        # -------------------------------
        # SAVE TO CACHE
        # -------------------------------
        set_cache(cache_key, raw_url)
        print("💾 Official website cached")

        return raw_url

    except Exception as e:
        print(f"❌ Site discovery error: {e}")
        print("🔁 Using search fallback.")
        return search_official_site(software)
