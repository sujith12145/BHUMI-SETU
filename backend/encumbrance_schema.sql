-- BHUMI-SETU Database Schema: Encumbrance & Mortgage Tracking Module
-- Implements RFCTLARR Act 2013 Land Clearance & Encumbrance Auditing

CREATE TABLE IF NOT EXISTS encumbrances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parcel_id UUID NOT NULL,
  encumbrance_type VARCHAR(50) NOT NULL CHECK (encumbrance_type IN ('MORTGAGE', 'LEASE', 'LIEN', 'EASEMENT', 'ATTACHMENT', 'CHARGE')),
  holder_name VARCHAR(200) NOT NULL,
  holder_contact VARCHAR(200),
  amount DECIMAL(15, 2),
  registration_date DATE NOT NULL,
  registration_number VARCHAR(100) NOT NULL,
  document_url TEXT,
  expiry_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RESOLVED', 'DISPUTED')),
  resolution_stage VARCHAR(30) DEFAULT 'DETECTED' CHECK (resolution_stage IN ('DETECTED', 'NOTIFIED', 'NEGOTIATION', 'SETTLED', 'RESOLVED')),
  resolution_notes TEXT,
  noc_url TEXT,
  settlement_amount DECIMAL(15, 2),
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS encumbrance_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  encumbrance_id UUID REFERENCES encumbrances(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL,
  actor_id UUID,
  actor_name VARCHAR(200),
  actor_role VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_encumbrances_parcel ON encumbrances(parcel_id);
CREATE INDEX IF NOT EXISTS idx_encumbrances_status ON encumbrances(status);
CREATE INDEX IF NOT EXISTS idx_encumbrance_history_enc ON encumbrance_history(encumbrance_id);
