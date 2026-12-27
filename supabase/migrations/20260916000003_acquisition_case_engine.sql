-- ============================================================================
-- BHUMI-SETU: SUPABASE POSTGRESQL MIGRATION
-- Migration: 20260916000003_acquisition_case_engine.sql
-- Canonical End-to-End Acquisition Case Engine Schema, FKs, RLS & Audit Tables
-- ============================================================================

-- 1. Acquisition Cases Master Table
CREATE TABLE IF NOT EXISTS public.acquisition_cases (
    id VARCHAR(64) PRIMARY KEY,
    case_number VARCHAR(64) UNIQUE NOT NULL,
    project_id VARCHAR(64) NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    state VARCHAR(64) NOT NULL,
    district VARCHAR(64) NOT NULL,
    current_stage VARCHAR(32) NOT NULL DEFAULT 'PROPOSAL',
    stage_status VARCHAR(32) NOT NULL DEFAULT 'IN_PROGRESS',
    stage_progress_pct INTEGER NOT NULL DEFAULT 0,
    operational_progress_pct INTEGER NOT NULL DEFAULT 0,
    total_parcels_count INTEGER NOT NULL DEFAULT 0,
    verified_parcels_count INTEGER NOT NULL DEFAULT 0,
    disputed_parcels_count INTEGER NOT NULL DEFAULT 0,
    is_demo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_acq_cases_proj ON public.acquisition_cases(project_id);
CREATE INDEX IF NOT EXISTS idx_acq_cases_dist ON public.acquisition_cases(state, district);

-- 2. Stages State Table (16 Statutory Stages)
CREATE TABLE IF NOT EXISTS public.case_stages (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    stage_code VARCHAR(32) NOT NULL,
    order_seq INTEGER NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    owner_role VARCHAR(64) NOT NULL,
    sla_days INTEGER NOT NULL DEFAULT 14,
    started_at TIMESTAMPTZ,
    due_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    decision VARCHAR(64),
    decision_reason TEXT,
    decided_by VARCHAR(128),
    decided_at TIMESTAMPTZ,
    UNIQUE(case_id, stage_code)
);

CREATE INDEX IF NOT EXISTS idx_case_stages_case ON public.case_stages(case_id);

-- 3. Typed Case Blockers Table
CREATE TABLE IF NOT EXISTS public.case_blockers (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    stage_code VARCHAR(32) NOT NULL,
    severity VARCHAR(16) NOT NULL CHECK (severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    entity_type VARCHAR(32) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    reason TEXT NOT NULL,
    required_action TEXT NOT NULL,
    owner_role VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    resolved_by VARCHAR(128),
    resolution_proof_doc_id VARCHAR(64)
);

CREATE INDEX IF NOT EXISTS idx_case_blockers_case ON public.case_blockers(case_id, stage_code);

-- 4. Statutory Gazette Notifications Table
CREATE TABLE IF NOT EXISTS public.statutory_notifications (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    notification_number VARCHAR(128) NOT NULL,
    notification_type VARCHAR(64) NOT NULL,
    issue_date DATE NOT NULL,
    authority VARCHAR(255) NOT NULL,
    affected_parcels_count INTEGER NOT NULL DEFAULT 0,
    document_id VARCHAR(64),
    publication_evidence TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    gazette_url TEXT,
    is_demo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Citizen Objections Table (Quasi-Judicial)
CREATE TABLE IF NOT EXISTS public.objections (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    parcel_id VARCHAR(64) NOT NULL,
    applicant_name VARCHAR(128) NOT NULL,
    contact_masked VARCHAR(32),
    category VARCHAR(64) NOT NULL,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
    hearing_required BOOLEAN NOT NULL DEFAULT false,
    hearing_date TIMESTAMPTZ,
    decision VARCHAR(64),
    decision_reason TEXT,
    decided_by VARCHAR(128),
    decided_at TIMESTAMPTZ,
    data_classification VARCHAR(16) NOT NULL DEFAULT 'INTERNAL',
    is_demo BOOLEAN NOT NULL DEFAULT true
);

-- 6. Hearings Table
CREATE TABLE IF NOT EXISTS public.hearings (
    id VARCHAR(64) PRIMARY KEY,
    objection_id VARCHAR(64) NOT NULL REFERENCES public.objections(id) ON DELETE CASCADE,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    hearing_date TIMESTAMPTZ NOT NULL,
    venue VARCHAR(255) NOT NULL,
    presiding_officer VARCHAR(128) NOT NULL,
    presiding_role VARCHAR(64) NOT NULL,
    minutes_of_hearing TEXT,
    attendance_count INTEGER DEFAULT 0,
    outcome VARCHAR(64) NOT NULL DEFAULT 'PENDING',
    is_demo BOOLEAN NOT NULL DEFAULT true
);

-- 7. Judicial Court Disputes Table
CREATE TABLE IF NOT EXISTS public.court_disputes (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    parcel_id VARCHAR(64) NOT NULL,
    case_number VARCHAR(128) NOT NULL,
    court VARCHAR(255) NOT NULL,
    case_type VARCHAR(64) NOT NULL,
    petitioner VARCHAR(255) NOT NULL,
    respondent VARCHAR(255) NOT NULL,
    filed_date DATE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    stay_order_granted BOOLEAN NOT NULL DEFAULT false,
    stay_order_details TEXT,
    next_hearing_date DATE,
    order_date DATE,
    data_classification VARCHAR(16) NOT NULL DEFAULT 'RESTRICTED',
    is_demo BOOLEAN NOT NULL DEFAULT true
);

-- 8. Collector Awards Table
CREATE TABLE IF NOT EXISTS public.awards (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    award_number VARCHAR(128) UNIQUE NOT NULL,
    parcel_id VARCHAR(64) NOT NULL,
    owner_id VARCHAR(64) NOT NULL,
    owner_name VARCHAR(128) NOT NULL,
    land_valuation_rupees NUMERIC(15,2) NOT NULL,
    structure_valuation_rupees NUMERIC(15,2) NOT NULL DEFAULT 0,
    solatium_percentage NUMERIC(5,2) NOT NULL DEFAULT 100.0,
    solatium_rupees NUMERIC(15,2) NOT NULL,
    additional_interest_rupees NUMERIC(15,2) NOT NULL DEFAULT 0,
    total_award_amount_rupees NUMERIC(15,2) NOT NULL,
    award_date DATE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    approved_by VARCHAR(128),
    is_demo BOOLEAN NOT NULL DEFAULT true
);

-- 9. PFMS Compensation DBT Disbursements Table
CREATE TABLE IF NOT EXISTS public.compensation_disbursements (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    award_id VARCHAR(64) NOT NULL REFERENCES public.awards(id) ON DELETE CASCADE,
    parcel_id VARCHAR(64) NOT NULL,
    owner_id VARCHAR(64) NOT NULL,
    owner_name VARCHAR(128) NOT NULL,
    assessed_amount NUMERIC(15,2) NOT NULL,
    approved_amount NUMERIC(15,2) NOT NULL,
    disbursed_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'ASSESSED',
    assessment_date DATE NOT NULL,
    approval_date DATE,
    payment_initiated_at TIMESTAMPTZ,
    payment_completed_at TIMESTAMPTZ,
    failure_reason TEXT,
    failure_code VARCHAR(64),
    dbt_txn_id VARCHAR(128),
    bank_ref_number VARCHAR(128),
    reconciled_at TIMESTAMPTZ,
    is_simulated_payment BOOLEAN NOT NULL DEFAULT true,
    data_classification VARCHAR(16) NOT NULL DEFAULT 'SENSITIVE',
    is_demo BOOLEAN NOT NULL DEFAULT true
);

-- 10. Rehabilitation & Resettlement (R&R) Records Table
CREATE TABLE IF NOT EXISTS public.rr_records (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    parcel_id VARCHAR(64) NOT NULL,
    family_id VARCHAR(64) NOT NULL,
    head_of_family VARCHAR(128) NOT NULL,
    displacement_type VARCHAR(32) NOT NULL DEFAULT 'ECONOMIC',
    status VARCHAR(32) NOT NULL DEFAULT 'IDENTIFIED',
    housing_plot_allocated BOOLEAN NOT NULL DEFAULT false,
    colony_location VARCHAR(255),
    plot_number VARCHAR(64),
    subsistence_grant_amount NUMERIC(12,2) DEFAULT 0,
    resettlement_allowance_amount NUMERIC(12,2) DEFAULT 0,
    allotment_letter_number VARCHAR(128),
    allotment_date DATE,
    completed_date DATE,
    data_classification VARCHAR(16) NOT NULL DEFAULT 'INTERNAL',
    is_demo BOOLEAN NOT NULL DEFAULT true
);

-- 11. Possession & Field Records Table
CREATE TABLE IF NOT EXISTS public.possession_records (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    parcel_id VARCHAR(64) NOT NULL,
    possession_date DATE NOT NULL,
    officer VARCHAR(128) NOT NULL,
    latitude NUMERIC(10,6) NOT NULL,
    longitude NUMERIC(10,6) NOT NULL,
    photos_json JSONB DEFAULT '[]'::jsonb,
    document_id VARCHAR(64),
    remarks TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
    verified_by VARCHAR(128),
    verified_at TIMESTAMPTZ,
    is_demo BOOLEAN NOT NULL DEFAULT true
);

-- 12. Workflow Exception Overrides Table
CREATE TABLE IF NOT EXISTS public.workflow_overrides (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    stage_code VARCHAR(32) NOT NULL,
    blocker_id VARCHAR(64) NOT NULL,
    reason TEXT NOT NULL,
    evidence_document_id VARCHAR(64) NOT NULL,
    requested_by VARCHAR(128) NOT NULL,
    requested_role VARCHAR(64) NOT NULL,
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    approver_role VARCHAR(64) NOT NULL,
    approved_by VARCHAR(128),
    approved_at TIMESTAMPTZ,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING_APPROVAL',
    rejection_reason TEXT
);

-- 13. Case Chained Audit Trail Table
CREATE TABLE IF NOT EXISTS public.case_audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    case_id VARCHAR(64) NOT NULL REFERENCES public.acquisition_cases(id) ON DELETE CASCADE,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    actor_name VARCHAR(128) NOT NULL,
    actor_role VARCHAR(64) NOT NULL,
    stage VARCHAR(32) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    evidence_doc_id VARCHAR(64),
    is_demo BOOLEAN NOT NULL DEFAULT true,
    sha256_hash VARCHAR(128) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_case_audit_case ON public.case_audit_logs(case_id, timestamp DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.acquisition_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_blockers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statutory_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.objections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hearings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.court_disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compensation_disbursements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rr_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.possession_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. Public / Citizen: Can view only PUBLIC gazette notifications and non-sensitive cases
CREATE POLICY p_cases_public_select ON public.acquisition_cases
    FOR SELECT TO public
    USING (true);

CREATE POLICY p_notif_public_select ON public.statutory_notifications
    FOR SELECT TO public
    USING (status = 'PUBLISHED');

-- 2. Sensitive Compensation and Personal Data: Officers only (Citizen denied)
CREATE POLICY p_compensation_officer_select ON public.compensation_disbursements
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'role' IN ('CENTRAL_MINISTRY', 'STATE_ADMIN', 'DISTRICT_AUTHORITY', 'LAO', 'FINANCE_OFFICER', 'AUDITOR'));

CREATE POLICY p_court_cases_officer_select ON public.court_disputes
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'role' IN ('CENTRAL_MINISTRY', 'STATE_ADMIN', 'DISTRICT_AUTHORITY', 'LAO', 'AUDITOR'));

CREATE POLICY p_audit_officer_select ON public.case_audit_logs
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'role' IN ('CENTRAL_MINISTRY', 'STATE_ADMIN', 'DISTRICT_AUTHORITY', 'LAO', 'AUDITOR'));
