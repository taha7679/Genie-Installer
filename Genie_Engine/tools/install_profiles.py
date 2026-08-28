PROFILES = {
    "postgresql": {
        "type": "service",
        "needs_config": True,
        "fields": [
            {"name": "password", "label": "Superuser Password", "default": "postgres"},
            {"name": "port", "label": "Port", "default": "5432"},
            {"name": "datadir", "label": "Data Directory", "default": "C:\\PostgreSQL\\data"}
        ],
        "windows_cmd": lambda exe, cfg: (
            f'"{exe}" '
            f'--mode unattended '
            f'--superpassword {cfg["password"]} '
            f'--serverport {cfg["port"]} '
            f'--datadir "{cfg["datadir"]}" '
            f'--install_runtimes 0 '
            f'--servicename "postgresql-18" '
            f'--serviceaccount "NT AUTHORITY\\NetworkService" '
            f'--servicepassword ""'
        ),

        "verify": "psql --version",
        "add_path": True
    },

    "mysql": {
        "type": "service",
        "needs_config": True,
        "fields": [
            {"name": "password", "label": "Root Password", "default": "root"},
            {"name": "port", "label": "Port", "default": "3306"}
        ],
        "windows_cmd": lambda exe, cfg: (
            f'"{exe}" /quiet '
            f'INSTALLDIR="C:\\MySQL" '
            f'PASSWORD={cfg["password"]} '
            f'PORT={cfg["port"]}'
        ),
        "verify": "mysql --version",
        "add_path": True
    },

    "mongodb": {
        "type": "service",
        "needs_config": False,
        "windows_cmd": lambda exe, cfg: f'"{exe}" /quiet',
        "verify": "mongosh --version",
        "add_path": True
    },

    "redis": {
        "type": "service",
        "needs_config": False,
        "windows_cmd": lambda exe, cfg: f'"{exe}" /quiet',
        "verify": "redis-cli --version",
        "add_path": True
    },

    "docker": {
        "type": "service",
        "needs_config": False,
        "windows_cmd": lambda exe, cfg: f'"{exe}" install --quiet',
        "verify": "docker --version",
        "add_path": True
    },

    "jdk": {
    "type": "runtime",
    "bin_path": "{INSTALL_DIR}\\bin",
    "verify": "java --version",
    "env": {
        "JAVA_HOME": "{INSTALL_DIR}"
    }
    }



}


def get_profile(name):
    return PROFILES.get(name.lower())


def build_install_command(name, installer_path, os_name, user_config=None):
    profile = get_profile(name)
    user_config = user_config or {}

    # -------------------------------
    # Blueprint-defined command (optional)
    # -------------------------------
    if profile and os_name == "windows":
        windows_cmd = profile.get("windows_cmd")
        if callable(windows_cmd):
            return windows_cmd(installer_path, user_config)

    # -------------------------------
    # Fallback: Generic Installer Logic
    # -------------------------------
    # MSI should use msiexec
    if installer_path.lower().endswith(".msi"):
        return f'msiexec /i "{installer_path}" /quiet /norestart'

    # EXE silent fallback
    if os_name == "windows":
        return f'"{installer_path}" /quiet /norestart'

    # Linux
    if os_name == "linux":
        return f"sudo dpkg -i {installer_path}"

    # macOS
    return f'open "{installer_path}"'
