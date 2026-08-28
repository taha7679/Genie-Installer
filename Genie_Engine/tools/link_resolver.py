from urllib.parse import urljoin

OS_EXTENSIONS = {
    "windows": [".exe", ".msi"],
    "linux": [".deb", ".rpm"],
    "darwin": [".dmg", ".pkg"]
}

OS_PATH_HINTS = {
    "windows": ["windows", "win", "x64"],
    "linux": ["linux", "deb", "rpm"],
    "darwin": ["mac", "osx", "darwin"]
}


def resolve_installer_link(links, os_name):
    """
    Generic multi-step installer resolver.

    Strategy:
    1. Direct installer links
    2. OS-specific subpages
    3. Give up (manual assist)
    """

    os_name = os_name.lower()
    extensions = OS_EXTENSIONS.get(os_name, [])

    # -----------------------------
    # 1️⃣ Direct installer links
    # -----------------------------
    for link in links:
        lower = link.lower()
        if any(ext in lower for ext in extensions):
            return link

    # -----------------------------
    # 2️⃣ OS-specific subpages
    # -----------------------------
    for base in links:
        for hint in OS_PATH_HINTS.get(os_name, []):
            candidate = urljoin(base + "/", hint + "/")
            return candidate

    # -----------------------------
    # 3️⃣ Give up → manual assist
    # -----------------------------
    return None
