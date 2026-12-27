-- ============================================================================
-- SIH 26016 & LANDSCAN AI: PRODUCTION DATABASE SCHEMA & SEED SCRIPT
-- PostgreSQL 15+ with PostGIS Spatial Extension
-- Aligned strictly with SIH 26016 and Intelligent Land Record Digitization PS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 1. USERS & ROLES TABLE (RBAC)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(64) NOT NULL CHECK (role IN ('Admin', 'Verifier', 'Viewer', 'Auditor')),
    department VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS documents (
    id VARCHAR(64) PRIMARY KEY,
    state_code VARCHAR(10) NOT NULL,
    district_code VARCHAR(10) NOT NULL,
    document_type VARCHAR(64) NOT NULL CHECK (document_type IN ('RoR', 'MUTATION', 'REGISTRATION', 'CADASTRAL_MAP')),
    file_path TEXT NOT NULL,
    file_title VARCHAR(255) NOT NULL,
    file_size_bytes BIGINT,
    uploaded_by VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(64) NOT NULL CHECK (status IN ('queued', 'processing', 'ready', 'needs_review', 'rejected', 'verified', 'verified_auto')),
    language_hint VARCHAR(10) NOT NULL,
    language_name VARCHAR(64)
);

CREATE INDEX IF NOT EXISTS idx_documents_state_district ON documents(state_code, district_code);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);

