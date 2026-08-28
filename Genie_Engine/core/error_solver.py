import subprocess
import platform
from google import genai

from core.api_key import get_api_key
from core.ai_guard import allow_ai_call

# -------------------------------
# Gemini Client
# -------------------------------
client = genai.Client(api_key=get_api_key())
MODEL_NAME = "models/gemini-flash-latest"

# -------------------------------
# Safety Guard
# -------------------------------
DANGEROUS_KEYWORDS = [
    # File/system destruction
    "format",
    "del ",
    "erase",
    "rd ",
    "remove-item",
    "rm -rf",

    # Power/system control
    "shutdown",
    "reboot",
    "restart",

    # Windows system repair / image modification
    "dism",
    "sfc",
    "bcdedit",
    "reg add",
    "reg delete",
    "regedit",
    "msiexec /regserver",

    # Disk / boot / OS tools
    "diskpart",
    "chkdsk",
    "cleanmgr",
]



def is_fix_safe(command):
    if not command:
        return False
    cmd = command.lower()
    return not any(bad in cmd for bad in DANGEROUS_KEYWORDS)


# -------------------------------
# AI Fix Analyzer
# -------------------------------
def analyze_and_fix(error_log, software_name):
    """
    Ask AI for ONE SAFE, reversible fix command.
    AI is advisory only — commands are filtered.
    """

    if not allow_ai_call():
        print("⏳ AI skipped for error resolution.")
        return None

    os_name = platform.system()

    prompt = f"""
An installation failed on {os_name}.

Software: {software_name}
Error: {error_log}

Rules:
- Provide ONLY ONE command
- Command must be SAFE and reversible
- No system cleanup, no deletion, no reboot, no shutdown
- No explanations
- If unsure, return NONE
"""

    try:
        print("🤖 Asking AI for fix...")

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        text = getattr(response, "text", None)
        if not text:
            print("⚠ AI returned empty response.")
            return None

        fix_command = text.strip()

        if not fix_command or fix_command.upper() == "NONE":
            print("ℹ No automated fix available.")
            return None

        if not is_fix_safe(fix_command):
            print("❌ Unsafe fix blocked:", fix_command)
            return None

        print(f"💡 Suggested Fix: {fix_command}")
        return fix_command

    except Exception as e:
        print(f"❌ AI Connection Failed: {e}")
        return None


# -------------------------------
# Fix Executor
# -------------------------------
def execute_fix(command):
    """
    Executes a SAFE fix command.
    """

    if not command:
        return False

    print(f"⚙ Applying fix: {command}")

    try:
        result = subprocess.run(command, shell=True)
        if result.returncode == 0:
            print("✅ Fix applied successfully.")
            return True
        else:
            print("⚠ Fix failed.")
            return False
    except Exception as e:
        print(f"❌ Execution error: {e}")
        return False
