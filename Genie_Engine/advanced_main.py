from multiprocessing import process
import os
import platform
import queue


# ===============================
# Core Imports
# ===============================
import core.agent as basic_agent
from core.state_manager import init_db, update_step as update_status
from core.error_solver import analyze_and_fix, execute_fix
from urllib.parse import urlparse
from core.memorystore import get_site_behavior, set_site_behavior
from core.state_manager import save_resume_state, load_resume_state, clear_resume_state
from core.state_manager import is_cancelled, clear_cancel




# ===============================
# Tools
# ===============================
from tools.downloader import download_via_requests
from tools.security import check_safety
from tools.site_discovery import discover_official_site
from tools.manual_assist import wait_for_manual_download
from tools.link_resolver import resolve_installer_link
from tools.site_classifier import classify_site, reclassify_on_failure
from tools.local_installer_finder import find_local_installer
from tools.installer_type_handler import detect_and_install


def find_install_dir(software_name):
    import os
    import shutil
    import winreg
    from tools.install_profiles import PROFILES
    from core.memorystore import get_install_dir

    name = software_name.lower()

    


    # -------------------------------
    # 0) MEMORY CACHE (FAST PATH)
    # -------------------------------
    cached = get_install_dir(name)
    if cached and os.path.exists(cached):
        return cached

    blueprint = PROFILES.get(name, {})

    # -------------------------------
    # 1) REGISTRY LOOKUP
    # -------------------------------
    UNINSTALL_KEYS = [
        r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall",
        r"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall",
    ]

    for root in (winreg.HKEY_LOCAL_MACHINE, winreg.HKEY_CURRENT_USER):
        for key_path in UNINSTALL_KEYS:
            try:
                with winreg.OpenKey(root, key_path) as key:
                    for i in range(winreg.QueryInfoKey(key)[0]):
                        try:
                            subkey_name = winreg.EnumKey(key, i)
                            with winreg.OpenKey(key, subkey_name) as subkey:
                                display, _ = winreg.QueryValueEx(subkey, "DisplayName")

                                if name not in display.lower():
                                    continue

                                try:
                                    loc, _ = winreg.QueryValueEx(subkey, "InstallLocation")
                                    if loc and os.path.exists(loc):
                                        return loc
                                except:
                                    pass

                                try:
                                    uninstall, _ = winreg.QueryValueEx(subkey, "UninstallString")
                                    if uninstall:
                                        exe = uninstall.split()[0].strip('"')
                                        folder = os.path.dirname(exe)
                                        if os.path.exists(folder):
                                            return folder
                                except:
                                    pass
                        except:
                            pass
            except:
                pass

    # -------------------------------
    # 2) PATH LOOKUP (Blueprint-driven)
    # -------------------------------
    verify = blueprint.get("verify")
    exe_name = verify.split()[0] if verify else software_name

    exe_path = shutil.which(exe_name)
    if exe_path:
        root_dir = os.path.dirname(os.path.dirname(exe_path))
        if os.path.exists(root_dir):
            return root_dir

    # -------------------------------
    # 3) DISK SCAN (LAST RESORT)
    # -------------------------------
    common_roots = [
        r"C:\Program Files",
        r"C:\Program Files (x86)",
        os.path.expanduser("~"),
        "C:\\"
    ]

    for root in common_roots:
        try:
            for item in os.listdir(root):
                if name in item.lower():
                    candidate = os.path.join(root, item)
                    if os.path.isdir(candidate):
                        return candidate
        except:
            pass

    return None




# ===============================
# Utils
# ===============================

try:
    from utils.system_info import get_os_info
except Exception:
    get_os_info = None


def get_os_safe():
    if get_os_info:
        try:
            return get_os_info()
        except Exception:
            pass

    return {
        "os": platform.system(),
        "architecture": platform.machine(),
        "version": platform.release()
    }

