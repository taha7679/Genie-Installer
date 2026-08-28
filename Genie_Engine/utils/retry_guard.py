import time

def cooldown(attempt, base=2):
    """
    Exponential backoff with cap
    """
    delay = min(base ** attempt, 30)
    time.sleep(delay)
