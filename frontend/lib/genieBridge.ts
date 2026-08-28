// frontend/lib/genieBridge.ts
// SECURITY ROLE: API + WebSocket DMZ
// This file is the ONLY layer allowed to know FastAPI + WS exist

const API_BASE = "http://127.0.0.1:8000"

// Derive WS base from API base (http -> ws, https -> wss)
const WS_BASE = API_BASE.replace(/^http/, "ws")

// ---- TYPES (OPTIONAL BUT ENTERPRISE-CLEAN) ----
interface InstallResponse {
  session_id: string
}

type StatusPayload = {
  phase?: string
  progress?: number
  status?: "completed" | "failed" | "running"
  error?: string
}

// ---- REST CALLS ----

export async function startInstall(software: string): Promise<string> {
  const res = await fetch(`${API_BASE}/install`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ software })
  })

  if (!res.ok) {
    throw new Error(`ENGINE ERROR: /install returned ${res.status}`)
  }

  const data: InstallResponse = await res.json()

  if (!data.session_id) {
    throw new Error("ENGINE PROTOCOL VIOLATION: session_id missing in response")
  }

  // IMPORTANT: Return ONLY the session ID string
  return data.session_id
}

export async function cancelInstall(sessionId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/cancel/${sessionId}`, {
    method: "POST"
  })

  if (!res.ok) {
    throw new Error(`ENGINE ERROR: /cancel returned ${res.status}`)
  }
}

export async function resumeInstall(software: string): Promise<void> {
  const res = await fetch(`${API_BASE}/resume/${software}`, {
    method: "POST"
  })

  if (!res.ok) {
    throw new Error(`ENGINE ERROR: /resume returned ${res.status}`)
  }
}

// ---- WEBSOCKET STATUS CHANNEL ----
// Returns a DISCONNECT FUNCTION — never return the socket itself

export function connectStatus(
  sessionId: string,
  onMessage: (payload: StatusPayload) => void,
  onError?: (err: any) => void
): () => void {
  const wsUrl = `${WS_BASE}/status/${sessionId}`
  const ws = new WebSocket(wsUrl)

  ws.onopen = () => {
    // Optional: could add audit logging here later
  }

  ws.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data) as StatusPayload
      onMessage(payload)
    } catch (err) {
      onError?.(err)
    }
  }

  ws.onerror = (err) => {
    onError?.(err)
  }

  // RETURN CLEAN DISCONNECT FUNCTION
  return () => {
    if (
      ws.readyState === WebSocket.OPEN ||
      ws.readyState === WebSocket.CONNECTING
    ) {
      ws.close()
    }
  }
}

// ---- HEALTH CHECK ----

export async function healthCheck(): Promise<void> {
  const res = await fetch(`${API_BASE}/health`)
  if (!res.ok) {
    throw new Error(`ENGINE ERROR: /health returned ${res.status}`)
  }
}
