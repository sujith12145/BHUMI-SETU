from backend.app.db.models import User, Role, Permission, Organization, Jurisdiction, AuditLog
from backend.app.core.security import hash_password
from datetime import datetime, timezone

# Seed Data for 11 Government Roles & Real Auth Accounts
SEED_USERS = [
    User(
        id="usr-central-01",
        employee_id="EMP-10928",
        username="central_officer",
        email="central@test.local",
        phone="9876543210",
        full_name="Rajesh Kumar Sharma, IAS",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-MoRD-01"
    ),
    User(
        id="usr-state-ap-01",
        employee_id="EMP-20491",
        username="ap_state_admin",
        email="state.ap@test.local",
        phone="9876543211",
        full_name="Dr. K. Srinivas Rao, IAS",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-AP-REVENUE"
    ),
    User(
        id="usr-district-gnt-01",
        employee_id="EMP-30112",
        username="guntur_collector",
        email="district.guntur@test.local",
        phone="9876543212",
        full_name="P. Ananda Bhaskar, IAS",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-GUNTUR-DISTRICT"
    ),
    User(
        id="usr-lao-gnt-01",
        employee_id="EMP-40912",
        username="lao_guntur",
        email="lao.guntur@test.local",
        phone="9876543213",
        full_name="S. Lakshmi Narayana",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-NHAI-AP"
    ),
    User(
        id="usr-revenue-01",
        employee_id="EMP-50821",
        username="revenue_officer",
        email="revenue.guntur@test.local",
        phone="9876543214",
        full_name="M. Subba Rao",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-REVENUE-TADIKONDA"
    ),
    User(
        id="usr-rr-01",
        employee_id="EMP-60192",
        username="rr_officer",
        email="rr.guntur@test.local",
        phone="9876543215",
        full_name="Smt. L. Devi",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-RR-GUNTUR"
    ),
    User(
        id="usr-finance-01",
        employee_id="EMP-70119",
        username="finance_officer",
        email="finance.guntur@test.local",
        phone="9876543216",
        full_name="R. K. Verma",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-TREASURY-GUNTUR"
    ),
    User(
        id="usr-agency-01",
        employee_id="EMP-80491",
        username="project_agency",
        email="agency@test.local",
        phone="9876543217",
        full_name="NHAI Project Director",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-NHAI-RO"
    ),
    User(
        id="usr-field-01",
        employee_id="EMP-90214",
        username="field_officer",
        email="field@test.local",
        phone="9876543218",
        full_name="Suresh Kumar",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-SURVEY-SQUAD"
    ),
    User(
        id="usr-auditor-01",
        employee_id="EMP-00192",
        username="national_auditor",
        email="auditor@test.local",
        phone="9876543219",
        full_name="A. K. Sengupta",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-CAG-INDIA"
    ),
    User(
        id="usr-citizen-01",
        employee_id="CIT-99012",
        username="citizen_user",
        email="citizen@test.local",
        phone="9876543220",
        full_name="Ramesh Chandra",
        password_hash="",
        status="ACTIVE",
        organization_id="ORG-PUBLIC"
    )
]

SEED_ROLES = [
    Role("r-1", "CENTRAL_MINISTRY", "Central Ministry Officer", "National oversight and policy administration"),
    Role("r-2", "STATE_ADMIN", "State Admin", "Statewide project & revenue oversight"),
    Role("r-3", "DISTRICT_AUTHORITY", "District Collector / Authority", "District statutory acquisition head"),
    Role("r-4", "LAO", "Land Acquisition Officer", "Direct project SLA execution & awards"),
    Role("r-5", "REVENUE_OFFICER", "Revenue Officer / Tahsildar", "Land record verification & title scrutiny"),
    Role("r-6", "RR_OFFICER", "R&R Officer", "Resettlement census & entitlement disbursement"),
    Role("r-7", "FINANCE_OFFICER", "Finance Officer", "Compensation disbursement & DBT gateway approval"),
    Role("r-8", "PROJECT_AGENCY", "Project Implementing Agency", "Land requirement submission & milestone tracking"),
    Role("r-9", "FIELD_OFFICER", "Field Inspection Officer", "Ground photo capture & EXIF GPS verification"),
    Role("r-10", "AUDITOR", "Statutory Auditor", "Immutable audit log & compliance verification"),
    Role("r-11", "CITIZEN", "Public Citizen", "Public parcel lookup, notice status & grievance submission")
]

SEED_AUDIT_LOGS = [
    AuditLog(
        id="aud-001",
        actor_id="usr-central-01",
        actor_name="Rajesh Kumar Sharma, IAS",
        action="LOGIN_SUCCESS",
        resource="/auth/login",
        result="SUCCESS",
        ip_address="10.240.12.8",
        metadata={"method": "OAUTH2_PASSWORD_GRANT", "authMode": "REAL"},
        created_at=datetime.now(timezone.utc)
    ),
    AuditLog(
        id="aud-002",
        actor_id="usr-revenue-01",
        actor_name="M. Subba Rao",
        action="VERIFY_PARCEL",
        resource="/api/v1/parcels/AP-GNT-10293-8821",
        result="SUCCESS",
        ip_address="10.240.14.92",
        metadata={"field": "areaAcres", "old": "1.81", "new": "1.45"},
        created_at=datetime.now(timezone.utc)
    )
]
