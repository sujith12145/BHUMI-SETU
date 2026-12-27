-- ============================================================================
-- BHUMI-SETU — DATA QUALITY ENGINE & CORRECTION WORKFLOW SCHEMA
-- ============================================================================
-- Monitors completeness, consistency, statutory compliance, and freshness
-- across Projects, Parcels, Compensation, R&R, Documents, and Users.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DROP TABLE IF EXISTS correction_requests CASCADE;
DROP TABLE IF EXISTS data_quality_checks CASCADE;
DROP TABLE IF EXISTS validation_rules CASCADE;

-- 1. Validation Rules Engine Table
CREATE TABLE validation_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_id VARCHAR(50) UNIQUE NOT NULL,
    rule_name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    entity_type VARCHAR(50) NOT NULL, -- PROJECT, PARCEL, COMPENSATION, RR, DOCUMENT
    field_name VARCHAR(100) NOT NULL,
    rule_expression TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH, CRITICAL
    auto_fix BOOLEAN DEFAULT FALSE,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_val_rules_entity ON validation_rules(entity_type);
CREATE INDEX idx_val_rules_active ON validation_rules(active);

-- 2. Data Quality Checks (Detected Issues Log) Table
CREATE TABLE data_quality_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    check_name VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    issue_type VARCHAR(50) NOT NULL, -- MISSING_FIELD, INVALID_FORMAT, ARITHMETIC_ERROR, BOUNDARY_MISMATCH, DUPLICATE_ENTRY, STALE_DATA
    severity VARCHAR(20) NOT NULL DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH, CRITICAL
    description TEXT NOT NULL,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by VARCHAR(100)
);

CREATE INDEX idx_dq_checks_entity ON data_quality_checks(entity_type, entity_id);
CREATE INDEX idx_dq_checks_severity ON data_quality_checks(severity);
CREATE INDEX idx_dq_checks_resolved ON data_quality_checks(resolved);

-- 3. Correction Requests Workflow Table
CREATE TABLE correction_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    check_id UUID REFERENCES data_quality_checks(id) ON DELETE CASCADE,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    issue_title VARCHAR(200) NOT NULL,
    assigned_to VARCHAR(100), -- Employee ID / Officer Name
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, IN_PROGRESS, RESOLVED, IGNORED
    severity VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    due_date DATE NOT NULL,
    resolution_notes TEXT,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_corr_req_status ON correction_requests(status);
CREATE INDEX idx_corr_req_assigned ON correction_requests(assigned_to);

-- Seed Statutory Validation Rules (Part E: 10 Rules)
INSERT INTO validation_rules (rule_id, rule_name, description, entity_type, field_name, rule_expression, severity, auto_fix, active)
VALUES
('VR-001', 'Parcel Area Must Be Positive', 'Parcel area extent must be strictly greater than 0.00 acres', 'PARCEL', 'area_acres', 'parcel.area_acres > 0', 'CRITICAL', FALSE, TRUE),
('VR-002', 'Survey Number Format Match', 'Survey number must match state cadastral format (e.g., 128/2A)', 'PARCEL', 'survey_number', 'REGEX_MATCH(survey_number, "^[0-9]+(/[0-9]+[A-Z]*)?$")', 'HIGH', FALSE, TRUE),
('VR-003', 'Owner Name Non-Empty', 'Land owner title holder name must not be blank or NULL', 'PARCEL', 'owner_name', 'LENGTH(TRIM(owner_name)) > 0', 'CRITICAL', FALSE, TRUE),
('VR-004', 'Compensation Sum Equality', 'Total compensation must equal market_val + solatium + interest + assets', 'COMPENSATION', 'total_amount', 'total_amount == (market_val + solatium + interest + assets)', 'CRITICAL', TRUE, TRUE),
('VR-005', 'R&R Entitlement RFCTLARR Match', 'R&R entitlement package must adhere to RFCTLARR 2013 Second Schedule', 'RR', 'entitlement_code', 'entitlement_code IN ("JOB_PREF", "HOUSING_PLOT", "ANNUITY")', 'HIGH', FALSE, TRUE),
('VR-006', 'GPS Boundary State Bounds', 'Cadastral geo-coordinates must fall within official state GIS boundaries', 'PARCEL', 'polygon_geometry', 'ST_Within(geometry, state_boundary)', 'HIGH', FALSE, TRUE),
('VR-007', 'Chronological Notice Dates', 'Gazette notice date must be prior to Section 19 declaration date', 'PROJECT', 'notice_dates', 'section_11_date < section_19_date', 'MEDIUM', FALSE, TRUE),
('VR-008', 'Unique Payment Transaction Ref', 'PFMS / Treasury disbursement payment reference must be globally unique', 'COMPENSATION', 'payment_ref', 'COUNT(payment_ref) == 1', 'CRITICAL', FALSE, TRUE),
('VR-009', 'Aadhaar 12-Digit Masked Format', 'Aadhaar number must contain 12 digits (masked XXXX-XXXX-1234)', 'PARCEL', 'aadhaar_number', 'REGEX_MATCH(aadhaar, "^[X0-9]{4}-[X0-9]{4}-[0-9]{4}$")', 'HIGH', TRUE, TRUE),
('VR-010', 'Mobile Number 10-Digit Format', 'Contact mobile number must be valid 10-digit Indian number', 'USER', 'mobile_number', 'REGEX_MATCH(mobile, "^[6-9][0-9]{9}$")', 'MEDIUM', TRUE, TRUE);

