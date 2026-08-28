BLOCKED_DOMAINS = ["irctc.co.in"]
MULTI_STEP_DOMAINS = ["postgresql.org", "oracle.com"]

def classify_site(url: str):
    for d in BLOCKED_DOMAINS:
        if d in url:
            return "MANUAL"

    for d in MULTI_STEP_DOMAINS:
        if d in url:
            return "MULTI_STEP"

    return "DIRECT"


def reclassify_on_failure(reason: str):
    """
    reason examples:
    - HTML_PAGE
    - CAPTCHA
    - HTTP_403
    """
    if reason in ["HTTP_403", "CAPTCHA"]:
        return "MANUAL"

    if reason == "HTML_PAGE":
        return "MULTI_STEP"

    return None
