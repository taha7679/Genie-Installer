import customtkinter as ctk

def get_user_config(parent, software, fields):
    result = {}

    popup = ctk.CTkToplevel(parent)
    popup.title(f"{software} Setup")
    popup.geometry("400x300")
    popup.grab_set()  # lock focus

    entries = {}

    for field in fields:
        label = ctk.CTkLabel(popup, text=field["label"])
        label.pack(pady=5)

        entry = ctk.CTkEntry(
            popup,
            show="*" if "password" in field["name"].lower() else ""
        )
        entry.insert(0, field.get("default", ""))
        entry.pack(pady=5)

        entries[field["name"]] = entry

    def submit():
        for key, entry in entries.items():
            result[key] = entry.get()
        popup.destroy()

    btn = ctk.CTkButton(popup, text="Install", command=submit)
    btn.pack(pady=20)

    popup.wait_window()  # wait until closed
    return result
