from datetime import datetime, timezone
from typing import Optional, List, Dict, Any

class User:
    def __init__(
        self,
        id: str,
        employee_id: str,
        username: str,
        email: str,
        phone: str,
        full_name: str,
        password_hash: str,
        status: str = "ACTIVE", # ACTIVE, LOCKED, DISABLED
        organization_id: str = "ORG-MoRD-01",
        failed_login_attempts: int = 0,
        locked_until: Optional[datetime] = None,
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None,
        last_login_at: Optional[datetime] = None
    ):
        self.id = id
        self.employee_id = employee_id
        self.username = username
        self.email = email
        self.phone = phone
        self.full_name = full_name
        self.password_hash = password_hash
        self.status = status
        self.organization_id = organization_id
        self.failed_login_attempts = failed_login_attempts
        self.locked_until = locked_until
        self.created_at = created_at or datetime.now(timezone.utc)
        self.updated_at = updated_at or datetime.now(timezone.utc)
        self.last_login_at = last_login_at

    def to_dict(self, mask_pii: bool = True) -> Dict[str, Any]:
        return {
            "id": self.id,
            "employee_id": self.employee_id,
            "username": self.username,
            "email": self.email if not mask_pii else f"{self.email[:3]}***@{self.email.split('@')[1]}",
            "phone": self.phone if not mask_pii else f"+91-*****{self.phone[-4:]}",
            "full_name": self.full_name,
            "status": self.status,
            "organization_id": self.organization_id,
            "failed_login_attempts": self.failed_login_attempts,
            "created_at": self.created_at.isoformat(),
            "last_login_at": self.last_login_at.isoformat() if self.last_login_at else None
        }

class Role:
    def __init__(self, id: str, code: str, name: str, description: str):
        self.id = id
        self.code = code
        self.name = name
        self.description = description

class Permission:
    def __init__(self, id: str, code: str, name: str, category: str):
        self.id = id
        self.code = code
        self.name = name
        self.category = category

class UserRole:
    def __init__(self, user_id: str, role_id: str):
        self.user_id = user_id
        self.role_id = role_id

class Organization:
    def __init__(self, id: str, code: str, name: str, org_type: str):
        self.id = id
        self.code = code
        self.name = name
        self.org_type = org_type

class Jurisdiction:
    def __init__(self, id: str, level: str, state: Optional[str], district: Optional[str], display_name: str):
        self.id = id
        self.level = level # NATIONAL, STATE, DISTRICT, PROJECT, PUBLIC
        self.state = state
        self.district = district
        self.display_name = display_name

class UserJurisdiction:
    def __init__(self, user_id: str, jurisdiction_id: str):
        self.user_id = user_id
        self.jurisdiction_id = jurisdiction_id

class Session:
    def __init__(
        self,
        id: str,
        user_id: str,
        refresh_token_hash: str,
        ip_address: str,
        user_agent: str,
        is_revoked: bool = False,
        expires_at: Optional[datetime] = None,
        created_at: Optional[datetime] = None
    ):
        self.id = id
        self.user_id = user_id
        self.refresh_token_hash = refresh_token_hash
        self.ip_address = ip_address
        self.user_agent = user_agent
        self.is_revoked = is_revoked
        self.expires_at = expires_at or datetime.now(timezone.utc)
        self.created_at = created_at or datetime.now(timezone.utc)

class AuditLog:
    def __init__(
        self,
        id: str,
        actor_id: str,
        actor_name: str,
        action: str,
        resource: str,
        result: str, # SUCCESS, FAILURE, DENIED
        ip_address: str,
        metadata: Optional[Dict[str, Any]] = None,
        created_at: Optional[datetime] = None
    ):
        self.id = id
        self.actor_id = actor_id
        self.actor_name = actor_name
        self.action = action
        self.resource = resource
        self.result = result
        self.ip_address = ip_address
        self.metadata = metadata or {}
        self.created_at = created_at or datetime.now(timezone.utc)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "actor_id": self.actor_id,
            "actor_name": self.actor_name,
            "action": self.action,
            "resource": self.resource,
            "result": self.result,
            "ip_address": self.ip_address,
            "metadata": self.metadata,
            "timestamp": self.created_at.isoformat()
        }

