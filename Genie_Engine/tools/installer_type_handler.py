import os
import subprocess
import zipfile
import tempfile
import shutil

def detect_installer_type(path):
    lower = path.lower()
    if lower.endswith(".msi"):
        return "MSI"
    if lower.endswith(".exe"):
        return "EXE"
    if lower.endswith(".zip"):
        return "ZIP"
    if lower.endswith(".tar.gz") or lower.endswith(".tgz"):
        return "TAR"
    if lower.endswith(".pkg"):
        return "PKG"
    return "UNKNOWN"


def extract_zip(zip_path):
    temp_dir = tempfile.mkdtemp(prefix="genie_zip_")
    with zipfile.ZipFile(zip_path, "r") as z:
        z.extractall(temp_dir)
    return temp_dir


def find_installer_in_folder(folder):
    for root, dirs, files in os.walk(folder):
        for f in files:
            lower = f.lower()
            if lower.endswith(".msi") or lower.endswith(".exe"):
                return os.path.join(root, f)
    return None


def run_msi(installer_path, install_dir=None):
    cmd = [
        "msiexec",
        "/i",
        installer_path,
        "/quiet",
        "/norestart"
    ]
    if install_dir:
        cmd.append(f'INSTALLDIR="{install_dir}"')

    return subprocess.run(" ".join(cmd), shell=True).returncode


def run_exe(installer_path, silent_cmd=None):
    # If silent command provided, try it first
    if silent_cmd:
        code = subprocess.run(silent_cmd, shell=True).returncode
        if code == 0:
            return 0

    # Fallback → interactive
    return subprocess.run(
        f'"{installer_path}"',
        shell=True,
        creationflags=subprocess.CREATE_NEW_CONSOLE
    ).returncode


def run_pkg(installer_path):
    return subprocess.run(
        ["open", installer_path]
    ).returncode


def detect_and_install(installer_path, silent_cmd=None, install_dir=None):
    kind = detect_installer_type(installer_path)

    if kind == "MSI":
        return run_msi(installer_path, install_dir)

    if kind == "EXE":
        return run_exe(installer_path, silent_cmd)

    if kind == "ZIP":
        folder = extract_zip(installer_path)
        inner = find_installer_in_folder(folder)
        if not inner:
            return -1
        return detect_and_install(inner, silent_cmd, install_dir)

    if kind == "PKG":
        return run_pkg(installer_path)

    return -1
