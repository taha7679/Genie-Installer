<div align="center">

# ◆ Genie Installer

**An offline, voice-controlled agentic system for automated software installation on Windows desktops.**

Give Genie a software name through your voice. Genie processes the speech locally, determines how the requested software should be installed, manages the installation workflow, and sends live progress updates to the desktop interface — without relying on cloud-based speech services, manual downloads, or constant user interaction.

[Architecture](#-system-architecture) · [How It Works](#end-to-end-workflow) · [Tech Stack](#-tech-stack) · [Project Structure](#-project-structure) · [Setup](#-running-locally) · [Status](#-project-status)

</div>

---

## 💡 Why Genie?

Installing developer or enterprise applications manually usually involves the same repetitive sequence:

```text
Search for software → Locate the official site → Download installer
        → Launch installer → Select configuration options
        → Handle errors → Configure PATH → Verify installation
```

Genie simplifies this entire process into one voice command. For example, when you say **"install Python"**, the system handles the workflow automatically. Speech is transcribed locally on the machine, the request is passed to the Python execution engine, and the acquisition and installation process is coordinated while progress is continuously displayed on the dashboard.

The user does not need to open a browser, manually download the installer, or repeatedly interact with installation dialogs.

---

## 🏗 System Architecture

Genie follows a **decoupled hybrid-desktop architecture** that keeps the presentation layer, execution/orchestration layer, and offline AI inference responsibilities separate rather than placing everything inside one GUI application.

```mermaid
flowchart TD
    A[User: Voice Command] --> B["Presentation Layer<br/>Next.js 14 + React 18 (Tauri shell)"]
    B -->|Web Audio API, 48kHz| C["Browser-side DSP<br/>Downsample to 16kHz PCM"]
    C -->|Tauri invoke| D["Rust IPC Bridge<br/>src-tauri"]
    D -->|spawns| E["whisper-cli.exe<br/>ggml-base.en.bin (offline)"]
    E -->|transcript| D
    D --> B
    B -->|REST: POST /install| F["Execution Engine<br/>FastAPI (Genie_Engine)"]
    F --> G["Core Orchestration Logic<br/>core/"]
    G --> H["Acquisition & Automation Tools<br/>tools/"]
    G --> I["State Store<br/>SQLite + memorystore.json"]
    F -.->|WebSocket telemetry| B
```

### Main Components

* **Presentation Layer (Tauri + Next.js):** A lightweight desktop application built around React 18 and TypeScript. It captures voice input, maintains UI state, and displays installation telemetry, while leaving the actual installation logic to the backend.

* **Desktop Bridge (Tauri / Rust):** Provides native Windows capabilities that are unavailable inside the browser sandbox. It manages Whisper process execution, temporary files, and communication with the backend.

* **Execution Engine (Python FastAPI — `Genie_Engine`):** Acts as the primary backend responsible for installation orchestration, process management, state handling, and telemetry delivery.

### Communication Model

| Protocol       | Role                                                                             |
| -------------- | -------------------------------------------------------------------------------- |
| REST over HTTP | Handles deterministic operations such as installation requests and health checks |
| WebSockets     | Provides full-duplex communication for real-time logs and installation progress  |

---

<a id="end-to-end-workflow"></a>

## ⚙️ End-to-End Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React UI
    participant RS as Rust (Tauri)
    participant W as whisper-cli.exe
    participant BE as FastAPI (Genie_Engine)

    U->>FE: Speaks "Install Python"
    FE->>FE: Capture @48kHz, downsample to 16kHz PCM, write WAV (manual RIFF header)
    FE->>RS: invoke whisper_transcribe_wav(path)
    RS->>RS: Copy WAV to safe path (avoid spaces-in-path failures)
    RS->>RS: Sleep 500ms (avoid Windows Defender file-lock race)
    RS->>W: Spawn whisper-cli.exe (-f, -m, -l en, -nt, -np, --prompt)
    W-->>RS: Raw transcript
    RS->>RS: Filter hallucinated tokens ("you", ".", "subtitles")
    RS-->>FE: Cleaned transcript
    FE->>BE: POST /install { software: "python" }
    BE->>BE: Spawn background task, run acquisition + install
    BE-->>FE: WebSocket: live stdout / progress
    FE-->>U: Real-time status
```

Several engineering challenges in this project required deliberate handling rather than simply connecting existing components together.


---

## 🧩 Core Capabilities

### Voice & Edge AI

* Completely offline speech-to-text using quantized Whisper C++ (`ggml-base.en.bin`)
* Custom browser audio pipeline covering capture, downsampling, and WAV encoding
* Local transcript filtering without depending on a cloud speech-to-text provider
* Audio remains on the local machine during transcription

### Orchestration Engine

* FastAPI backend serving as the authoritative source for installation state
* REST API for starting installation jobs
* WebSocket communication for live installation telemetry
* Separation between `core/` orchestration modules and `tools/` acquisition modules

### Software Acquisition Tooling *(in development)*

The repository contains modules for:

* Software/site discovery and classification (`site_discovery.py`, `site_classifier.py`)
* Download URL resolution (`web_scraper.py`, `link_resolver.py`)
* Domain allow-list management (`domain_whitelist.py`)
* Binary downloading (`downloader.py`)
* Security validation hooks (`security.py`)

> These modules are present in the repository structure. Their complete runtime behavior, including specific verification and retry mechanisms, has not been fully confirmed from the available source material.

---

## 📡 Backend Architecture

**Framework:** Python, FastAPI, served through Uvicorn.

```bash
uvicorn main:app --reload --port 8000
```

### `Genie_Engine/core/` — Orchestration & State

* `agent.py` — coordinates installation tasks
* `installer.py` — performs OS-level installation operations
* `error_solver.py` — handles installation failure paths
* `state_manager.py` / `memorystore.py` — maintains session and installation state

### `Genie_Engine/tools/` — Acquisition & Environment

* `env_manager.py`, `path_manager.py` — environment and PATH management
* `installer_type_handler.py` — handles `.exe`, `.msi`, and scripted installation types
* `security.py`, `domain_whitelist.py` — source and binary validation
* `site_discovery.py`, `site_classifier.py`, `web_scraper.py`, `link_resolver.py`, `downloader.py` — software acquisition workflow

### `Genie_Engine/gui/`

Contains the Python-native interface, including `app.py` and `config_popup.py`. This UI exists separately from the Tauri desktop client.

### `backend/`

Contains legacy or alternative REST routes such as `routes/install.py`. The `Genie_Engine` implementation is the primary execution engine.

---

## 🖥 Frontend Architecture

**Framework:** Next.js 14, React 18, TypeScript, Tailwind CSS.

* `app/installer/page.tsx` — handles voice capture and WebSocket communication
* `lib/genieBridge.ts` — creates and sends sanitized REST requests to FastAPI
* UI components provide animated gradients, particles, blur effects, and live telemetry visualization
* `src-tauri/` — Rust integration layer containing native invokers, the Whisper CLI sidecar, and the local Whisper model

---

## 🔧 Tech Stack

| Layer           | Technology                                             | Purpose                                            |
| --------------- | ------------------------------------------------------ | -------------------------------------------------- |
| Frontend UI     | Next.js 14, React 18, TypeScript, Tailwind CSS         | Desktop interface and telemetry dashboard          |
| Desktop Bridge  | Tauri, Rust                                            | Native IPC, process execution, and file access     |
| Voice / Edge AI | Whisper C++ CLI, quantized `ggml-base.en.bin` (~148MB) | Offline speech transcription                       |
| Backend Engine  | Python, FastAPI, Uvicorn                               | Installation orchestration and REST/WebSocket APIs |
| State / Storage | SQLite (`genie_memory.db`), JSON (`memorystore.json`)  | Persistence of session and installation state      |
| Version Control | Git, GitHub                                            | Source code management                             |

---

## 📂 Project Structure

The following structure reflects the confirmed project organization:

```text
AUTO_GENIE/
├── frontend/                     # Presentation & Bridge Layer
│   ├── app/                       # Next.js 14 route components
│   ├── components/                # UI components and visual effects
│   ├── lib/                       # genieBridge.ts — REST client
│   └── src-tauri/                 # Rust IPC bridge
│       ├── bin/                   # whisper-cli.exe sidecar
│       ├── models/                # ggml-base.en.bin (not tracked in git)
│       └── src/main.rs            # Rust native invokers
│
├── Genie_Engine/                  # Execution & Orchestration Layer
│   ├── core/                      # agent.py, installer.py, error_solver.py, state_manager.py
│   ├── gui/                       # Python-native UI
│   ├── tools/                     # Acquisition, PATH/env, and security tooling
│   ├── data/                      # genie_memory.db, memorystore.json
│   ├── utils/                     # system_info.py, retry_guard.py
│   ├── main.py                    # FastAPI entry point
│   └── requirements.txt
│
├── backend/                       # Legacy/alternative routes
└── run_backend.py                 # Global backend bootstrapper
```

> **Whisper model note:** `ggml-base.en.bin` is larger than GitHub's standard file-size limit and therefore is not stored in the repository. It must be downloaded separately and placed inside `frontend/src-tauri/models/`.

---

## 🔐 Security & Configuration

* **Secrets are excluded from version control.** API keys are stored in `Genie_Engine/core/api_key.py`, which is ignored through `.gitignore`. An `api_key.example.py` file is provided to show the expected configuration structure without exposing actual credentials.

* **Voice processing remains local.** Since speech recognition is performed using the offline Whisper C++ executable, audio does not need to be sent to a third-party speech API.

* **Acquisition security modules exist but are still being developed.** Components such as `security.py` and `domain_whitelist.py` are present, although their complete guarantees are not yet fully documented.

Example environment configuration:

```env
# Backend (Genie_Engine)
OPENAI_API_KEY=your_api_key
OTHER_SERVICE_KEY=your_service_key
```

Only variables confirmed by the project source are included here. Additional requirements, if needed by the acquisition tooling, should be documented through `api_key.example.py`.

---

## 🚀 Running Locally

### Prerequisites

* Python 3.x
* Node.js and npm
* Windows, required for OS-level installation orchestration and the Whisper sidecar
* `ggml-base.en.bin` downloaded separately and placed in the required model directory

### 1. Start the Backend

```bash
cd Genie_Engine
python -m venv env
source env/Scripts/activate    # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Start the Desktop Application

```bash
cd frontend
npm install
npm run tauri dev
```

---

## 👤 What This Project Demonstrates

* Integration between multiple programming languages: **TypeScript ↔ Rust ↔ Python ↔ C++**
* Real-time communication between frontend and backend using **REST + WebSockets**
* Offline/edge AI inference and the engineering challenges associated with it
* Audio conversion and processing for local speech recognition
* Handling Windows file-locking and path-related issues
* Desktop application development using **Tauri** instead of a browser-only or Electron architecture
* Secure handling of secrets in a public Git repository through `.gitignore`, example configuration files, and removal of tracked secret files

---
## 👨‍💻 Author

**Md Taha Hasan**
**LinkedIn:** <a href="https://www.linkedin.com/in/mdtahahasan/">Md Taha Hasan</a>🔗 


