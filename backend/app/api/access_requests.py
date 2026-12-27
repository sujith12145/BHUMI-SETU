from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import hashlib

class AccessRequestsRouter:
    """
    FastAPI Router implementation for Government Officer Access Requests & Identity Verification
    Simulating Supabase RLS, Maker-Checker authorization, and cryptographic audit logging.
    """
    def __init__(self):
        self.prefix = "/api/v1/access-requests"
        self.tags = ["Officer Access Requests & RBAC Provisioning"]
        self._requests: Dict[str, Dict[str, Any]] = {
            "REQ-GNT-FLD-001": {
                "id": "REQ-GNT-FLD-001",
                "request_number": "BRQ-2026-000127",
                "employee_id": "DEMO-AP-GNT-FLD-NEW-001",
                "full_name": "Arjun Reddy",
                "email": "arjun.reddy.field@ap.gov.in",
                "phone": "+91-9440188219",
                "designation": "Senior Cadastral Field Surveyor",
                "department": "Survey & Land Records Cadastral Wing",
                "organization_name": "Survey & Land Records Cadastral Wing, Guntur",
                "requested_role": "FIELD_OFFICER",
                "requested_jurisdiction_level": "DISTRICT",
                "requested_state": "Andhra Pradesh",
                "requested_district": "Guntur",
                "requested_tehsil": "Tadikonda",
                "reason": "Mandatory deployment to NH-48 6-Lane Expansion Corridor for physical spot boundary DGPS surveying.",
                "status": "UNDER_REVIEW",
                "submitted_at": "16 Sep 2026, 11:30 IST",
                "assigned_reviewer_role": "DISTRICT_AUTHORITY",
                "is_demo": True,
                "documents": [
                    {
                        "id": "DOC-PROOF-001",
                        "document_type": "EMPLOYEE_ID",
                        "file_name": "Arjun_Reddy_Official_ID.pdf",
                        "file_size_bytes": 1048576,
                        "file_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                        "verification_status": "DEMONSTRATION_ONLY",
                        "storage_path": "identity-proofs/2026/BRQ-2026-000127/Arjun_Reddy_Official_ID.pdf",
                        "is_demo": True
                    }
                ],
                "events": [
                    {
                        "id": "EVT-001",
                        "event_type": "ACCESS_REQUEST_CREATED",
                        "actor_name": "Arjun Reddy",
                        "actor_role": "APPLICANT",
                        "new_status": "ACCESS_REQUESTED",
                        "timestamp": "16 Sep 2026, 11:30 IST"
                    },
                    {
                        "id": "EVT-002",
                        "event_type": "ACCESS_REQUEST_ASSIGNED",
                        "actor_name": "Routing Engine",
                        "actor_role": "SYSTEM_DAEMON",
                        "new_status": "UNDER_REVIEW",
                        "timestamp": "16 Sep 2026, 11:31 IST"
                    }
                ]
            },
            "REQ-GNT-FIN-002": {
                "id": "REQ-GNT-FIN-002",
                "request_number": "BRQ-2026-000128",
                "employee_id": "DEMO-AP-GNT-FIN-001",
                "full_name": "Vikram Singh",
                "email": "vikram.singh.fin@ap.gov.in",
                "phone": "+91-9848022114",
                "designation": "Senior Accounts Officer",
                "department": "District Treasury & Financial Services",
                "organization_name": "District Treasury & Financial Services, Guntur",
                "requested_role": "FINANCE_OFFICER",
                "requested_jurisdiction_level": "DISTRICT",
                "requested_state": "Andhra Pradesh",
                "requested_district": "Guntur",
                "requested_tehsil": "Guntur Urban",
                "reason": "Statutory mandate for DBT disbursement verification under RFCTLARR Act 2013 Section 31(1).",
                "status": "CORRECTION_REQUIRED",
                "submitted_at": "15 Sep 2026, 14:15 IST",
                "assigned_reviewer_role": "DISTRICT_AUTHORITY",
                "reviewer_comments": "Authorization document required. Upload formal appointment letter signed by DTO.",
                "is_demo": True,
                "documents": [
                    {
                        "id": "DOC-PROOF-002",
                        "document_type": "EMPLOYEE_ID",
                        "file_name": "Vikram_Singh_ID_Card.pdf",
                        "file_size_bytes": 1258291,
                        "file_hash": "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0",
                        "verification_status": "CORRECTION_FLAGGED",
                        "storage_path": "identity-proofs/2026/BRQ-2026-000128/Vikram_Singh_ID_Card.pdf",
                        "is_demo": True
                    }
                ],
                "events": [
                    {
                        "id": "EVT-003",
                        "event_type": "ACCESS_REQUEST_CORRECTION_REQUESTED",
                        "actor_name": "Rajesh Kumar, IAS",
                        "actor_role": "DISTRICT_AUTHORITY",
                        "new_status": "CORRECTION_REQUIRED",
                        "timestamp": "15 Sep 2026, 17:00 IST"
                    }
                ]
            },
            "REQ-VJA-REV-003": {
                "id": "REQ-VJA-REV-003",
                "request_number": "BRQ-2026-000129",
                "employee_id": "DEMO-AP-VJA-REV-001",
                "full_name": "Suresh Rao",
                "email": "suresh.rao.vja@ap.gov.in",
                "phone": "+91-9440177112",
                "designation": "Mandal Revenue Officer (Vijayawada Urban)",
                "department": "Revenue Department",
                "organization_name": "Department of Revenue AP (Vijayawada Division)",
                "requested_role": "REVENUE_OFFICER",
                "requested_jurisdiction_level": "DISTRICT",
                "requested_state": "Andhra Pradesh",
                "requested_district": "Krishna",
                "requested_tehsil": "Vijayawada Urban",
                "reason": "Official title scrutiny and survey verification for NH-16 connecting bypass corridor.",
                "status": "UNDER_REVIEW",
                "submitted_at": "16 Sep 2026, 09:45 IST",
                "assigned_reviewer_role": "DISTRICT_AUTHORITY",
                "is_demo": True,
                "documents": [
                    {
                        "id": "DOC-PROOF-004",
                        "document_type": "EMPLOYEE_ID",
                        "file_name": "Suresh_Rao_ID.pdf",
                        "file_size_bytes": 780192,
                        "file_hash": "9b7c81d29e4b1a8f9024c6731e8b249a5b914ca495991b7852b85527ae41e469",
                        "verification_status": "DEMONSTRATION_ONLY",
                        "storage_path": "identity-proofs/2026/BRQ-2026-000129/Suresh_Rao_ID.pdf",
                        "is_demo": True
                    }
                ],
                "events": []
            }
        }

    def list_requests(
        self,
        status: Optional[str] = None,
        role: Optional[str] = None,
        district: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        results = list(self._requests.values())
        if status and status != "ALL":
            results = [r for r in results if r["status"] == status]
        if role and role != "ALL":
            results = [r for r in results if r["requested_role"] == role]
        if district and district != "ALL":
            results = [r for r in results if r["requested_district"] == district]
        return results

    def get_request(self, request_id: str) -> Optional[Dict[str, Any]]:
        return self._requests.get(request_id)

    def track_by_number(self, request_number: str) -> Optional[Dict[str, Any]]:
        for r in self._requests.values():
            if r["request_number"] == request_number or r["employee_id"].upper() == request_number.upper():
                return r
        return None

    def approve_request(
        self,
        request_id: str,
        reviewer_name: str,
        reviewer_role: str,
        reviewer_district: Optional[str] = None,
        comments: Optional[str] = None
    ) -> Dict[str, Any]:
        req = self._requests.get(request_id)
        if not req:
            return {"success": False, "error": f"Request {request_id} not found", "status_code": 404}

        # 1. Separation of duties
        if req["email"].lower() == reviewer_name.lower():
            return {
                "success": False,
                "error": "Separation of Duties Violation: Reviewer cannot approve own access request.",
                "status_code": 403
            }

        # 2. Jurisdiction enforcement
        if reviewer_role == "DISTRICT_AUTHORITY" and reviewer_district:
            if reviewer_district.lower() != req["requested_district"].lower():
                return {
                    "success": False,
                    "error": f"403 Forbidden: Jurisdiction Mismatch. Reviewer authorized for '{reviewer_district}', request is for '{req['requested_district']}'.",
                    "status_code": 403
                }

        req["status"] = "ACTIVATED"
        req["reviewed_by"] = reviewer_name
        req["reviewer_comments"] = comments or "Approved based on verified service identity."
        
        # Log event
        evt_hash = hashlib.sha256(f"{request_id}-{reviewer_name}-ACTIVATED".encode()).hexdigest()
        req["events"].append({
            "id": f"EVT-{len(req['events'])+1}",
            "event_type": "ACCESS_REQUEST_APPROVED",
            "actor_name": reviewer_name,
            "actor_role": reviewer_role,
            "new_status": "ACTIVATED",
            "comments": req["reviewer_comments"],
            "sha256_audit_hash": evt_hash,
            "timestamp": datetime.now(timezone.utc).isoformat()
        })

        return {"success": True, "request": req, "status_code": 200}

    def request_correction(
        self,
        request_id: str,
        reviewer_name: str,
        reviewer_role: str,
        correction_notes: str
    ) -> Dict[str, Any]:
        req = self._requests.get(request_id)
        if not req:
            return {"success": False, "error": "Request not found", "status_code": 404}

        req["status"] = "CORRECTION_REQUIRED"
        req["reviewer_comments"] = correction_notes
        req["events"].append({
            "id": f"EVT-{len(req['events'])+1}",
            "event_type": "ACCESS_REQUEST_CORRECTION_REQUESTED",
            "actor_name": reviewer_name,
            "actor_role": reviewer_role,
            "new_status": "CORRECTION_REQUIRED",
            "comments": correction_notes,
            "timestamp": datetime.now(timezone.utc).isoformat()
        })
        return {"success": True, "request": req, "status_code": 200}

    def reject_request(
        self,
        request_id: str,
        reviewer_name: str,
        reviewer_role: str,
        reason: str,
        category: str = "UNVERIFIABLE"
    ) -> Dict[str, Any]:
        req = self._requests.get(request_id)
        if not req:
            return {"success": False, "error": "Request not found", "status_code": 404}

        req["status"] = "REJECTED"
        req["reviewer_comments"] = f"[{category}] {reason}"
        req["events"].append({
            "id": f"EVT-{len(req['events'])+1}",
            "event_type": "ACCESS_REQUEST_REJECTED",
            "actor_name": reviewer_name,
            "actor_role": reviewer_role,
            "new_status": "REJECTED",
            "comments": req["reviewer_comments"],
            "timestamp": datetime.now(timezone.utc).isoformat()
        })
        return {"success": True, "request": req, "status_code": 200}

    def get_stats(self) -> Dict[str, Any]:
        reqs = list(self._requests.values())
        return {
            "total_requests": len(reqs),
            "under_review": len([r for r in reqs if r["status"] == "UNDER_REVIEW"]),
            "correction_required": len([r for r in reqs if r["status"] == "CORRECTION_REQUIRED"]),
            "approved": len([r for r in reqs if r["status"] in ("APPROVED", "ACTIVATED")]),
            "rejected": len([r for r in reqs if r["status"] == "REJECTED"]),
            "average_turnaround_hours": 18.5
        }

access_requests_router = AccessRequestsRouter()