class LandRecordCandidateModel:
    """
    BHUMI-SETU Land Record Candidate Administrative Model (11 States)
    """
    def __init__(
        self,
        id: str,
        document_id: str,
        status: str, # CANDIDATE_CREATED, NORMALIZED, CONFLICT_DETECTED, PENDING_FIELD_INSPECTION, PROMOTED_TO_OFFICIAL_RECORD, etc.
        survey_number: str,
        area_acres: float,
        owner_name: str,
        co_owners: Optional[List[str]] = None,
        village: str = "Tadikonda",
        district: str = "Guntur",
        state: str = "Andhra Pradesh",
        confidence_score: float = 81.0,
        ulpin: Optional[str] = None,
        field_inspection_required: bool = False,
        field_inspection_ticket_id: Optional[str] = None,
        escalated_to_collector: bool = False,
        created_at: Optional[datetime] = None
    ):
        self.id = id
        self.document_id = document_id
        self.status = status
        self.survey_number = survey_number
        self.area_acres = area_acres
        self.owner_name = owner_name
        self.co_owners = co_owners or []
        self.village = village
        self.district = district
        self.state = state
        self.confidence_score = confidence_score
        self.ulpin = ulpin
        self.field_inspection_required = field_inspection_required
        self.field_inspection_ticket_id = field_inspection_ticket_id
        self.escalated_to_collector = escalated_to_collector
        self.created_at = created_at or datetime.now(timezone.utc)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "document_id": self.document_id,
            "status": self.status,
            "survey_number": self.survey_number,
            "area_acres": self.area_acres,
            "owner_name": self.owner_name,
            "co_owners": self.co_owners,
            "village": self.village,
            "district": self.district,
            "state": self.state,
            "confidence_score": self.confidence_score,
            "ulpin": self.ulpin,
            "field_inspection_required": self.field_inspection_required,
            "field_inspection_ticket_id": self.field_inspection_ticket_id,
            "escalated_to_collector": self.escalated_to_collector,
            "created_at": self.created_at.isoformat()
        }

class VerifiedLandRecordModel:
    """
    Official Verified Government Land Record Model
    """
    def __init__(
        self,
        id: str,
        candidate_id: str,
        document_id: str,
        ulpin: str,
        survey_number: str,
        area_acres: float,
        primary_owner: str,
        village: str,
        district: str,
        verified_by: str,
        audit_block_id: str,
        promoted_at: Optional[datetime] = None
    ):
        self.id = id
        self.candidate_id = candidate_id
        self.document_id = document_id
        self.ulpin = ulpin
        self.survey_number = survey_number
        self.area_acres = area_acres
        self.primary_owner = primary_owner
        self.village = village
        self.district = district
        self.verified_by = verified_by
        self.audit_block_id = audit_block_id
        self.promoted_at = promoted_at or datetime.now(timezone.utc)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "candidate_id": self.candidate_id,
            "document_id": self.document_id,
            "ulpin": self.ulpin,
            "survey_number": self.survey_number,
            "area_acres": self.area_acres,
            "primary_owner": self.primary_owner,
            "village": self.village,
            "district": self.district,
            "verified_by": self.verified_by,
            "audit_block_id": self.audit_block_id,
            "promoted_at": self.promoted_at.isoformat()
        }

class CrossSystemConflictModel:
    """
    4-Way Cross-Source Reconciliation Conflict Model
    """
    def __init__(
        self,
        id: str,
        candidate_id: str,
        field_name: str,
        document_value: str,
        ror_value: str,
        gis_value: str,
        project_twin_value: str,
        discrepancy_pct: float,
        statutory_threshold_exceeded: bool,
        recommended_action: str
    ):
        self.id = id
        self.candidate_id = candidate_id
        self.field_name = field_name
        self.document_value = document_value
        self.ror_value = ror_value
        self.gis_value = gis_value
        self.project_twin_value = project_twin_value
        self.discrepancy_pct = discrepancy_pct
        self.statutory_threshold_exceeded = statutory_threshold_exceeded
        self.recommended_action = recommended_action

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "candidate_id": self.candidate_id,
            "field_name": self.field_name,
            "document_value": self.document_value,
            "ror_value": self.ror_value,
            "gis_value": self.gis_value,
            "project_twin_value": self.project_twin_value,
            "discrepancy_pct": self.discrepancy_pct,
            "statutory_threshold_exceeded": self.statutory_threshold_exceeded,
            "recommended_action": self.recommended_action
        }

