import os
import time

SUPPORTED_EXTENSIONS = (".exe", ".msi", ".zip", ".tar.gz", ".tgz")

def wait_for_manual_download(timeout=300):
    """
    Wait for a new installer file to appear in Downloads folder.
    Returns full path or None if timeout.
    """
    downloads_dir = os.path.join(os.path.expanduser("~"), "Downloads")

    before = set(os.listdir(downloads_dir))
    start_time = time.time()

    while time.time() - start_time < timeout:
        time.sleep(2)
        after = set(os.listdir(downloads_dir))
        new_files = after - before

        for f in new_files:
            lower = f.lower()
            if lower.endswith(SUPPORTED_EXTENSIONS):
                return os.path.join(downloads_dir, f)

    return None
