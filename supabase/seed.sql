-- =========================================================================
-- BHUMI-SETU SUPABASE SEED SCRIPT (HACKATHON DEMONSTRATION DATA)
-- ALL IDENTITIES AND PROOFS ARE FICTIONAL SIMULATION DATA (is_demo = true)
-- =========================================================================

-- 1. Seed Organizations
INSERT INTO public.organizations (id, code, name, org_type, state, district) VALUES
('11111111-1111-1111-1111-111111111111', 'ORG-MoRD-01', 'Ministry of Rural Development (DoLR)', 'CENTRAL_MINISTRY', NULL, NULL),
('22222222-2222-2222-2222-222222222222', 'ORG-AP-REVENUE', 'Department of Land Administration & Revenue (Govt of AP)', 'STATE_DEPT', 'Andhra Pradesh', NULL),
('33333333-3333-3333-3333-333333333333', 'ORG-GUNTUR-DISTRICT', 'District Collectorate Guntur', 'DISTRICT_ADMIN', 'Andhra Pradesh', 'Guntur'),
('44444444-4444-4444-4444-444444444444', 'ORG-NHAI-AP', 'National Highways Authority of India (RO Vijayawada/Guntur)', 'PROJECT_AGENCY', 'Andhra Pradesh', 'Guntur'),
('55555555-5555-5555-5555-555555555555', 'ORG-SURVEY-SQUAD', 'Survey & Land Records Cadastral Wing (Guntur)', 'DISTRICT_ADMIN', 'Andhra Pradesh', 'Guntur')
ON CONFLICT (code) DO NOTHING;

-- 2. Seed Jurisdictions
INSERT INTO public.jurisdictions (id, code, level, state, district, display_name) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'JUR-NATIONAL', 'NATIONAL', NULL, NULL, 'INDIA (National Policy Scope)'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'JUR-AP-STATE', 'STATE', 'Andhra Pradesh', NULL, 'Andhra Pradesh (Statewide)'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'JUR-AP-GUNTUR', 'DISTRICT', 'Andhra Pradesh', 'Guntur', 'Guntur District, Andhra Pradesh'),
('dddddddd-dddd-dddd-dddd-dddddddddddd', 'JUR-AP-KRISHNA', 'DISTRICT', 'Andhra Pradesh', 'Krishna (Vijayawada)', 'Krishna / Vijayawada District, Andhra Pradesh')
ON CONFLICT (code) DO NOTHING;

-- 3. Seed Roles
INSERT INTO public.roles (id, code, name, description, hierarchy_level) VALUES
('r1111111-0000-0000-0000-000000000001', 'CENTRAL_MINISTRY', 'Central Ministry Officer', 'National oversight, policy simulation & interstate analytics', 1),
('r1111111-0000-0000-0000-000000000002', 'STATE_ADMIN', 'State Administrator', 'Statewide land acquisition approvals & project oversight', 2),
('r1111111-0000-0000-0000-000000000003', 'DISTRICT_AUTHORITY', 'District Collector / Authority', 'District statutory acquisition head & Section 20F approval', 3),
('r1111111-0000-0000-0000-000000000004', 'LAO', 'Land Acquisition Officer', 'Project acquisition execution, SLAs and awards', 4),
('r1111111-0000-0000-0000-000000000005', 'REVENUE_OFFICER', 'Revenue Officer / Tahsildar', 'Land record digitization, verification & RoR scrutiny', 4),
('r1111111-0000-0000-0000-000000000006', 'RR_OFFICER', 'R&R Officer', 'Resettlement census, infrastructure and entitlement validation', 4),
('r1111111-0000-0000-0000-000000000007', 'FINANCE_OFFICER', 'Finance Officer', 'Compensation calculations, PFMS integration & DBT release', 4),
('r1111111-0000-0000-0000-000000000008', 'PROJECT_AGENCY', 'Project Implementing Agency', 'Infrastructure alignment corridor submission & monitoring', 4),
('r1111111-0000-0000-0000-000000000009', 'FIELD_OFFICER', 'Field Inspection Officer', 'On-ground DGPS survey, photo verification & geotagging', 4),
('r1111111-0000-0000-0000-000000000010', 'AUDITOR', 'Statutory Auditor', 'Immutable SHA-256 audit verification and compliance review', 4),
('r1111111-0000-0000-0000-000000000011', 'CITIZEN', 'Public Citizen / Beneficiary', 'Public parcel status, notices & grievance submission', 5)
ON CONFLICT (code) DO NOTHING;

