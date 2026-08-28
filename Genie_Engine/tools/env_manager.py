import winreg
import ctypes

SYSTEM_ENV_KEY = r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"
USER_ENV_KEY = r"Environment"

def _set_env(root, path, key, value):
    with winreg.OpenKey(
        root,
        path,
        0,
        winreg.KEY_SET_VALUE
    ) as reg:
        winreg.SetValueEx(reg, key, 0, winreg.REG_EXPAND_SZ, value)

def set_system_env(key, value, progress=None):
    """
    Try system-wide ENV first.
    If access denied → fallback to user ENV.
    """
    try:
        _set_env(
            winreg.HKEY_LOCAL_MACHINE,
            SYSTEM_ENV_KEY,
            key,
            value
        )
        if progress:
            progress(f"🌍 System ENV set: {key}")
        return "system"

    except PermissionError:
        _set_env(
            winreg.HKEY_CURRENT_USER,
            USER_ENV_KEY,
            key,
            value
        )
        if progress:
            progress(f"👤 User ENV set: {key}")
        return "user"

def broadcast_env_change():
    HWND_BROADCAST = 0xFFFF
    WM_SETTINGCHANGE = 0x1A
    ctypes.windll.user32.SendMessageTimeoutW(
        HWND_BROADCAST,
        WM_SETTINGCHANGE,
        0,
        "Environment",
        0,
        100,
        None
    )
