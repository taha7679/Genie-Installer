from urllib.parse import urlparse

TRUSTED_DOMAINS = [
    "microsoft.com",
    "github.com",
    "sourceforge.net",
    "apache.org",
    "postgresql.org",
    "mongodb.com",
    "oracle.com",
    "jetbrains.com",
    "adobe.com",
    "autodesk.com",
    "irctc.co.in"
]

def is_domain_trusted(url: str) -> bool:
    try:
        hostname = urlparse(url).hostname
        if not hostname:
            return False

        hostname = hostname.lower()

        return any(
            hostname == domain or hostname.endswith("." + domain)
            for domain in TRUSTED_DOMAINS
        )
    except Exception:
        return False

