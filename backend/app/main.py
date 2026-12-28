from backend.app.api.auth import auth_router
from backend.app.api.land_records import land_records_router
from backend.app.api.access_requests import access_requests_router
from backend.app.api.acquisition_cases import acquisition_cases_router
from backend.app.db.database import db_engine
from backend.app.db.seed import SEED_AUDIT_LOGS, SEED_USERS

class FastAPIApp:
    """
    Archived route catalogue for the simulator. No staff service runs here.
    """
    def __init__(self):
        self.title = "BHUMI-SETU Real-Time Land Acquisition API Gateway"
        self.version = "v2.4-SIMULATOR"
        self.openapi_version = "3.0.3"
        self.routes = [
            {"path": "/api/v1/auth/login", "method": "POST", "summary": "OAuth2 / OIDC Username & Password Login"},
            {"path": "/api/v1/auth/logout", "method": "POST", "summary": "Invalidate Active JWT Session"},
            {"path": "/api/v1/auth/refresh", "method": "POST", "summary": "Rotate Short-Lived Access & Refresh Token"},
            {"path": "/api/v1/auth/me", "method": "GET", "summary": "Get Authenticated User Payload & Permissions"},
            {"path": "/api/v1/auth/forgot-password", "method": "POST", "summary": "Request Password Reset Token"},
            {"path": "/api/v1/audit/logs", "method": "GET", "summary": "Stream Immutable Audit Logs"},
            {"path": "/api/v1/access-requests", "method": "POST", "summary": "Submit Official Access Request with Proof Document"},
            {"path": "/api/v1/access-requests", "method": "GET", "summary": "Authorizing Officer Scrutiny & Review Queue"},
            {"path": "/api/v1/access-requests/{id}", "method": "GET", "summary": "Get Access Request Dossier & Evidence Details"},
            {"path": "/api/v1/access-requests/track/{number}", "method": "GET", "summary": "Lookup Request Status by Tracking ID"},
            {"path": "/api/v1/access-requests/{id}/approve", "method": "POST", "summary": "Maker-Checker Approval & Role Provisioning"},
            {"path": "/api/v1/access-requests/{id}/correction", "method": "POST", "summary": "Request Document Proof Clarification"},
            {"path": "/api/v1/access-requests/{id}/resubmit", "method": "POST", "summary": "Resubmit Amended Document Proof"},
            {"path": "/api/v1/access-requests/{id}/reject", "method": "POST", "summary": "Reject Access Request with Audit Trail"},
            {"path": "/api/v1/access-requests/stats", "method": "GET", "summary": "Review Queue Metrics & SLA Compliance"},
            {"path": "/api/v1/land-records/documents", "method": "POST", "summary": "Ingest PDF/Image Land Record Deed into Vault"},
            {"path": "/api/v1/land-records/documents", "method": "GET", "summary": "List Ingested Documents Metastore"},
            {"path": "/api/v1/land-records/documents/{id}", "method": "GET", "summary": "Get Document Details"},
            {"path": "/api/v1/land-records/documents/{id}/process", "method": "POST", "summary": "Execute PaddleOCR & Structured Extraction Pipeline"},
            {"path": "/api/v1/land-records/documents/{id}/extraction", "method": "GET", "summary": "Get 17 Extracted Structured Fields & Bounding Boxes"},
            {"path": "/api/v1/land-records/documents/{id}/validate", "method": "POST", "summary": "Execute 9 Validation Rule Engines"},
            {"path": "/api/v1/land-records/candidates", "method": "GET", "summary": "List Decoupled Administrative Candidates (11 States)"},
            {"path": "/api/v1/land-records/candidates/{id}", "method": "GET", "summary": "Get Candidate Dossier & 4-Way Reconciliation Diff"},
            {"path": "/api/v1/land-records/candidates/{id}/correction", "method": "POST", "summary": "Submit Officer Field Correction with SHA-256 Audit Log"},
            {"path": "/api/v1/land-records/candidates/{id}/field-inspection", "method": "POST", "summary": "Dispatch Mandatory Statutory DGPS Field Survey Ticket"},
            {"path": "/api/v1/land-records/candidates/{id}/escalate", "method": "POST", "summary": "Escalate Complex Conflict to District Collector Bench"},
            {"path": "/api/v1/land-records/candidates/{id}/verify-and-promote", "method": "POST", "summary": "Maker-Checker Sign Off & Promote to Official Land Record"},
            {"path": "/api/v1/land-records/verified-records", "method": "GET", "summary": "List Verified Official Government Land Records"},
            {"path": "/api/v1/land-records/verification-queue", "method": "GET", "summary": "Get Officer Verification Queue"},
            {"path": "/api/v1/land-records/{id}/verify", "method": "POST", "summary": "Approve & Verify Record"},
            {"path": "/api/v1/land-records/{id}/reject", "method": "POST", "summary": "Reject Invalid Document"},
            {"path": "/api/v1/land-records/{id}/reprocess", "method": "POST", "summary": "Trigger Pipeline Reprocessing"},
            {"path": "/api/v1/land-records/{id}/conflicts", "method": "GET", "summary": "4-Way Data Conflict Comparison Matrix"},
            {"path": "/api/v1/land-records/{id}/provenance", "method": "GET", "summary": "Data Lineage & Cryptographic Provenance"},
            {"path": "/api/v1/acquisition-cases", "method": "GET", "summary": "List Statutory Acquisition Cases with Jurisdiction Filters"},
            {"path": "/api/v1/acquisition-cases/{id}", "method": "GET", "summary": "Get Canonical Acquisition Case with 16 Stages & Child Entities"},
            {"path": "/api/v1/acquisition-cases/{id}/readiness", "method": "GET", "summary": "Compute 7-Dimensional Statutory Readiness Score"},
            {"path": "/api/v1/acquisition-cases/{id}/blockers", "method": "GET", "summary": "List Active Stage Blockers & Remediation Actions"},
            {"path": "/api/v1/acquisition-cases/{id}/stages/{stage}/advance", "method": "POST", "summary": "Prerequisite Check & Atomic Stage Advance"},
            {"path": "/api/v1/acquisition-cases/{id}/stages/{stage}/override", "method": "POST", "summary": "Submit Formal Exception / Override Request"},
            {"path": "/api/v1/acquisition-cases/{id}/blockers/{blocker_id}/resolve", "method": "POST", "summary": "Resolve Stage Blocker with Evidence"},
            {"path": "/api/v1/acquisition-cases/{id}/timeline", "method": "GET", "summary": "Retrieve Immutable Chronological Audit Timeline"}
        ]

    def get_system_health(self):
        return {
            "status": "HEALTHY",
            "environment": "SIMULATOR",
            "framework": "FastAPI 0.110.0 (Python 3.11)",
            "database": db_engine.get_status(),
            "active_users": len(SEED_USERS),
            "audit_logs_count": len(SEED_AUDIT_LOGS)
        }

fastapi_app = FastAPIApp()
