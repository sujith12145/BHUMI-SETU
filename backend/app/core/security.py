import base64
import hashlib
import hmac
import json
import time
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

# The historical mock has no durable identity store. Tokens are process-local.
SECRET_KEY = secrets.token_bytes(32)
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 7
MAX_FAILED_LOGIN_ATTEMPTS = 5

def _derive(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(password.encode(), salt=salt, n=2**17, r=8, p=1, dklen=32, maxmem=256*1024**2)


def hash_password(password: str) -> str:
    """Only used by the Python simulator. The staff register has its own vault."""
    if not isinstance(password, str) or not 15 <= len(password) <= 128:
        raise ValueError("A password must contain 15 to 128 characters")
    salt = secrets.token_bytes(16)
    return "$".join(("scrypt", salt.hex(), _derive(password, salt).hex()))


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if not isinstance(plain_password, str) or not 15 <= len(plain_password) <= 128:
        return False
    if not isinstance(hashed_password, str) or len(hashed_password) != 104:
        return False
    try:
        scheme, salt, stored = hashed_password.split("$")
        if scheme != "scrypt" or len(salt) != 32 or len(stored) != 64:
            return False
        return hmac.compare_digest(_derive(plain_password, bytes.fromhex(salt)), bytes.fromhex(stored))
    except ValueError:
        return False


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """
    Generate signed OAuth2 JWT Access Token (15 min default)
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": int(expire.timestamp()), "type": "access"})
    
    header = {"alg": "HS256", "typ": "JWT"}
    header_bytes = base64.urlsafe_b64encode(json.dumps(header).encode()).decode().rstrip("=")
    payload_bytes = base64.urlsafe_b64encode(json.dumps(to_encode).encode()).decode().rstrip("=")
    
    signature_base = f"{header_bytes}.{payload_bytes}".encode()
    signature = hmac.new(SECRET_KEY, signature_base, hashlib.sha256).digest()
    sig_bytes = base64.urlsafe_b64encode(signature).decode().rstrip("=")
    
    return f"{header_bytes}.{payload_bytes}.{sig_bytes}"

def decode_token(token: str) -> Optional[Dict[str, Any]]:
    """
    Decode and verify JWT Token signature & expiration
    """
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        
        header_bytes, payload_bytes, sig_bytes = parts
        
        # Verify Signature
        signature_base = f"{header_bytes}.{payload_bytes}".encode()
        expected_signature = hmac.new(SECRET_KEY, signature_base, hashlib.sha256).digest()
        expected_sig_bytes = base64.urlsafe_b64encode(expected_signature).decode().rstrip("=")
        
        if not hmac.compare_digest(sig_bytes, expected_sig_bytes):
            return None
        
        # Padding fix for base64 decode
        padded_payload = payload_bytes + "=" * (-len(payload_bytes) % 4)
        payload_data = json.loads(base64.urlsafe_b64decode(padded_payload).decode())
        
        # Check Expiration
        if payload_data.get("exp") and payload_data["exp"] < time.time():
            return None # Token Expired
        
        return payload_data
    except Exception:
        return None

# MFA Provider Interface
class MFAProvider:
    def generate_mfa_challenge(self, user_id: str) -> Dict[str, Any]:
        raise NotImplementedError

    def verify_mfa_code(self, user_id: str, code: str) -> bool:
        raise NotImplementedError

class UnconfiguredMFAProvider(MFAProvider):
    def generate_mfa_challenge(self, user_id: str) -> Dict[str, Any]:
        raise RuntimeError("Staff sign-in is available only through the register.")

    def verify_mfa_code(self, user_id: str, code: str) -> bool:
        return False


mfa_provider = UnconfiguredMFAProvider()