-- 4. Seed Approval Rules
INSERT INTO public.approval_rules (requested_role, jurisdiction_level, approver_role, requires_two_step_approval, description) VALUES
('FIELD_OFFICER', 'DISTRICT', 'DISTRICT_AUTHORITY', FALSE, 'Field Officers are authorized directly by District Collector / Authority'),
('REVENUE_OFFICER', 'DISTRICT', 'DISTRICT_AUTHORITY', FALSE, 'Mandal Revenue Officers authorized by District Collector'),
('FINANCE_OFFICER', 'DISTRICT', 'DISTRICT_AUTHORITY', FALSE, 'District Treasury & Compensation Officers authorized by District Collector'),
('RR_OFFICER', 'DISTRICT', 'DISTRICT_AUTHORITY', FALSE, 'R&R Officers authorized by District Collector'),
('LAO', 'DISTRICT', 'STATE_ADMIN', TRUE, 'Special LAO requires State Admin concurrence'),
('DISTRICT_AUTHORITY', 'DISTRICT', 'STATE_ADMIN', TRUE, 'District Collectors authorized by Principal Secretary (Revenue) / State Admin'),
('STATE_ADMIN', 'STATE', 'CENTRAL_MINISTRY', TRUE, 'State Admins authorized by Central Ministry of Rural Development')
ON CONFLICT DO NOTHING;

-- 5. Seed Demonstration Reviewer Profiles (is_demo = true)
INSERT INTO public.profiles (user_id, employee_id, email, phone, full_name, designation, department, organization_id, status, is_demo) VALUES
('99999999-0001-0000-0000-000000000001', 'DEMO-AP-GNT-001', 'collector.guntur@ap.gov.in', '+91-9848011111', 'Rajesh Kumar, IAS', 'District Collector & Magistrate', 'Revenue Administration', '33333333-3333-3333-3333-333333333333', 'ACTIVATED', TRUE),
('99999999-0002-0000-0000-000000000002', 'DEMO-AP-STATE-001', 'stateadmin@ap.gov.in', '+91-9848022222', 'Anita Sharma, IAS', 'Principal Secretary (Revenue)', 'Revenue Department', '22222222-2222-2222-2222-222222222222', 'ACTIVATED', TRUE)
ON CONFLICT (employee_id) DO NOTHING;

-- 6. Assign Reviewer Roles & Jurisdictions
INSERT INTO public.user_roles (user_id, role_id) VALUES
('99999999-0001-0000-0000-000000000001', 'r1111111-0000-0000-0000-000000000003'), -- Rajesh Kumar -> DISTRICT_AUTHORITY
('99999999-0002-0000-0000-000000000002', 'r1111111-0000-0000-0000-000000000002')  -- Anita Sharma -> STATE_ADMIN
ON CONFLICT DO NOTHING;

