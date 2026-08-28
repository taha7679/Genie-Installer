import hashlib
import requests
import os
import ctypes

VT_API_KEY = "YOUR_VIRUSTOTAL_API_KEY"


def ask_user_permission(message):
    """
    Windows native Allow / Reject popup
    """
    return ctypes.windll.user32.MessageBoxW(
        0,
        message,
        "AutoSoft-Genie Security Check",
        1  # OK / Cancel
    ) == 1


def check_safety(file_path):
    """
    Security policy:
    - If VirusTotal flags malware → BLOCK
    - If unknown OR no API key → ASK USER
    - If clean → ALLOW
    """

    # -------------------------------
    # Basic sanity check
    # -------------------------------
    if not os.path.exists(file_path):
        print("❌ Security: file does not exist")
        return False

    # -------------------------------
    # Hash calculation
    # -------------------------------
    sha256 = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            sha256.update(chunk)

    file_hash = sha256.hexdigest()
    print(f"🔐 Security: Checking hash {file_hash}")

    # -------------------------------
    # VirusTotal disabled or missing key
    # -------------------------------
    if not VT_API_KEY or "YOUR_" in VT_API_KEY:
        print("⚠ VirusTotal API key not configured")

        return ask_user_permission(
            f"The installer file:\n\n{os.path.basename(file_path)}\n\n"
            "is from an official source but could not be verified online.\n\n"
            "Do you want to continue installation?"
        )

    # -------------------------------
    # VirusTotal lookup
    # -------------------------------
    headers = {"x-apikey": VT_API_KEY}
    url = f"https://www.virustotal.com/api/v3/files/{file_hash}"

    try:
        response = requests.get(url, headers=headers, timeout=15)

        # Known file
        if response.status_code == 200:
            stats = response.json()["data"]["attributes"]["last_analysis_stats"]
            malicious = stats.get("malicious", 0)

            if malicious > 0:
                print(f"❌ Security: {malicious} engines flagged this file")
                return False

            print("✅ Security: File is clean")
            return True

        # Unknown hash
        print("⚠ Security: File hash unknown to VirusTotal")
        return ask_user_permission(
            f"The installer:\n\n{os.path.basename(file_path)}\n\n"
            "is not yet known to VirusTotal.\n\n"
            "Do you want to proceed anyway?"
        )

    except Exception as e:
        print(f"⚠ Security check failed: {e}")
        return ask_user_permission(
            "Security verification failed due to network issues.\n\n"
            "Do you want to continue installation?"
        )
