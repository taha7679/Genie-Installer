from backend.bootstrap import ENGINE_PATH  # noqa

from Genie_Engine.advanced_main import advanced_install
from Genie_Engine.core.memorystore import load_cache
from Genie_Engine.core.state_manager import init_db

# ==============================
# HOT ENGINE BOOT
# ==============================
print("🔥 Booting Genie Engine...")
init_db()
load_cache()
print("✅ Genie Engine HOT and ready")

class BackendUIBridge:
    def __init__(self, ws_callback, process_callback=None):
        self.ws_callback = ws_callback
        self.process_hook = process_callback

    def add_log(self, msg):
        self.ws_callback({
            "type": "log",
            "message": msg
        })

    def update_progress(self, value):
        self.ws_callback({
            "type": "progress",
            "value": value
        })
