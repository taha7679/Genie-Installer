import os
import re

def find_local_installer(software_name, downloads_dir):
    """
    Scan Downloads folder for an installer matching the software name.
    Returns full path if found, else None.
    """
    name = software_name.lower()
    patterns = [
        re.compile(name),
        re.compile(name.replace(" ", "")),
        re.compile(name.replace("-", ""))
    ]

    for file in os.listdir(downloads_dir):
        lower = file.lower()
        if not (lower.endswith(".exe") or lower.endswith(".msi")):
            continue

        for pat in patterns:
            if pat.search(lower):
                return os.path.join(downloads_dir, file)

    return None
