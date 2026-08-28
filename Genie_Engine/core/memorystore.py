import json
import os

BASE = os.path.dirname(os.path.dirname(__file__))
CACHE_FILE = os.path.join(BASE, "data", "memorystore.json")

def load_cache():
    if os.path.exists(CACHE_FILE):
        with open(CACHE_FILE, "r") as f:
            return json.load(f)
    return {}

def save_cache(cache):
    os.makedirs("data", exist_ok=True)
    with open(CACHE_FILE, "w") as f:
        json.dump(cache, f, indent=2)

def get_cached(key):
    cache = load_cache()
    return cache.get(key)

def set_cache(key, value):
    cache = load_cache()
    cache[key] = value
    save_cache(cache)
    
def get_site_behavior(domain):
    return get_cached(f"site_behavior::{domain}")


def set_site_behavior(domain, behavior):
    set_cache(f"site_behavior::{domain}", behavior)

def get_installer_cache(name):
    return get_cached(f"installer_path::{name.lower()}")


def set_installer_cache(name, path):
    set_cache(f"installer_path::{name.lower()}", path)

def set_install_dir(software, path):
    key = f"install_dir::{software.lower()}"
    print(f"[MEMORY] Saving {key} = {path}")
    set_cache(key, path)


def get_install_dir(software):
    key = f"install_dir::{software.lower()}"
    value = get_cached(key)
    print(f"[MEMORY] Reading {key} = {value}")
    return value