INSERT INTO public.user_jurisdictions (user_id, jurisdiction_id) VALUES
('99999999-0001-0000-0000-000000000001', 'cccccccc-cccc-cccc-cccc-cccccccccccc'), -- Rajesh Kumar -> Guntur
('99999999-0002-0000-0000-000000000002', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')  -- Anita Sharma -> AP State
ON CONFLICT DO NOTHING;

-- 7. Seed Demo Access Requests (Scenario 1, 2, 3)
INSERT INTO public.access_requests (
    id, request_number, employee_id, full_name, email, phone, designation, department,
    organization_id, requested_role, requested_jurisdiction_id, requested_jurisdiction_text,
    reason, status, submitted_at, is_demo
) VALUES
-- Scenario 1: Golden Demo Pending Request (Arjun Reddy, Field Officer, Guntur)
(
    '88888888-0001-0000-0000-000000000001',
    'BRQ-2026-000127',
    'DEMO-AP-GNT-FLD-NEW-001',
    'Arjun Reddy',
    'arjun.reddy.field@ap.gov.in',
    '+91-9440188219',
    'Senior Cadastral Field Surveyor',
    'Survey & Land Records Cadastral Wing',
    '55555555-5555-5555-5555-555555555555',
    'FIELD_OFFICER',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'Guntur District, Andhra Pradesh',
    'Mandatory assignment to NH-48 Corridor physical ground boundary verification and mobile DGPS spot surveying in Tadikonda sector.',
    'UNDER_REVIEW',
    NOW() - INTERVAL '2 hours',
    TRUE
),
-- Scenario 2: Correction Required Demo Request (Missing Authorization Document)
(
    '88888888-0002-0000-0000-000000000002',
    'BRQ-2026-000128',
    'DEMO-AP-GNT-FIN-NEW-001',
    'Vikram Singh',
    'vikram.singh.fin@ap.gov.in',
    '+91-9440199321',
    'Assistant Treasury Accounts Officer',
    'Treasury & Compensation Accounts Wing',
    '33333333-3333-3333-3333-333333333333',
    'FINANCE_OFFICER',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'Guntur District, Andhra Pradesh',
    'Assigned to direct compensation DBT bank disbursement reconciliation.',
    'CORRECTION_REQUIRED',
    NOW() - INTERVAL '1 day',
    TRUE
),
-- Scenario 3: Jurisdiction Mismatch Request (Applicant requests Krishna/Vijayawada District)
(
    '88888888-0003-0000-0000-000000000003',
    'BRQ-2026-000129',
    'DEMO-AP-VJA-REV-001',
    'Suresh Rao',
    'suresh.rao.vja@ap.gov.in',
    '+91-9440177112',
    'Mandal Revenue Officer (Vijayawada Urban)',
    'Revenue Department',
    '22222222-2222-2222-2222-222222222222',
    'REVENUE_OFFICER',
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    'Krishna (Vijayawada) District, Andhra Pradesh',
    'Official title scrutiny for NH-16 connecting bypass corridor.',
    'UNDER_REVIEW',
    NOW() - INTERVAL '3 hours',
    TRUE
)
ON CONFLICT (request_number) DO NOTHING;

-- 8. Seed Demo Identity Documents for Requests
INSERT INTO public.identity_documents (
    id, access_request_id, document_type, document_number_masked, storage_path, file_name,
    file_size_bytes, file_hash, mime_type, issuing_authority, document_date, verification_status, is_demo
) VALUES
(
    '77777777-0001-0000-0000-000000000001',
    '88888888-0001-0000-0000-000000000001',
    'EMPLOYEE_ID',
    'DEMO-****-FLD-001',
    'identity-proofs/2026/BRQ-2026-000127/Arjun_Reddy_Official_ID.pdf',
    'Arjun_Reddy_Official_ID.pdf',
    1240182,
    'a3f81e9b2c0192487e834b91283e741029481b7e651928410283741829374618',
    'application/pdf',
    'Directorate of Survey & Land Records, Andhra Pradesh',
    '2024-06-15',
    'DEMONSTRATION_ONLY',
    TRUE
),
(
    '77777777-0002-0000-0000-000000000002',
    '88888888-0001-0000-0000-000000000001',
    'AUTHORIZATION_LETTER',
    'ORDER-****-2026',
    'identity-proofs/2026/BRQ-2026-000127/Field_Deployment_Order_NH48.pdf',
    'Field_Deployment_Order_NH48.pdf',
    842019,
    '7c98124810293847120938471209384710293847102938471029384710293847',
    'application/pdf',
    'District Collectorate Guntur (Land Acquisition Wing)',
    '2026-08-01',
    'DEMONSTRATION_ONLY',
    TRUE
)
ON CONFLICT DO NOTHING;
