# utils/system_info.py

import platform

def get_os_info():
    """Returns a dictionary with key system information."""
    return {
        "os": platform.system(),  # e.g., 'Windows', 'Linux', 'Darwin' (for macOS)
        "architecture": platform.machine(),  # e.g., 'AMD64', 'x86_64'
        "version": platform.release() # e.g., '10', '11'
    }

if __name__ == '__main__':
    # Ye check karne ke liye hai ki function sahi kaam kar raha hai ya nahi
    info = get_os_info()
    print(f"Detected System Info: {info}")