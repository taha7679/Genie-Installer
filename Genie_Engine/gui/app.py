import threading
import customtkinter as ctk
from advanced_main import advanced_install


class AutoGenieApp(ctk.CTk):
    def __init__(self):
        super().__init__()
        self.root = self


        self.title("AutoSoft Genie 🚀🧞 – The AI Auto Installer")
        self.geometry("700x500")
        ctk.set_appearance_mode("dark")
        ctk.set_default_color_theme("blue")

        # Main panel
        self.glass_panel = ctk.CTkFrame(self, corner_radius=30, fg_color="#171a24")
        self.glass_panel.pack(padx=20, pady=24, fill="both", expand=True)

        self.header_label = ctk.CTkLabel(
            self.glass_panel,
            text="AutoSoft Genie\n⚡ Instant AI Software Summoner ⚡",
            font=("Orbitron", 22, "bold"),
            text_color="#00ffd0"
        )
        self.header_label.pack(pady=(20, 8))

        self.entry = ctk.CTkEntry(
            self.glass_panel,
            placeholder_text="e.g., git, vlc, nodejs",
            width=340,
            font=("Roboto Mono", 14, "bold"),
            corner_radius=12
        )
        self.entry.pack(pady=(0, 20))

        self.install_button = ctk.CTkButton(
            self.glass_panel,
            text="🚀 Install",
            command=self.start_installation,
            width=160,
            height=40
        )
        self.install_button.pack(pady=(0, 10))

        self.cancel_button = ctk.CTkButton(
            self.glass_panel,
            text="❌ Cancel",
            state="disabled",
            command=self.cancel_installation,
            width=160,
            height=40
        )
        self.cancel_button.pack(pady=(0, 10))

        self.progress_bar = ctk.CTkProgressBar(self.glass_panel, width=480)
        self.progress_bar.pack(pady=(10, 10))
        self.progress_bar.set(0.0)

        self.log_box = ctk.CTkTextbox(
            self.glass_panel,
            width=610,
            height=200,
            fg_color="#1e2133",
            text_color="#1beeef",
            font=("Roboto Mono", 12)
        )
        self.log_box.pack(pady=(10, 10))
        self.log_box.configure(state="disabled")

        self.install_thread = None
        self.is_running = False

    # ---------------- GUI Helpers ----------------

    def add_log(self, message):
        self.log_box.configure(state="normal")
        self.log_box.insert("end", message)
        self.log_box.see("end")
        self.log_box.configure(state="disabled")

    def update_progress(self, value):
        self.progress_bar.set(value)

    def cancel_installation(self):
        self.add_log("❌ Cancel requested. Please close installer windows if open.\n")
        self.is_running = False
        self.cancel_button.configure(state="disabled")
        self.update_progress(0.0)
    
    

    # ---------------- MAIN ACTION ----------------

    def start_installation(self):
        software_name = self.entry.get().strip()
        if not software_name:
            self.add_log("❌ Please enter a software name.\n")
            return

        self.log_box.configure(state="normal")
        self.log_box.delete("1.0", "end")
        self.log_box.configure(state="disabled")

        self.update_progress(0.0)
        self.cancel_button.configure(state="normal")
        self.is_running = True

        def progress_cb(msg):
            self.add_log(msg + "\n")

        def done_cb(success, message=""):
            if success:
                self.add_log("✅ Installation completed successfully!\n")
                self.update_progress(1.0)
            else:
                self.add_log(f"❌ Installation failed: {message}\n")
                self.update_progress(0.0)

            self.cancel_button.configure(state="disabled")
            self.is_running = False
        # def update_status(software, step, status):
        #     from core.state_manager import update_step
        #     update_step(software, step, status)

        #  ONLY CALL - EVERYTHING ELSE IS IN advanced_main.py
        from core.state_manager import update_step as update_status
        self.install_thread = threading.Thread(
            target=advanced_install,
            args=(
                self,                 # app / UI root
                software_name,      # software name string
                progress_cb,        # progress logger
                update_status,# DB / state updater
                done_cb             # finish callback
            ),
            daemon=True
        )
        self.install_thread.start()
