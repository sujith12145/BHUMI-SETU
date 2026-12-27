from typing import Callable, Optional, Dict, Any
from backend.app.core.security import decode_token
from backend.app.db.seed import SEED_USERS

class HTTPException(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail

def get_current_user(auth_header: Optional[str] = None, cookie_token: Optional[str] = None) -> Dict[str, Any]:
    """
    FastAPI Security Dependency: Validates Bearer token / Cookie, verifies active user status.
    Raises 401 Unauthorized if invalid or expired.
    """
    token = None
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
    elif cookie_token:
        token = cookie_token

    if not token:
        raise HTTPException(status_code=401, detail="Authentication token missing or invalid")

    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token signature invalid or expired. Please log in again.")

    user_id = payload.get("sub")
    found_user = next((u for u in SEED_USERS if u.id == user_id or u.username == user_id), None)
    
    if not found_user:
        raise HTTPException(status_code=401, detail="User associated with token no longer exists")

    if found_user.status != "ACTIVE":
        raise HTTPException(status_code=403, detail=f"User account is {found_user.status}")

    return {
        "id": found_user.id,
        "employee_id": found_user.employee_id,
        "username": found_user.username,
        "email": found_user.email,
        "full_name": found_user.full_name,
        "status": found_user.status,
        "roles": payload.get("roles", ["CENTRAL_MINISTRY"]),
        "permissions": payload.get("permissions", []),
        "jurisdiction": payload.get("jurisdiction", {"level": "NATIONAL", "displayName": "National Jurisdiction"}),
        "auth_mode": "REAL"
    }

def require_role(allowed_roles: list) -> Callable:
    """
    FastAPI RBAC Security Dependency: Requires user to have at least one allowed role.
    Raises 403 Forbidden if unauthorized.
    """
    def dependency(current_user: Dict[str, Any] = None):
        user_roles = current_user.get("roles", []) if current_user else []
        if not any(r in allowed_roles for r in user_roles):
            raise HTTPException(
                status_code=403,
                detail=f"Forbidden: Action requires one of roles {allowed_roles}. User roles: {user_roles}"
            )
        return True
    return dependency

def require_permission(permission_code: str) -> Callable:
    """
    FastAPI Permission Security Dependency: Checks granular permission code.
    Raises 403 Forbidden if unauthorized.
    """
    def dependency(current_user: Dict[str, Any] = None):
        user_perms = current_user.get("permissions", []) if current_user else []
        if permission_code not in user_perms:
            raise HTTPException(
                status_code=403,
                detail=f"Forbidden: Action requires permission '{permission_code}'"
            )
        return True
    return dependency

def require_jurisdiction(target_state: Optional[str] = None, target_district: Optional[str] = None) -> Callable:
    """
    FastAPI Jurisdiction Security Dependency: Restricts access outside officer's jurisdiction.
    Raises 403 Forbidden if resource is outside officer scope.
    """
    def dependency(current_user: Dict[str, Any] = None):
        if not current_user:
            raise HTTPException(status_code=401, detail="Authentication required")
        
        jur = current_user.get("jurisdiction", {})
        level = jur.get("level", "NATIONAL")

        if level == "NATIONAL":
            return True # Central Ministry has nationwide access
        elif level == "STATE" and jur.get("state") == target_state:
            return True
        elif level == "DISTRICT" and jur.get("district") == target_district:
            return True
        elif level == "PUBLIC":
            return True

        raise HTTPException(
            status_code=403,
            detail=f"Forbidden: Jurisdiction scope mismatch ({level} {jur.get('displayName')}) cannot access {target_state}/{target_district}"
        )
    return dependency
