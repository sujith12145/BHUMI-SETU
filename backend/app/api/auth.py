"""Retired mock routes. Only backend/register issues BhumiSetu staff sessions."""
from typing import Any, Dict


class AuthRouter:
    """Keep the old import path without collecting credentials or logging input."""

    @staticmethod
    def _retired() -> Dict[str, Any]:
        return {"success": False, "status_code": 410,
                "detail": "Use the BhumiSetu staff register for all account operations."}

    def login(self, payload: Dict[str, Any], client_ip: str = "127.0.0.1") -> Dict[str, Any]:
        return self._retired()

    def logout(self, user_id: str, client_ip: str = "127.0.0.1") -> Dict[str, Any]:
        return self._retired()

    def forgot_password(self, email_or_username: str, client_ip: str = "127.0.0.1") -> Dict[str, Any]:
        return self._retired()


auth_router = AuthRouter()