-- 3. EXTRACTIONS TABLE
CREATE TABLE IF NOT EXISTS extractions (
    id VARCHAR(64) PRIMARY KEY,
    document_id VARCHAR(64) REFERENCES documents(id) ON DELETE CASCADE,
    owner_name VARCHAR(255) NOT NULL,
    co_owners JSONB,
    survey_number VARCHAR(128) NOT NULL,
    khasra_number VARCHAR(128),
    khata_number VARCHAR(128),
    plot_area_value NUMERIC(10, 2) NOT NULL,
    plot_area_unit VARCHAR(32) NOT NULL,
    normalized_area_acres NUMERIC(10, 2) NOT NULL,
    village VARCHAR(255) NOT NULL,
    tehsil VARCHAR(255) NOT NULL,
    district VARCHAR(255) NOT NULL,
    state VARCHAR(255) NOT NULL,
    land_classification VARCHAR(128),
    mutation_records JSONB,
    registration_info JSONB,
    raw_text TEXT,
    extraction_model_version VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_extractions_survey_no ON extractions(survey_number);
CREATE INDEX IF NOT EXISTS idx_extractions_village ON extractions(village);

-- 4. FIELD CONFIDENCE TABLE
CREATE TABLE IF NOT EXISTS field_confidence (
    id VARCHAR(128) PRIMARY KEY,
    extraction_id VARCHAR(64) REFERENCES extractions(id) ON DELETE CASCADE,
    field_name VARCHAR(64) NOT NULL,
    confidence_score NUMERIC(5, 4) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    flags JSONB
);

CREATE INDEX IF NOT EXISTS idx_field_confidence_extraction ON field_confidence(extraction_id);

-- 5. VALIDATIONS TABLE
CREATE TABLE IF NOT EXISTS validations (
    id VARCHAR(128) PRIMARY KEY,
    extraction_id VARCHAR(64) REFERENCES extractions(id) ON DELETE CASCADE,
    rule_id VARCHAR(64) NOT NULL,
    passed BOOLEAN NOT NULL,
    message TEXT,
    validated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 6. REVIEW TASKS TABLE (HUMAN-IN-THE-LOOP)
CREATE TABLE IF NOT EXISTS review_tasks (
    id VARCHAR(64) PRIMARY KEY,
    extraction_id VARCHAR(64) REFERENCES extractions(id) ON DELETE CASCADE,
    document_id VARCHAR(64) REFERENCES documents(id) ON DELETE CASCADE,
    assigned_to VARCHAR(64) REFERENCES users(id),
    status VARCHAR(32) NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed')),
    priority VARCHAR(32) DEFAULT 'MEDIUM',
    corrections JSONB,
    remarks TEXT,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 7. AUDIT LOGS TABLE (IMMUTABLE AUDIT TRAIL)
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(64) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    changed_by VARCHAR(255) NOT NULL,
    before JSONB,
    after JSONB,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 8. PROJECTS TABLE (SIH 26016)
CREATE TABLE IF NOT EXISTS projects (
    id VARCHAR(64) PRIMARY KEY,
    code VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(64) NOT NULL,
    sector VARCHAR(255),
    states TEXT[],
    districts TEXT[],
    agency VARCHAR(255) NOT NULL,
    progress_pct NUMERIC(5, 2),
    land_acquired_pct NUMERIC(5, 2),
    comp_paid_pct NUMERIC(5, 2),
    rr_pct NUMERIC(5, 2),
    possession_pct NUMERIC(5, 2),
    total_budget_cr NUMERIC(12, 2),
    disbursed_cr NUMERIC(12, 2),
    total_acres NUMERIC(10, 2),
    acquired_acres NUMERIC(10, 2),
    total_parcels_count INT,
    acquired_parcels_count INT,
    disputed_parcels_count INT,
    affected_families_count INT,
    current_stage VARCHAR(128),
    start_date DATE,
    target_date DATE
);

-- 9. PARCELS TABLE (WITH POSTGIS SPATIAL GEOMETRY)
CREATE TABLE IF NOT EXISTS parcels (
    id VARCHAR(64) PRIMARY KEY,
    ulpin VARCHAR(64) UNIQUE NOT NULL,
    survey_no VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) REFERENCES projects(id) ON DELETE CASCADE,
    state VARCHAR(128) NOT NULL,
    district VARCHAR(128) NOT NULL,
    village VARCHAR(128) NOT NULL,
    area_acres NUMERIC(10, 2) NOT NULL,
    status VARCHAR(64) NOT NULL,
    owner_name VARCHAR(255),
    assessed_compensation_rs NUMERIC(14, 2),
    paid_compensation_rs NUMERIC(14, 2),
    pfms_txn_id VARCHAR(128),
    geom GEOMETRY(Polygon, 4326),
    possession_handover_date DATE
);

CREATE INDEX IF NOT EXISTS idx_parcels_spatial ON parcels USING GIST(geom);

-- 10. REHABILITATION & RESETTLEMENT (R&R) FAMILIES TABLE
CREATE TABLE IF NOT EXISTS rr_displaced_families (
    id VARCHAR(64) PRIMARY KEY,
    project_id VARCHAR(64) REFERENCES projects(id) ON DELETE CASCADE,
    head_of_family VARCHAR(255) NOT NULL,
    family_members_count INT NOT NULL,
    vulnerable_category VARCHAR(128),
    displaced_status VARCHAR(64),
    housing_status VARCHAR(64),
    resettlement_colony_name VARCHAR(255),
    subsistence_allowance_rs NUMERIC(10, 2),
    livelihood_status VARCHAR(64),
    total_rr_entitlement_rs NUMERIC(12, 2),
    overall_rr_pct NUMERIC(5, 2),
    audit_hash VARCHAR(128)
);

-- SEED DATA SAMPLE INSERTS
INSERT INTO users (id, name, email, role, department) VALUES
('USR-ADM-01', 'Dr. Rajeshwar Sharma, IAS', 'rajeshwar.sharma@dolr.gov.in', 'Admin', 'DoLR, Ministry of Rural Development'),
('USR-VER-01', 'S. K. Ramanathan', 'sk.ramanathan@ap.gov.in', 'Verifier', 'Revenue Administration, Land Records Division'),
('USR-AUD-01', 'Amitabh Sen, IA&AS', 'amitabh.sen@cag.gov.in', 'Auditor', 'Comptroller & Auditor General of India')
ON CONFLICT (id) DO NOTHING;

INSERT INTO projects (id, code, name, type, sector, agency, total_budget_cr, total_acres, progress_pct, current_stage) VALUES
('proj-nh48-expansion', 'NHAI-HQ-2024-NH48', 'NH-48 6-Lane Access-Controlled Expressway Corridor Expansion', 'Highways', 'MoRTH', 'NHAI', 4850.0, 420.5, 68.0, '07 Statutory Compensation Disbursement & R&R Handover'),
('proj-solar-pavagada-kurnool', 'MNRE-SEC-2024-SOLAR1000', 'Pavagada & Kurnool 1,000 MW Ultra Mega Solar Renewable Energy Park', 'Solar/Energy', 'MNRE', 'SECI / KREDL', 3600.0, 1250.0, 84.0, '08 Physical Demarcation & SPPD Possession Enclave')
ON CONFLICT (id) DO NOTHING;

-- End of DDL & Baseline Seeds
