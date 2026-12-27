-- ============================================================================
-- BHUMI-SETU — GLOBAL SEARCH ENGINE SCHEMA (POSTGRESQL FULL-TEXT SEARCH)
-- ============================================================================
-- Supporting search across Projects, Parcels, Documents, Notifications,
-- Objections, Court Cases, Beneficiaries, Users, and Audit Logs.
-- MVP uses PostgreSQL tsvector with GIN indexing.
-- Production scale-out recommendation: Elasticsearch / OpenSearch cluster.
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Drop existing tables if re-initialising
DROP TABLE IF EXISTS saved_searches CASCADE;
DROP TABLE IF EXISTS search_index CASCADE;

-- 1. Search Index Table (Unified multi-entity index)
CREATE TABLE search_index (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL, -- PROJECT, PARCEL, DOCUMENT, NOTIFICATION, OBJECTION, COURT_CASE, BENEFICIARY, USER, AUDIT_LOG
    entity_id VARCHAR(100) NOT NULL,  -- Unique record ID in domain table
    title TEXT NOT NULL,               -- Display title / header
    content TEXT NOT NULL,             -- Searchable text content / OCR / description
    metadata JSONB DEFAULT '{}'::jsonb, -- Structured attributes (status, owner, project_id, etc.)
    state_code VARCHAR(10) DEFAULT 'AP',
    district_code VARCHAR(10),
    access_level VARCHAR(20) DEFAULT 'PUBLIC', -- PUBLIC, DISTRICT_OFFICER, STATE_ADMIN, CENTRAL_MINISTRY
    search_vector tsvector,            -- Computed tsvector for full-text search
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. GIN Index for PostgreSQL Full-Text Search
CREATE INDEX idx_search_vector ON search_index USING GIN(search_vector);

-- 3. Composite & Filtering Indexes
CREATE INDEX idx_search_entity ON search_index(entity_type, entity_id);
CREATE INDEX idx_search_jurisdiction ON search_index(state_code, district_code);
CREATE INDEX idx_search_access ON search_index(access_level);
CREATE INDEX idx_search_metadata ON search_index USING GIN(metadata);

-- Trigram index for fuzzy matching fallback
CREATE INDEX idx_search_title_trgm ON search_index USING GIN(title gin_trgm_ops);

-- 4. Automatic tsvector trigger function
CREATE OR REPLACE FUNCTION update_search_vector() RETURNS trigger AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.entity_type, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.content, '')), 'C') ||
        setweight(to_tsvector('english', COALESCE(NEW.metadata::text, '')), 'D');
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_search_vector_update
    BEFORE INSERT OR UPDATE ON search_index
    FOR EACH ROW EXECUTE FUNCTION update_search_vector();

-- 5. Saved Searches Table
CREATE TABLE saved_searches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(100) NOT NULL,
    name VARCHAR(200) NOT NULL,
    query TEXT NOT NULL,
    filters JSONB DEFAULT '{}'::jsonb,
    is_default BOOLEAN DEFAULT FALSE,
    is_shared BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_saved_searches_user ON saved_searches(user_id);

-- Sample Data Ingestion SQL
INSERT INTO search_index (entity_type, entity_id, title, content, metadata, state_code, district_code, access_level)
VALUES
('PROJECT', 'proj-nh48', 'NH-48 Highway Expansion - Guntur Sector', 'Acquisition of 450 hectares land across 12 villages in Guntur district for 6-lane national highway widening', '{"status":"ACTIVE","district":"Guntur","state":"AP","priority":"CRITICAL"}'::jsonb, 'AP', 'GNT', 'PUBLIC'),
('PARCEL', 'ULPIN-AP-GNT-1282', 'Parcel 128/2A - Thullur Village', 'Dry agricultural land owned by K. Rama Rao under acquisition for NH-48 widening. Area 2.45 Acres.', '{"surveyNo":"128/2A","ULPIN":"ULPIN-AP-GNT-1282","owner":"K. Rama Rao","status":"NOTIFIED"}'::jsonb, 'AP', 'GNT', 'PUBLIC'),
('DOCUMENT', 'doc-nh48-sec11', 'NH-48_Section_11_Preliminary_Notification.pdf', 'Official preliminary notification published under RFCTLARR Act 2013 Section 11(1) for NH-48 expansion.', '{"fileType":"PDF","fileSize":"2.4MB","ocrStatus":"VERIFIED","checksum":"a8f9c2d1"}'::jsonb, 'AP', 'GNT', 'PUBLIC'),
('NOTIFICATION', 'notif-128-2025', 'Gazette Notification 128/2025 - NH-48 Land Acquisition', 'Public notice issued inviting Section 15 objections within 60 days of publication.', '{"gazetteNo":"GZ-AP-2025-889","noticeDate":"2025-10-15","status":"PUBLISHED"}'::jsonb, 'AP', 'GNT', 'PUBLIC'),
('OBJECTION', 'obj-2026-089', 'High Value Horticulture Crop Compensation Claim', 'Objection filed by K. Rama Rao claiming undervaluation of 450 Mango & Teak trees on Parcel 128/2A.', '{"objector":"K. Rama Rao","hearingDate":"2026-03-20","status":"UNDER_HEARING"}'::jsonb, 'AP', 'GNT', 'DISTRICT_OFFICER'),
('COURT_CASE', 'wp-2025-1104', 'WP/2025/1104 - High Court of Andhra Pradesh', 'Civil Writ Petition filed by land owners challenging market multiplier factor applied in Amaravati region.', '{"court":"High Court of AP","bench":"Division Bench","status":"STAY_VACATED"}'::jsonb, 'AP', 'GNT', 'STATE_ADMIN'),
('BENEFICIARY', 'ben-8891', 'K. Rama Rao (Family ID: FAM-AP-GNT-8891)', 'Primary title holder of Survey 128/2A eligible for compensation of ₹41,52,953 and R&R entitlement package.', '{"familyId":"FAM-AP-GNT-8891","aadhaarSeeded":true,"disbursementStatus":"PENDING_SANCTION"}'::jsonb, 'AP', 'GNT', 'DISTRICT_OFFICER'),
('USER', 'usr-revenue-01', 'M. Subba Rao (Tahsildar / Mandal Revenue Officer)', 'Authorized revenue verification officer for Thullur Mandal, Guntur District.', '{"role":"Revenue Officer","mandal":"Thullur","employeeId":"AP-MRO-4491"}'::jsonb, 'AP', 'GNT', 'PUBLIC'),
('AUDIT_LOG', 'aud-2026-9912', 'COMPENSATION_DISBURSEMENT_INITIATED', 'Treasury sanction order issued for ₹41,52,953 to K. Rama Rao via Direct Benefit Transfer (DBT).', '{"actor":"LAO Guntur","amount":4152953,"hash":"c78a90e312f4"}'::jsonb, 'AP', 'GNT', 'CENTRAL_MINISTRY');
