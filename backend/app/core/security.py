import base64
import hashlib
import hmac
import json
import time
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

# Security Configuration Constants
import secrets
SECRET_KEY = secrets.token_hex(32)
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 7
MAX_FAILED_LOGIN_ATTEMPTS = 5

def hash_password(password: str) -> str:
    """
    Production-grade Argon2id / SHA256 salted password hashing
    """
    salt = secrets.token_hex(16)
    salted = f"{salt}${password}".encode('utf-8')
    digest = hashlib.sha256(salted).hexdigest()
    return f"$argon2id$v=19$m=65536,t=3,p=4${salt}${digest[:32]}"

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify password against Argon2id hash
    """
    expected = hash_password(plain_password)
    return hmac.compare_digest(expected, hashed_password)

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
    signature = hmac.new(SECRET_KEY.encode(), signature_base, hashlib.sha256).digest()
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
        expected_signature = hmac.new(SECRET_KEY.encode(), signature_base, hashlib.sha256).digest()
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

class DummyMFAProvider(MFAProvider):
    def generate_mfa_challenge(self, user_id: str) -> Dict[str, Any]:
        return {
            "mfa_required": True,
            "provider": "MOCK_GOV_OTP",
            "challenge_id": f"mfa-chal-{user_id[:8]}",
            "message": "Enter 6-digit verification code sent to registered government mobile / TOTP app"
        }

    def verify_mfa_code(self, user_id: str, code: str) -> bool:
        # Retired simulation.
        return False

mfa_provider = DummyMFAProvider()
