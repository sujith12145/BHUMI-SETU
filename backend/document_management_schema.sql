-- ============================================================================
-- BHUMI-SETU: SECURE DOCUMENT MANAGEMENT WITH VERSION CONTROL & E-SIGNATURE
-- PostgreSQL DDL Schema Definition (Part H)
-- ============================================================================

-- 1. Document Versions Table
CREATE TABLE IF NOT EXISTS document_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  file_url TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  checksum_sha256 VARCHAR(64) NOT NULL,
  change_reason TEXT,
  uploaded_by UUID NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  is_current BOOLEAN DEFAULT true,
  parent_version_id UUID REFERENCES document_versions(id),
  CONSTRAINT unq_document_version UNIQUE (document_id, version_number)
);

-- 2. Document Digital Signatures Table (Simulated e-Sign & DSC)
CREATE TABLE IF NOT EXISTS document_signatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL,
  signer_id UUID NOT NULL,
  signature_type VARCHAR(20) NOT NULL CHECK (signature_type IN ('CANVAS', 'DSC', 'ESIGN')),
  signature_value TEXT NOT NULL, -- Cryptographic hash or Base64 canvas stamp
  certificate_serial VARCHAR(100) NOT NULL,
  signed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(50) NOT NULL,
  document_checksum VARCHAR(64) NOT NULL
);

-- 3. Document Access Audit Logs Table
CREATE TABLE IF NOT EXISTS document_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL,
  user_id UUID NOT NULL,
  action VARCHAR(30) NOT NULL CHECK (action IN ('UPLOAD', 'DOWNLOAD', 'VIEW', 'EDIT', 'SIGN', 'SHARE', 'ARCHIVE', 'DELETE')),
  ip_address VARCHAR(50) NOT NULL,
  user_agent TEXT,
  purpose TEXT,
  accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Statutory Retention Policies Table
CREATE TABLE IF NOT EXISTS retention_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_type VARCHAR(50) UNIQUE NOT NULL,
  retention_years INTEGER NOT NULL, -- 30 for Notifications, 999 for Awards (Permanent), 10 for Proposals, 5 for Working
  archive_after_years INTEGER NOT NULL,
  legal_basis TEXT NOT NULL
);

-- Seed Default Statutory Retention Policies
INSERT INTO retention_policies (id, document_type, retention_years, archive_after_years, legal_basis)
VALUES
  (gen_random_uuid(), 'Notifications', 30, 30, 'LARR Act 2013 Statutory Notification Mandate'),
  (gen_random_uuid(), 'Awards', 999, 999, 'Permanent Land Acquisition Award Record - Statutory Perpetual Archive'),
  (gen_random_uuid(), 'Project Proposals', 10, 10, 'Central Infrastructure Project Retention Framework'),
  (gen_random_uuid(), 'Working Files', 5, 5, 'Internal Administrative Working File Guidelines')
ON CONFLICT (document_type) DO NOTHING;

-- Indexes for high-performance lookup
CREATE INDEX IF NOT EXISTS idx_doc_versions_doc_id ON document_versions(document_id);
CREATE INDEX IF NOT EXISTS idx_doc_versions_current ON document_versions(document_id, is_current);
CREATE INDEX IF NOT EXISTS idx_doc_signatures_doc_id ON document_signatures(document_id);
CREATE INDEX IF NOT EXISTS idx_doc_access_logs_doc_id ON document_access_logs(document_id);
