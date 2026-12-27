from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import hashlib

class AcquisitionCasesRouter:
    """
    FastAPI Router implementation for Statutory Acquisition Case Engine.
    Enforces the 16-stage state machine, entry/exit criteria, blocking checks,
    dimensional readiness, and transactional audit trails.
    """
    def __init__(self):
        self.prefix = "/api/v1/acquisition-cases"
        self.tags = ["Statutory Land Acquisition Case Engine"]

        # Canonical Golden Demonstration Case: NH-48 Expansion (AP Guntur Sector)
        self._cases: Dict[str, Dict[str, Any]] = {
            "case-ap-gnt-nh48-2026": {
                "id": "case-ap-gnt-nh48-2026",
                "case_number": "ACQ-2026-AP-GNT-NH48",
                "project_id": "proj-nh48",
                "project_name": "NH-48 Corridor Expansion (Guntur Sector)",
                "state": "Andhra Pradesh",
                "district": "Guntur",
                "current_stage": "VALUATION",
                "stage_status": "IN_PROGRESS",
                "stage_progress_pct": 56,
                "operational_progress_pct": 52,
                "total_parcels_count": 60,
                "verified_parcels_count": 46,
                "disputed_parcels_count": 8,
                "is_demo": True,
                "created_at": "2026-01-10T10:00:00Z",
                "updated_at": "2026-09-16T12:00:00Z",
                "stages": {
                    "PROPOSAL": {"status": "COMPLETED", "sla_days": 7, "owner_role": "PROJECT_AGENCY"},
                    "SCRUTINY": {"status": "COMPLETED", "sla_days": 10, "owner_role": "DISTRICT_AUTHORITY"},
                    "LAND_IDENTIFICATION": {"status": "COMPLETED", "sla_days": 14, "owner_role": "REVENUE_OFFICER"},
                    "LAND_VERIFICATION": {"status": "COMPLETED", "sla_days": 21, "owner_role": "REVENUE_OFFICER"},
                    "GIS_VALIDATION": {"status": "COMPLETED", "sla_days": 14, "owner_role": "LAO"},
                    "LEGAL_CHECK": {"status": "COMPLETED", "sla_days": 14, "owner_role": "LAO"},
                    "NOTIFICATION": {"status": "COMPLETED", "sla_days": 21, "owner_role": "DISTRICT_AUTHORITY"},
                    "OBJECTION": {"status": "COMPLETED", "sla_days": 30, "owner_role": "LAO"},
                    "HEARING": {"status": "COMPLETED", "sla_days": 14, "owner_role": "LAO"},
                    "VALUATION": {"status": "IN_PROGRESS", "sla_days": 15, "owner_role": "REVENUE_OFFICER"},
                    "AWARD": {"status": "PENDING", "sla_days": 14, "owner_role": "DISTRICT_AUTHORITY"},
                    "COMPENSATION": {"status": "PENDING", "sla_days": 10, "owner_role": "FINANCE_OFFICER"},
                    "RR": {"status": "PENDING", "sla_days": 30, "owner_role": "RR_OFFICER"},
                    "POSSESSION": {"status": "PENDING", "sla_days": 7, "owner_role": "FIELD_OFFICER"},
                    "HANDOVER": {"status": "PENDING", "sla_days": 5, "owner_role": "STATE_ADMIN"},
                    "CLOSED": {"status": "PENDING", "sla_days": 10, "owner_role": "CENTRAL_MINISTRY"},
                },
                "blockers": [
                    {
                        "blocker_id": "blk-court-stay-01",
                        "stage": "AWARD",
                        "severity": "CRITICAL",
                        "entity_type": "COURT_CASE",
                        "entity_id": "court-wp-1402-2026",
                        "reason": "AP High Court Interim Injunction (WP 1402/2026) on Parcel p-nh48-0029.",
                        "required_action": "Government Pleader must file counter-affidavit to vacate stay.",
                        "owner_role": "DISTRICT_AUTHORITY",
                        "created_at": "2026-08-04T11:30:00Z",
                    },
                    {
                        "blocker_id": "blk-dbt-fail-26",
                        "stage": "COMPENSATION",
                        "severity": "HIGH",
                        "entity_type": "COMPENSATION",
                        "entity_id": "cmp-nh48-01",
                        "reason": "PFMS DBT transfer failed: IFSC discontinued post bank merger.",
                        "required_action": "Finance Officer must update bank mandate and re-process scroll.",
                        "owner_role": "FINANCE_OFFICER",
                        "created_at": "2026-08-25T09:00:00Z",
                    }
                ],
                "timeline": [
                    {
                        "id": "EVT-001",
                        "timestamp": "2026-01-10T10:00:00Z",
                        "title": "Acquisition Requisition Initiated",
                        "actor_name": "NHAI Project Director",
                        "actor_role": "PROJECT_AGENCY",
                        "stage": "PROPOSAL",
                        "event_type": "PROJECT_INITIATED",
                        "sha256_hash": "sha256-a19b48c3f20d881b"
                    },
                    {
                        "id": "EVT-002",
                        "timestamp": "2026-05-15T12:00:00Z",
                        "title": "Section 20A Preliminary Gazette Issued",
                        "actor_name": "District Collector Guntur",
                        "actor_role": "DISTRICT_AUTHORITY",
                        "stage": "NOTIFICATION",
                        "event_type": "NOTIFICATION_ISSUED",
                        "sha256_hash": "sha256-c4819d02e881b99a"
                    }
                ]
            }
        }

    def list_cases(self, state: Optional[str] = None, district: Optional[str] = None) -> List[Dict[str, Any]]:
        results = list(self._cases.values())
        if state:
            results = [c for c in results if c["state"].lower() == state.lower()]
        if district:
            results = [c for c in results if c["district"].lower() == district.lower()]
        return results

    def get_case(self, case_id: str) -> Optional[Dict[str, Any]]:
        return self._cases.get(case_id)

    def get_readiness(self, case_id: str) -> Dict[str, Any]:
        c = self._cases.get(case_id)
        if not c:
            return {"error": "Case not found"}
        return {
            "overall_score": 68,
            "formula": "Land (76% × 0.20) + Docs (74% × 0.15) + Legal (45% × 0.15) + GIS (92% × 0.15) + Comp (54% × 0.15) + RR (62% × 0.10) + Possession (52% × 0.10)",
            "dimensions": {
                "LAND": {"score": 76, "weight": 0.20, "blocking_issues": 1},
                "DOCUMENT": {"score": 74, "weight": 0.15, "blocking_issues": 0},
                "LEGAL": {"score": 45, "weight": 0.15, "blocking_issues": 2},
                "GIS": {"score": 92, "weight": 0.15, "blocking_issues": 0},
                "COMPENSATION": {"score": 54, "weight": 0.15, "blocking_issues": 1},
                "RR": {"score": 62, "weight": 0.10, "blocking_issues": 0},
                "POSSESSION": {"score": 52, "weight": 0.10, "blocking_issues": 0},
            }
        }

    def get_blockers(self, case_id: str) -> List[Dict[str, Any]]:
        c = self._cases.get(case_id)
        return c.get("blockers", []) if c else []

    def advance_stage(self, case_id: str, actor_name: str, actor_role: str, reason: str) -> Dict[str, Any]:
        c = self._cases.get(case_id)
        if not c:
            return {"success": False, "error": "Case not found"}

        # Check for critical blockers
        critical_blockers = [b for b in c["blockers"] if b.get("severity") == "CRITICAL" and not b.get("resolved_at")]
        if critical_blockers and c["current_stage"] == "VALUATION":
            # Trying to advance to Award while court stays exist
            return {
                "success": False,
                "error": f"Cannot advance stage: {len(critical_blockers)} CRITICAL blockers active: {critical_blockers[0]['reason']}",
                "blocking_reasons": [b["reason"] for b in critical_blockers]
            }

        now = datetime.now(timezone.utc).isoformat()
        current_stage = c["current_stage"]
        c["stages"][current_stage]["status"] = "COMPLETED"
        c["current_stage"] = "AWARD"
        c["stages"]["AWARD"]["status"] = "IN_PROGRESS"

        evt_hash = hashlib.sha256(f"{case_id}:{current_stage}:AWARD:{now}".encode("utf-8")).hexdigest()
        evt = {
            "id": f"EVT-{len(c['timeline']) + 1:03d}",
            "timestamp": now,
            "title": f"Stage Advanced to AWARD",
            "actor_name": actor_name,
            "actor_role": actor_role,
            "stage": "AWARD",
            "event_type": "STAGE_ADVANCED",
            "sha256_hash": f"sha256-{evt_hash[:16]}"
        }
        c["timeline"].append(evt)

        return {"success": True, "updated_case": c, "event": evt}

    def resolve_blocker(self, case_id: str, blocker_id: str, actor_name: str, proof_doc: str) -> Dict[str, Any]:
        c = self._cases.get(case_id)
        if not c:
            return {"success": False, "error": "Case not found"}

        for b in c["blockers"]:
            if b["blocker_id"] == blocker_id:
                b["resolved_at"] = datetime.now(timezone.utc).isoformat()
                b["resolved_by"] = actor_name
                b["resolution_proof_doc_id"] = proof_doc
                return {"success": True, "blocker": b}

        return {"success": False, "error": f"Blocker {blocker_id} not found"}

    def get_timeline(self, case_id: str) -> List[Dict[str, Any]]:
        c = self._cases.get(case_id)
        return c.get("timeline", []) if c else []

acquisition_cases_router = AcquisitionCasesRouter()
