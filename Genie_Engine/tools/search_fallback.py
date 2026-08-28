import requests
from tools.domain_whitelist import is_domain_trusted

def search_official_site(software_name):
    """
    Fallback when AI fails.
    Uses DuckDuckGo HTML results (no API key required).
    """
    query = f"{software_name} official website"
    url = "https://duckduckgo.com/html/"

    try:
        r = requests.post(
            url,
            data={"q": query},
            timeout=15,
            headers={"User-Agent": "Mozilla/5.0"}
        )

        if r.status_code != 200:
            return None

        # VERY simple extraction (not scraping buttons)
        for line in r.text.splitlines():
            if "http" in line:
                start = line.find("http")
                end = line.find('"', start)
                candidate = line[start:end]

                if is_domain_trusted(candidate):
                    return candidate

    except Exception:
        return None

    return None
