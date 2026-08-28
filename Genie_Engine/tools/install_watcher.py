import os
import time
import subprocess
import winreg

UNINSTALL_KEYS = [
    r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall",
    r"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall",
]

def software_in_registry(name):
    name = name.lower()

    for root in (winreg.HKEY_LOCAL_MACHINE, winreg.HKEY_CURRENT_USER):
        for key_path in UNINSTALL_KEYS:
            try:
                with winreg.OpenKey(root, key_path) as key:
                    for i in range(winreg.QueryInfoKey(key)[0]):
                        try:
                            subkey_name = winreg.EnumKey(key, i)
                            with winreg.OpenKey(key, subkey_name) as subkey:
                                display, _ = winreg.QueryValueEx(subkey, "DisplayName")
                                if name in display.lower():
                                    return True
                        except:
                            pass
            except:
                pass
    return False




def watch_install(software_name, verify_cmd=None, timeout=600, progress=None):
    start = time.time()

    if progress:
        progress("👀 Watching system for installation completion...")

    while time.time() - start < timeout:
        time.sleep(3)

        # Registry detection (primary)
        if software_in_registry(software_name):
            if progress:
                progress("🧠 Installation detected via system registry")
            return True

        # Fallback: command check (secondary)
        if verify_cmd:
            try:
                subprocess.run(
                    verify_cmd.split(),
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL
                )
                if progress:
                    progress("🧠 Installation detected via command check")
                return True
            except:
                pass

    return False