def phase_2_find_installer(
    software_name,
    os_name,
    progress,
    get_installer_cache,
    set_installer_cache,
    find_local_installer,
    discover_official_site,
    classify_site,
    get_site_behavior,
    set_site_behavior,
    resolve_installer_link,
    download_via_requests,
    wait_for_manual_download,
    check_safety
):
    import os
    import webbrowser
    from urllib.parse import urlparse

    # -------------------------------
    # 1. Local Installer FIRST
    # -------------------------------
    downloads_dir = os.path.join(os.path.expanduser("~"), "Downloads")
    local_installer = find_local_installer(software_name, downloads_dir)

    if local_installer and os.path.exists(local_installer):
        progress("🧠 Found local installer in Downloads.")
        progress(f"📦 Using cached file: {local_installer}")
        return local_installer

    # -------------------------------
    # 2. Memory Cache
    # -------------------------------
    cached_installer = get_installer_cache(software_name)
    if cached_installer and os.path.exists(cached_installer):
        progress("🧠 Using cached installer from memory")
        return cached_installer

    # -------------------------------
    # 3. Discover Official Website
    # -------------------------------
    website = discover_official_site(software_name)
    if not website:
        progress("❌ Could not find official website.")
        return None

    progress(f"🌐 Official site found: {website}")

    # -------------------------------
    # 4. Site Classification
    # -------------------------------
    domain = urlparse(website).netloc
    cached_behavior = get_site_behavior(domain)

    if cached_behavior:
        site_type = cached_behavior
        progress(f"🧠 Using learned site behavior: {site_type}")
    else:
        site_type = classify_site(website)
        progress(f"🧠 Site classified as: {site_type}")

    installer_path = None

    # -------------------------------
    # 5. Download Logic
    # -------------------------------
    if site_type == "MANUAL":
        progress("⚠ Site blocks automation. Manual assist required.")
        webbrowser.open(website)
        installer_path = wait_for_manual_download()

    elif site_type == "MULTI_STEP":
        progress("🔎 Resolving installer link...")
        links = [website]
        direct_url = resolve_installer_link(links, os_name)

        if direct_url:
            result = download_via_requests(direct_url)
            if result and result.status == "SUCCESS":
                installer_path = result.path
            else:
                webbrowser.open(website)
                installer_path = wait_for_manual_download()
                if installer_path:
                    set_site_behavior(domain, "MANUAL")
        else:
            webbrowser.open(website)
            installer_path = wait_for_manual_download()
            if installer_path:
                set_site_behavior(domain, "MANUAL")

    else:
        progress("⬇ Downloading installer directly...")
        result = download_via_requests(website)
        if result and result.status == "SUCCESS":
            installer_path = result.path
        else:
            webbrowser.open(website)
            installer_path = wait_for_manual_download()
            if installer_path:
                set_site_behavior(domain, "MANUAL")

    # -------------------------------
    # 6. Security + Final Check
    # -------------------------------
    if not installer_path or not os.path.exists(installer_path):
        progress("❌ Download failed or file missing.")
        return None

    progress(f"📦 Installer ready: {installer_path}")

    progress("🔐 Running security checks...")
    if not check_safety(installer_path):
        progress("❌ Security check failed.")
        return None

    progress("✅ Security check passed.")
    set_installer_cache(software_name, installer_path)

    # 🔥 Save for resume
    from core.state_manager import save_resume_state
    save_resume_state(software_name, "PHASE_3", installer_path)

    return installer_path

