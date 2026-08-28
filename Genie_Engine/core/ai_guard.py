import time

LAST_CALL = 0

def allow_ai_call(min_interval=0.10):
    """
    Prevents calling AI too frequently.
    min_interval = seconds between calls
    """
    global LAST_CALL
    now = time.time()

    if now - LAST_CALL < min_interval:
        return False

    LAST_CALL = now
    return True
