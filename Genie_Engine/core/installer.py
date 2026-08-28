import threading
import os
import signal
import subprocess

def execute_command_in_thread(command, output_callback, on_complete=None):
    process_holder = {}

    # 🚨 HARD SAFETY GUARD (CRITICAL)
    if not command or not command.strip():
        output_callback("\n❌ No installation command provided.")
        if on_complete:
            on_complete(-1)
        return process_holder

    def run():
        try:
            process = subprocess.Popen(
                command,
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if os.name == "nt" else 0
            )
            process_holder["process"] = process

            for line in iter(process.stdout.readline, ""):
                output_callback(line)

            process.stdout.close()
            return_code = process.wait()

            if return_code == 0:
                output_callback("\n✅ Installation completed successfully!")
            else:
                output_callback(f"\n❌ Installation failed with error code: {return_code}")

            if on_complete:
                on_complete(return_code)

        except Exception as e:
            output_callback(f"\n❌ An error occurred: {str(e)}")
            if on_complete:
                on_complete(-1)

    thread = threading.Thread(target=run, daemon=True)
    thread.start()

    return process_holder