def post_install_pipeline(
    software_name,
    installer_path,
    progress,
    update_status,
    clear_resume_state,
    finish
):
    import os
    import subprocess
    import shutil

    from tools.profile_classifier import classify_profile
    from tools.path_manager import add_to_path_permanent
    from tools.env_manager import set_system_env, broadcast_env_change
    from core.memorystore import set_installer_cache
    from tools.install_profiles import PROFILES

    progress("🧠 Running post-install intelligence...")

    # -------------------------------
    # Memory Cache
    # -------------------------------
    set_installer_cache(software_name, installer_path)
    progress("💾 Installer saved for next time")

    # -------------------------------
    # Profile + Blueprint
    # -------------------------------
    profile_type = classify_profile(software_name)  # runtime / cli / service
    blueprint = PROFILES.get(software_name.lower(), {})

    progress(f"🧠 Detected software profile: {profile_type}")

    # -------------------------------
    # Install Directory Discovery
    # -------------------------------
    install_dir = find_install_dir(software_name)

    if install_dir:
        progress(f"📂 Install directory detected: {install_dir}")
    else:
        progress("⚠ Could not detect install directory")

    # -------------------------------
    # ENV SETUP (Blueprint Driven)
    # -------------------------------
    env_changed = False
    env_vars = blueprint.get("env", {})

    for key, value in env_vars.items():
        if "{INSTALL_DIR}" in value:
            if not install_dir:
                progress(f"⚠ ENV {key} skipped (INSTALL_DIR unknown)")
                continue
            resolved = value.replace("{INSTALL_DIR}", install_dir)
        else:
            resolved = value

        scope = set_system_env(key, resolved, progress)
        progress(f"🌱 ENV configured ({scope}): {key}={resolved}")
        env_changed = True

    # -------------------------------
    # PATH SETUP (CLI + SERVICE TOOLS)
    # -------------------------------
    bin_path = None

    # 1) Blueprint-defined path
    raw_bin = blueprint.get("bin_path")
    if raw_bin and install_dir:
        candidate = raw_bin.replace("{INSTALL_DIR}", install_dir)
        if os.path.exists(candidate):
            bin_path = candidate

    # 2) Standard bin fallback
    if not bin_path and install_dir:
        candidate = os.path.join(install_dir, "bin")
        if os.path.exists(candidate):
            bin_path = candidate

    # Decide if PATH should be added
    should_add_path = profile_type in ("cli", "runtime", "service")

    if should_add_path and bin_path:
        scope = add_to_path_permanent(bin_path, scope="auto")

        if scope == "exists":
            progress(f"ℹ PATH already contains: {bin_path}")
        elif scope in ("user", "system"):
            progress(f"✅ PATH configured ({scope}): {bin_path}")
        else:
            progress("⚠ PATH update failed")

        env_changed = True
    else:
        progress("ℹ PATH not modified")

    # -------------------------------
    # Broadcast Environment Changes
    # -------------------------------
    if env_changed:
        broadcast_env_change()
        progress("📡 Environment changes broadcasted")

    # -------------------------------
    # VERIFICATION (Blueprint First, Fresh Shell)
    # -------------------------------
    verified = False
    verify_cmd = None

    # Blueprint verification command
    if blueprint.get("verify"):
        verify_cmd = blueprint["verify"]

    # Fallbacks
    elif profile_type in ("runtime", "cli"):
        verify_cmd = f"{software_name} --version"

    elif profile_type == "service":
        # Try service tools instead of service name
        verify_cmd = f"{software_name} --help"

    if verify_cmd:
        try:
            result = subprocess.run(
                verify_cmd,
                shell=True,
                capture_output=True,
                text=True
            )

            output = (result.stderr or result.stdout).strip()

            if result.returncode == 0 and output:
                progress("🔍 Verification output:")
                progress(output)
                verified = True
            else:
                progress("⚠ Verification command ran but produced no output")

        except Exception as e:
            progress(f"⚠ Verification failed: {e}")

    # -------------------------------
    # Final Result
    # -------------------------------
    if verified:
        progress("✅ Software verified successfully")
        update_status(software_name, "install", "Success")
        clear_resume_state()
        finish(True)
    else:
        progress("⚠ Software installed but verification incomplete")
        update_status(software_name, "install", "Success (Unverified)")
        clear_resume_state()
        finish(True)




# ===============================
# MAIN ADVANCED INSTALLER
# ===============================
clear_cancel()


