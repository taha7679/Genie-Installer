import requests
import os

class DownloadResult:
    def __init__(self, status, path=None, reason=None):
        self.status = status      # SUCCESS | HTML_PAGE | HTTP_403 | FAILED
        self.path = path
        self.reason = reason


def download_via_requests(url, out_path="installer.bin"):
    try:
        r = requests.get(
            url,
            stream=True,
            timeout=30,
            headers={
                "User-Agent": "Mozilla/5.0"
            }
        )

        # --- Blocked or forbidden ---
        if r.status_code in (401, 403):
            return DownloadResult(
                status="HTTP_403",
                reason=f"HTTP {r.status_code}"
            )

        content_type = r.headers.get("Content-Type", "").lower()

        # --- HTML instead of binary ---
        if "text/html" in content_type:
            return DownloadResult(
                status="HTML_PAGE",
                reason="Received HTML instead of installer"
            )

        # --- Save file ---
        with open(out_path, "wb") as f:
            for chunk in r.iter_content(8192):
                if chunk:
                    f.write(chunk)

        if not os.path.exists(out_path) or os.path.getsize(out_path) < 1024:
            return DownloadResult(
                status="FAILED",
                reason="Downloaded file is invalid"
            )

        return DownloadResult(
            status="SUCCESS",
            path=out_path
        )

    except Exception as e:
        return DownloadResult(
            status="FAILED",
            reason=str(e)
        )
