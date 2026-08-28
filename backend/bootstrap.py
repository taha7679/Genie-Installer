import sys
import os

ROOT = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..")
)

ENGINE_PATH = os.path.join(ROOT, "Genie_Engine")

if ENGINE_PATH not in sys.path:
    sys.path.insert(0, ENGINE_PATH)