def advanced_install(app,software_name, progress_cb=None, update_status=None, done_cb=None):

    def progress(msg):
        if progress_cb:
            progress_cb(msg)
        else:
            print(msg)

    def finish(success, message=""):
        if done_cb:
            done_cb(success, message)
        else:
            print("DONE:", success, message)

    # -------------------------------
    # Init
    # -------------------------------
    init_db()
    os_info = get_os_safe()
    os_name = os_info["os"].lower()

    progress(f"\n--- Installing {software_name} on {os_info['os']} ---")
    if is_cancelled():
        progress("🛑 Cancelled before start")
        finish(False, "Cancelled")
        return

    update_status(software_name, "install", "Started")


    # -------------------------------
    # Resume Check (Production Safe)
    # -------------------------------
    resume = load_resume_state()
    goto_phase_3 = False

    if resume:
        progress("🔄 Resuming previous installation...")
        software_name = resume.get("software", software_name)
        installer_path = resume.get("installer")
        phase = resume.get("phase")

        # 🔥 If Phase 3 was in progress and installer still exists → skip download
        if phase == "PHASE_3" and installer_path and os.path.exists(installer_path):
            progress("🧠 Found existing installer from previous session.")
            progress(f"📦 Using cached installer: {installer_path}")
            goto_phase_3 = True

    # ===============================
    # PHASE FLOW CONTROL
    # ===============================
    if goto_phase_3:
        progress("[Resume] Skipping Phase 1 and Phase 2")
    else:
        # ===============================
        # PHASE 1: STANDARD INSTALL
        # ===============================
        progress("[Phase 1] Checking standard installers...")

        try:
            agent_result = basic_agent.get_installation_command(
                software_name,
                os_info
            )
        except Exception as e:
            progress(f"❌ Agent error: {e}")
            agent_result = None

        if isinstance(agent_result, dict):
            command = agent_result.get("command", "").strip()
            if command:
                progress(f"Agent suggested: {command}")
                exit_code = os.system(command)

                if exit_code == 0:
                    progress("✅ Standard installation successful.")
                    update_status(software_name, "install", "Success (Standard)")
                    finish(True)
                    return
                else:
                    progress("⚠ Standard install failed. Switching to Advanced Mode.")
            else:
                progress("ℹ Software not available via package manager.")
        else:
            progress("⚠ Invalid agent response. Switching to Advanced Mode.")

        # ===============================
        # PHASE 2: ADVANCED MODE (CLEAN)
        # ===============================
        progress("[Phase 2] Advanced installation engaged...")
        if is_cancelled():
            progress("🛑 Cancelled before download")
            finish(False, "Cancelled")
            return

        from core.memorystore import get_installer_cache, set_installer_cache
        


        installer_path = phase_2_find_installer(
            software_name,
            os_name,
            progress,
            get_installer_cache,
            set_installer_cache,
            find_local_installer,
            discover_official_site,
            classify_site,
            get_site_behavior,
            set_site_behavior,
            resolve_installer_link,
            download_via_requests,
            wait_for_manual_download,
            check_safety
        )

        if not installer_path:
            update_status(software_name, "install", "Failed (Advanced)")
            finish(False, "Advanced mode failed")
            return


    # =================================================================================
    # PHASE 3: INSTALL + AUTO-FIX (PROFILE-AWARE)
    # =================================================================================
    from utils.retry_guard import cooldown
    import subprocess

    from tools.profile_classifier import classify_profile
    from core.memorystore import get_installer_cache, set_installer_cache
    from tools.install_profiles import get_profile, build_install_command
    from gui.config_popup import get_user_config
    from tools.env_manager import set_system_env, broadcast_env_change

    progress("[Phase 3] Installing...")
    if is_cancelled():
        progress("🛑 Cancelled before install")
        finish(False, "Cancelled")
        return

    save_resume_state(software_name, "PHASE_3", installer_path)

    # -------------------------------
    # Build install command (Profile-Aware)
    # -------------------------------
    profile = get_profile(software_name)
    user_config = {}

    # If software needs user config (DB, services, etc.)
    if profile and profile.get("needs_config"):
        progress("🧠 This software requires configuration.")
        user_config = get_user_config(
            app,                 # main CTk/Tk window
            software_name,      # software name string
            profile["fields"]  # blueprint fields
        )


    install_cmd = build_install_command(
        software_name,
        installer_path,
        os_name,
        user_config
    )
    # exit_code = detect_and_install(installer_path, silent_cmd=install_cmd)


    progress(f"⚙ Using install command: {install_cmd}")

    # -------------------------------
    # Install + Auto Fix Loop
    # -------------------------------
    for attempt in range(1, 4):
        cooldown(attempt)

        progress(f"⚙ Install attempt {attempt}...")

        # Let Windows elevate the installer itself (UAC popup)
        try:
            if os_name == "windows":
                process = subprocess.Popen(
                    install_cmd,
                    shell=True,
                    creationflags=subprocess.CREATE_NEW_CONSOLE
                )

                # 🔥 Expose process for backend cancel
                if hasattr(app, "process_hook"):
                    app.process_hook({"process": process})

                exit_code = process.wait()

            else:
                process = subprocess.Popen(
                    install_cmd,
                    shell=True
                )

                if hasattr(app, "process_hook"):
                    app.process_hook({"process": process})

                exit_code = process.wait()


        except Exception as e:
            progress(f"❌ Execution error: {e}")
            exit_code = -1

        # -------------------------------
        # SUCCESS PATH
        # -------------------------------
        if exit_code == 0:
            progress("✅ Installation completed.")
            from core.memorystore import set_install_dir

            install_dir = find_install_dir(software_name)
            if install_dir:
                set_install_dir(software_name, install_dir)
                progress(f"🧠 Learned install directory: {install_dir}")
            else:
                progress("⚠ Could not learn install directory")


            post_install_pipeline(
                software_name,
                installer_path,
                progress,
                update_status,
                clear_resume_state,
                finish
            )
            return

        # -------------------------------
        # Known Exit Codes (STOP)
        # -------------------------------
        progress(f"⚠ Install failed (Exit Code: {exit_code})")

        if exit_code in (-80, 1602):
            progress("⚠ Installer requires user interaction or reboot.")
            progress("ℹ Please close any open installer windows or restart system.")
            finish(False, "Installer requires manual action")
            return

        # -------------------------------
        # AI Safe Fix Attempt
        # -------------------------------
        fix = analyze_and_fix(
            f"Installer failed with exit code {exit_code}",
            software_name
        )

        if fix:
            progress("🔧 Applying automatic fix...")
            execute_fix(fix)
        else:
            progress("❌ No fix available.")
            break

    # -------------------------------
    # PHASE 4 FALLBACK TO HUMAN MODE
    # -------------------------------
    progress("🧑 Switching to human-assisted installation mode...")

    from tools.install_watcher import watch_install
    from tools.install_profiles import PROFILES

    # Open installer normally
    os.startfile(installer_path)

    # Wait for user to finish
    verify_cmd = None
    profile = classify_profile(software_name)

   

    blueprint = PROFILES.get(software_name.lower(), {})

    if blueprint.get("verify"):
        verify_cmd = blueprint["verify"]
    elif profile in ("runtime", "cli"):
        verify_cmd = f"{software_name} --version"
    elif profile == "service":
        verify_cmd = f"{software_name} --help"

    display_name = "Java" if software_name.lower() == "jdk" else software_name

    installed = watch_install(
        display_name,
        verify_cmd,
        progress=progress
    )


    if installed:
        progress("✅ User completed installation")
        from core.memorystore import set_install_dir

        install_dir = find_install_dir(software_name)
        if install_dir:
            set_install_dir(software_name, install_dir)
            progress(f"🧠 Learned install directory: {install_dir}")

        post_install_pipeline(
            software_name,
            installer_path,
            progress,
            update_status,
            clear_resume_state,
            finish
        )
        return


    update_status(software_name, "install", "Failed (Human Assisted)")
    clear_resume_state()
    finish(False, "User did not complete install in time")