class IdentityDocumentModel:
    """
    Identity and Employment Proof Model in Private Storage
    """
    def __init__(
        self,
        id: str,
        access_request_id: str,
        document_type: str,
        document_number_masked: str,
        storage_path: str,
        file_name: str,
        file_size_bytes: int,
        file_hash: str,
        mime_type: str = "application/pdf",
        issuing_authority: str = "Govt of Andhra Pradesh",
        verification_status: str = "DEMONSTRATION_ONLY",
        is_demo: bool = True
    ):
        self.id = id
        self.access_request_id = access_request_id
        self.document_type = document_type
        self.document_number_masked = document_number_masked
        self.storage_path = storage_path
        self.file_name = file_name
        self.file_size_bytes = file_size_bytes
        self.file_hash = file_hash
        self.mime_type = mime_type
        self.issuing_authority = issuing_authority
        self.verification_status = verification_status
        self.is_demo = is_demo

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "access_request_id": self.access_request_id,
            "document_type": self.document_type,
            "document_number_masked": self.document_number_masked,
            "storage_path": self.storage_path,
            "file_name": self.file_name,
            "file_size_bytes": self.file_size_bytes,
            "file_hash": self.file_hash,
            "verification_status": self.verification_status,
            "is_demo": self.is_demo
        }

class AccessRequestModel:
    """
    Government Officer Access Request & Identity Verification Model
    """
    def __init__(
        self,
        id: str,
        request_number: str,
        employee_id: str,
        full_name: str,
        email: str,
        phone: str,
        designation: str,
        department: str,
        organization_name: str,
        requested_role: str,
        requested_jurisdiction_level: str,
        requested_state: str,
        requested_district: str,
        reason: str,
        status: str = "UNDER_REVIEW",
        assigned_reviewer_role: str = "DISTRICT_AUTHORITY",
        is_demo: bool = True
    ):
        self.id = id
        self.request_number = request_number
        self.employee_id = employee_id
        self.full_name = full_name
        self.email = email
        self.phone = phone
        self.designation = designation
        self.department = department
        self.organization_name = organization_name
        self.requested_role = requested_role
        self.requested_jurisdiction_level = requested_jurisdiction_level
        self.requested_state = requested_state
        self.requested_district = requested_district
        self.reason = reason
        self.status = status
        self.assigned_reviewer_role = assigned_reviewer_role
        self.is_demo = is_demo

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "request_number": self.request_number,
            "employee_id": self.employee_id,
            "full_name": self.full_name,
            "email": self.email,
            "phone": self.phone,
            "designation": self.designation,
            "department": self.department,
            "organization_name": self.organization_name,
            "requested_role": self.requested_role,
            "requested_jurisdiction_level": self.requested_jurisdiction_level,
            "requested_state": self.requested_state,
            "requested_district": self.requested_district,
            "reason": self.reason,
            "status": self.status,
            "assigned_reviewer_role": self.assigned_reviewer_role,
            "is_demo": self.is_demo
        }

class ApprovalRuleModel:
    """
    Maker-Checker Routing Rule Matrix
    """
    def __init__(
        self,
        requested_role: str,
        jurisdiction_level: str,
        approver_role: str,
        requires_two_step: bool = False,
        description: str = ""
    ):
        self.requested_role = requested_role
        self.jurisdiction_level = jurisdiction_level
        self.approver_role = approver_role
        self.requires_two_step = requires_two_step
        self.description = description

    def to_dict(self) -> Dict[str, Any]:
        return {
            "requested_role": self.requested_role,
            "jurisdiction_level": self.jurisdiction_level,
            "approver_role": self.approver_role,
            "requires_two_step": self.requires_two_step,
            "description": self.description
        }

