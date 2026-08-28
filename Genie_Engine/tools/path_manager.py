import os
import ctypes
import winreg

# Windows broadcast codes
HWND_BROADCAST = 0xFFFF
WM_SETTINGCHANGE = 0x001A


def _is_admin():
    try:
        return ctypes.windll.shell32.IsUserAnAdmin()
    except:
        return False


def add_to_path_permanent(new_path, scope="auto"):
    """
    Adds a folder to the Windows PATH permanently.

    scope:
        "user"   -> HKEY_CURRENT_USER
        "system" -> HKEY_LOCAL_MACHINE (requires admin)
        "auto"   -> system if admin, else user

    Returns:
        "system" | "user" | "exists" | "failed"
    """
    new_path = os.path.abspath(new_path)

    # Decide scope
    if scope == "auto":
        scope = "system" if _is_admin() else "user"

    if scope == "system":
        root = winreg.HKEY_LOCAL_MACHINE
        key_path = r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"
    else:
        root = winreg.HKEY_CURRENT_USER
        key_path = r"Environment"

    try:
        # Open registry key
        key = winreg.OpenKey(
            root,
            key_path,
            0,
            winreg.KEY_READ | winreg.KEY_WRITE
        )

        # Read current PATH
        try:
            current_path, _ = winreg.QueryValueEx(key, "Path")
        except FileNotFoundError:
            current_path = ""

        # Normalize for comparison
        parts = [p.strip().lower() for p in current_path.split(";") if p.strip()]

        if new_path.lower() in parts:
            winreg.CloseKey(key)
            return "exists"

        # Append safely
        updated_path = current_path
        if updated_path and not updated_path.endswith(";"):
            updated_path += ";"
        updated_path += new_path

        # Write back
        winreg.SetValueEx(
            key,
            "Path",
            0,
            winreg.REG_EXPAND_SZ,
            updated_path
        )
        winreg.CloseKey(key)

        # Broadcast change
        ctypes.windll.user32.SendMessageTimeoutW(
            HWND_BROADCAST,
            WM_SETTINGCHANGE,
            0,
            "Environment",
            2,
            5000,
            None
        )

        return scope

    except Exception as e:
        print(f"Failed to update PATH ({scope}): {e}")
        return "failed"
