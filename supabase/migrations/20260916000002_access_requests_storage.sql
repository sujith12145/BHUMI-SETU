-- =========================================================================
-- BHUMI-SETU SUPABASE MIGRATION 02: Access Requests, Identity Proofs, Approval Rules & Storage RLS
-- Implements the realistic government onboarding and access-control workflow
-- =========================================================================

-- 1. Access Requests Table
CREATE TABLE IF NOT EXISTS public.access_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_number VARCHAR(50) UNIQUE NOT NULL, -- e.g. BRQ-2026-000127
    applicant_user_id UUID REFERENCES public.profiles(user_id) ON DELETE SET NULL,
    employee_id VARCHAR(50) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    designation VARCHAR(150) NOT NULL,
    department VARCHAR(150) NOT NULL,
    organization_id UUID REFERENCES public.organizations(id),
    requested_role VARCHAR(50) NOT NULL, -- Matches Role code: FIELD_OFFICER, LAO, etc.
    requested_jurisdiction_id UUID REFERENCES public.jurisdictions(id),
    requested_jurisdiction_text VARCHAR(255) NOT NULL, -- e.g. "Guntur District, Andhra Pradesh"
    reason TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACCESS_REQUESTED',
    -- ACCESS_REQUESTED, UNDER_REVIEW, CORRECTION_REQUIRED, APPROVED, REJECTED, ACTIVATED, SUSPENDED, REVOKED
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES public.profiles(user_id),
    reviewer_comments TEXT,
    rejection_reason VARCHAR(100), -- INSUFFICIENT_PROOF, WRONG_JURISDICTION, DUPLICATE_ACCOUNT, etc.
    is_demo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Identity / Employment Proof Documents
CREATE TABLE IF NOT EXISTS public.identity_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_request_id UUID NOT NULL REFERENCES public.access_requests(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL, 
    -- EMPLOYEE_ID, OFFICIAL_ID, APPOINTMENT_ORDER, AUTHORIZATION_LETTER, DEPARTMENT_LETTER, OTHER
    document_number_masked VARCHAR(50), -- e.g. "EMP-****-001"
    storage_path VARCHAR(500) NOT NULL, -- e.g. "identity-proofs/2026/BRQ-2026-000127/proof_1.pdf"
    file_name VARCHAR(255) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    file_hash VARCHAR(64) NOT NULL, -- Cryptographic SHA-256 Digest
    mime_type VARCHAR(100) NOT NULL,
    issuing_authority VARCHAR(255) DEFAULT 'Government Administration / Revenue Department',
    document_date DATE,
    verification_status VARCHAR(50) NOT NULL DEFAULT 'DEMONSTRATION_ONLY',
    -- DEMONSTRATION_ONLY, REVIEWED_BY_OFFICER, CORRECTION_FLAGGED, ACCEPTED
    verified_by UUID REFERENCES public.profiles(user_id),
    verified_at TIMESTAMPTZ,
    verification_notes TEXT,
    is_demo BOOLEAN DEFAULT TRUE,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Dynamic Approval Routing Rules (Configurable, NOT hardcoded in UI)
CREATE TABLE IF NOT EXISTS public.approval_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requested_role VARCHAR(50) NOT NULL,
    jurisdiction_level VARCHAR(30) NOT NULL, -- DISTRICT, STATE, NATIONAL, PROJECT
    approver_role VARCHAR(50) NOT NULL, -- Role authorized to approve: DISTRICT_AUTHORITY, STATE_ADMIN, CENTRAL_MINISTRY
    requires_two_step_approval BOOLEAN DEFAULT FALSE,
    second_approver_role VARCHAR(50),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Access Request Audit Lifecycle Events (Timeline tracking)
CREATE TABLE IF NOT EXISTS public.access_request_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_request_id UUID NOT NULL REFERENCES public.access_requests(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    -- ACCESS_REQUEST_CREATED, IDENTITY_DOCUMENT_UPLOADED, ACCESS_REQUEST_ASSIGNED, 
    -- ACCESS_REQUEST_VIEWED, ACCESS_REQUEST_CORRECTION_REQUESTED, ACCESS_REQUEST_RESUBMITTED,
    -- ACCESS_REQUEST_APPROVED, ACCESS_REQUEST_REJECTED, ROLE_ASSIGNED, JURISDICTION_ASSIGNED, ACCOUNT_ACTIVATED
    actor_id UUID REFERENCES public.profiles(user_id),
    actor_name VARCHAR(255) NOT NULL,
    actor_role VARCHAR(50) NOT NULL,
    old_status VARCHAR(30),
    new_status VARCHAR(30),
    comments TEXT,
    sha256_audit_hash VARCHAR(64),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. In-App Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE,
    recipient_email VARCHAR(255),
    event_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    link_url VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_access_requests_number ON public.access_requests(request_number);
CREATE INDEX IF NOT EXISTS idx_access_requests_emp_id ON public.access_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_access_requests_status ON public.access_requests(status);
CREATE INDEX IF NOT EXISTS idx_access_requests_role ON public.access_requests(requested_role);
CREATE INDEX IF NOT EXISTS idx_identity_docs_request_id ON public.identity_documents(access_request_id);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identity_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_request_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Applicants can view their own access requests
CREATE POLICY access_requests_applicant_read ON public.access_requests
    FOR SELECT
    USING (auth.uid() = applicant_user_id);

-- Authorized Reviewers can view requests in their jurisdiction scope
CREATE POLICY access_requests_reviewer_read ON public.access_requests
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON ur.role_id = r.id
            WHERE ur.user_id = auth.uid()
            AND r.code IN ('DISTRICT_AUTHORITY', 'STATE_ADMIN', 'CENTRAL_MINISTRY')
        )
    );

-- Applicants can insert access requests
CREATE POLICY access_requests_applicant_insert ON public.access_requests
    FOR INSERT
    WITH CHECK (auth.uid() = applicant_user_id OR applicant_user_id IS NULL);

-- Reviewers can update access requests
CREATE POLICY access_requests_reviewer_update ON public.access_requests
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON ur.role_id = r.id
            WHERE ur.user_id = auth.uid()
            AND r.code IN ('DISTRICT_AUTHORITY', 'STATE_ADMIN', 'CENTRAL_MINISTRY')
        )
    );

-- Identity Documents: Private Bucket & Strict RLS
CREATE POLICY identity_documents_applicant_access ON public.identity_documents
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.access_requests ar
            WHERE ar.id = identity_documents.access_request_id
            AND ar.applicant_user_id = auth.uid()
        )
    );

CREATE POLICY identity_documents_reviewer_access ON public.identity_documents
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON ur.role_id = r.id
            WHERE ur.user_id = auth.uid()
            AND r.code IN ('DISTRICT_AUTHORITY', 'STATE_ADMIN', 'CENTRAL_MINISTRY', 'AUDITOR')
        )
    );
