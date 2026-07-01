import hashlib
import os


def hash_password(password: str) -> str:
    """Hash password using SHA256"""
    salt = os.urandom(32)
    pwd_hash = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 100000)
    return (salt + pwd_hash).hex()


def verify_password(password: str, password_hash: str) -> bool:
    """Verify password against hash"""
    try:
        hash_bytes = bytes.fromhex(password_hash)
        salt = hash_bytes[:32]
        stored_hash = hash_bytes[32:]
        pwd_hash = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 100000)
        return pwd_hash == stored_hash
    except Exception:
        return False