-- Seed Sample Data Quality Issues & Correction Requests
INSERT INTO data_quality_checks (id, check_name, entity_type, entity_id, issue_type, severity, description, detected_at, resolved)
VALUES
('dqc-001', 'Parcel 128/2B Missing Geometry', 'PARCEL', 'ULPIN-AP-GNT-1283', 'MISSING_FIELD', 'HIGH', 'Parcel boundary GIS GeoJSON polygon missing in PostGIS layer', CURRENT_TIMESTAMP - INTERVAL '3 days', FALSE),
('dqc-002', 'Parcel 204/3B Missing ULPIN', 'PARCEL', 'p-2043b', 'MISSING_FIELD', 'MEDIUM', 'Standard 14-digit Bhu-Aadhaar ULPIN not seeded', CURRENT_TIMESTAMP - INTERVAL '5 days', FALSE),
('dqc-003', 'Compensation Award #409 Missing Transaction Ref', 'COMPENSATION', 'case-409', 'MISSING_FIELD', 'CRITICAL', 'Disbursement initiated without PFMS payment reference ID', CURRENT_TIMESTAMP - INTERVAL '1 day', FALSE),
('dqc-004', 'R&R Family #8891 Missing Identity Proof', 'RR', 'fam-8891', 'MISSING_FIELD', 'HIGH', 'Family ration card & Aadhaar consent form missing', CURRENT_TIMESTAMP - INTERVAL '2 days', FALSE);

INSERT INTO correction_requests (id, check_id, entity_type, entity_id, issue_title, assigned_to, status, severity, due_date, resolution_notes)
VALUES
('req-001', 'dqc-001', 'PARCEL', 'ULPIN-AP-GNT-1283', 'Fix Parcel 128/2B Missing PostGIS Geometry', 'K. V. Rao (GIS Surveyor)', 'PENDING', 'HIGH', CURRENT_DATE + INTERVAL '3 days', NULL),
('req-002', 'dqc-002', 'PARCEL', 'p-2043b', 'Generate & Seed ULPIN for Survey 204/3B', 'M. Subba Rao (Tahsildar)', 'IN_PROGRESS', 'MEDIUM', CURRENT_DATE + INTERVAL '5 days', 'Field verification initiated with Mandal office'),
('req-003', 'dqc-003', 'COMPENSATION', 'case-409', 'Verify PFMS Treasury Sanction Reference for Award #409', 'Smt. P. Sridevi (Finance Officer)', 'PENDING', 'CRITICAL', CURRENT_DATE + INTERVAL '1 day', NULL),
('req-004', 'dqc-004', 'RR', 'fam-8891', 'Upload Ration Card & Aadhaar Consent for Family #8891', 'Anil Kumar (LAO)', 'PENDING', 'HIGH', CURRENT_DATE + INTERVAL '4 days', NULL);
