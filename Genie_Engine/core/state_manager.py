import sqlite3
import os   # 🔧 ADD THIS

# 🔧 FIX PATH SAFELY
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_FILE = os.path.join(DATA_DIR, "genie_memory.db")
CANCELLED = False


def init_db():
    os.makedirs(DATA_DIR, exist_ok=True)   # 🔧 ADD THIS

    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()

    # Create a table to track installation steps
    c.execute('''
        CREATE TABLE IF NOT EXISTS install_state
        (software_name TEXT, step TEXT, status TEXT)
    ''')

    conn.commit()
    conn.close()


def update_step(software, step, status):
    """Save the current step the agent is working on"""

    os.makedirs(DATA_DIR, exist_ok=True)   # 🔧 ADD THIS (safety)

    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute(
        "INSERT INTO install_state VALUES (?,?,?)",
        (software, step, status)
    )
    conn.commit()
    conn.close()

    print(f"[Memory] Recorded step: {step} -> {status}")

def save_resume_state(software, phase, installer_path=None):
    from core.memorystore import set_cache

    state = {
        "software": software,
        "phase": phase,
        "installer": installer_path
    }
    set_cache("resume_state", state)


def load_resume_state():
    from core.memorystore import get_cached
    return get_cached("resume_state")


def clear_resume_state():
    from core.memorystore import set_cache
    set_cache("resume_state", None)

def request_cancel():
    global CANCELLED
    CANCELLED = True

def clear_cancel():
    global CANCELLED
    CANCELLED = False

def is_cancelled():
    return CANCELLED
