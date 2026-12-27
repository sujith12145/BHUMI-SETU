-- ============================================================================
-- BHUMI-SETU: DIGILOCKER & E-SIGN INTEGRATION SCHEMA
-- Description: Tamper-proof DigiLocker Document Vault & X.509 PKI e-Sign Ledger
-- Compliance: UIDAI Aadhaar Redaction Rules, OAuth 2.0 Token Storage, SHA-256 Checksums
-- ============================================================================

-- 1. DIGILOCKER DOCUMENTS VAULT TABLE
CREATE TABLE IF NOT EXISTS digilocker_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  digilocker_doc_id VARCHAR(200) NOT NULL UNIQUE,
  doc_type VARCHAR(50) NOT NULL, -- 'Aadhaar', 'PAN', 'Driving License', 'Voter ID', 'Land Record', 'Income Cert', 'Caste Cert'
  doc_name VARCHAR(200) NOT NULL,
  issuer VARCHAR(200) NOT NULL,
  issued_date DATE,
  document_url TEXT NOT NULL,
  fetched_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  checksum_sha256 VARCHAR(64) NOT NULL,
  is_verified BOOLEAN DEFAULT TRUE,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  is_mock BOOLEAN DEFAULT TRUE
);

-- Indexes for DigiLocker Document Lookup
CREATE INDEX IF NOT EXISTS idx_digilocker_docs_user ON digilocker_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_digilocker_docs_type ON digilocker_documents(doc_type);
CREATE INDEX IF NOT EXISTS idx_digilocker_docs_checksum ON digilocker_documents(checksum_sha256);

-- 2. E-SIGN TRANSACTIONS LEDGER TABLE
CREATE TABLE IF NOT EXISTS esign_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID,
  txn_id VARCHAR(200) NOT NULL UNIQUE,
  signer_id UUID NOT NULL,
  signer_name VARCHAR(200) NOT NULL,
  signer_role VARCHAR(100) DEFAULT 'Land Acquisition Officer',
  signed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  certificate_serial VARCHAR(100) NOT NULL,
  signature_valid BOOLEAN DEFAULT TRUE,
  signed_document_url TEXT NOT NULL,
  document_hash_sha256 VARCHAR(64) NOT NULL,
  auth_method VARCHAR(50) DEFAULT 'AADHAAR_OTP',
  otp_ref_id VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  is_mock BOOLEAN DEFAULT TRUE
);

-- Indexes for e-Sign Transactions
CREATE INDEX IF NOT EXISTS idx_esign_txn_doc ON esign_transactions(document_id);
CREATE INDEX IF NOT EXISTS idx_esign_txn_signer ON esign_transactions(signer_id);
CREATE INDEX IF NOT EXISTS idx_esign_txn_cert ON esign_transactions(certificate_serial);
