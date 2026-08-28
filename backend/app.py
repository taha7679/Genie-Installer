from fastapi import FastAPI, WebSocket
from pydantic import BaseModel
from backend.bridge import BackendUIBridge
import threading
import uuid
import asyncio
from fastapi.middleware.cors import CORSMiddleware
from Genie_Engine.core.state_manager import request_cancel

import time
ENGINE_BOOT_TIME = time.time()
ACTIVE_JOBS = set()
ACTIVE_PROCESSES = {}




app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",     # Next.js dev
        "http://127.0.0.1:3000",
        "http://localhost:1420",     # Tauri dev
        "http://127.0.0.1:1420",
        "tauri://localhost",         # Tauri production
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



sessions = {}

class InstallRequest(BaseModel):
    software: str

@app.get("/health")
def health():
    return {
        "engine": "hot",
        "uptime_seconds": int(time.time() - ENGINE_BOOT_TIME),
        "active_jobs": len(ACTIVE_JOBS),
        "memory": "loaded",
        "database": "connected"
    }


@app.websocket("/status/{session_id}")
async def status_socket(ws: WebSocket, session_id: str):
    await ws.accept()
    sessions[session_id] = ws
    try:
        while True:
            await ws.receive_text()
    except:
        sessions.pop(session_id, None)


@app.post("/install")
async def install(req: InstallRequest):
    software = req.software
    session_id = str(uuid.uuid4())
    ACTIVE_JOBS.add(session_id)


    def ws_callback(msg):
        ws = sessions.get(session_id)
        if ws:
            asyncio.run(ws.send_json(msg))

    def process_cb(holder):
        ACTIVE_PROCESSES[session_id] = holder

    bridge = BackendUIBridge(ws_callback, process_cb)

    def runner():
        from Genie_Engine.core.state_manager import update_step
        from Genie_Engine.advanced_main import advanced_install

        ACTIVE_PROCESSES[session_id] = {}

        advanced_install(
            bridge,
            software,
            bridge.add_log,
            update_step,
            lambda success, msg="": (
                ACTIVE_PROCESSES.pop(session_id, None),
                ACTIVE_JOBS.discard(session_id),
                ws_callback({
                    "type": "done",
                    "success": success,
                    "message": msg
                })
            )
        )

    threading.Thread(target=runner, daemon=True).start()

    return {
        "session_id": session_id
    }

@app.post("/cancel/{session_id}")
def cancel(session_id: str):
    from Genie_Engine.core.state_manager import request_cancel
    request_cancel()   # 🔥 Tells engine to stop ALL phases

    proc = ACTIVE_PROCESSES.get(session_id)
    ACTIVE_JOBS.discard(session_id)

    if not proc:
        return {"status": "no_active_process"}

    try:
        process = proc.get("process")
        if process:
            process.terminate()
            return {"status": "terminated"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

    return {"status": "cancelled"}

@app.post("/resume/{software}")
def resume(software: str):
    session_id = str(uuid.uuid4())
    ACTIVE_JOBS.add(session_id)

    def ws_callback(msg):
        ws = sessions.get(session_id)
        if ws:
            import asyncio
            asyncio.run(ws.send_json(msg))

    def process_cb(holder):
        ACTIVE_PROCESSES[session_id] = holder

    bridge = BackendUIBridge(ws_callback, process_cb)

    def runner():
        from Genie_Engine.advanced_main import advanced_install
        from Genie_Engine.core.state_manager import update_step

        advanced_install(
            bridge,
            software,
            bridge.add_log,
            update_step,
            lambda success, msg="": (
                ACTIVE_PROCESSES.pop(session_id, None),
                ACTIVE_JOBS.discard(session_id),
                ws_callback({
                    "type": "done",
                    "success": success,
                    "message": msg
                })
            )
        )

    import threading
    threading.Thread(target=runner, daemon=True).start()

    return {"session_id": session_id}

