export type EncumbranceType =
  | 'MORTGAGE'
  | 'LEASE'
  | 'LIEN'
  | 'EASEMENT'
  | 'ATTACHMENT'
  | 'CHARGE';

export type EncumbranceStatus = 'ACTIVE' | 'RESOLVED' | 'DISPUTED';

export type ResolutionStage =
  | 'DETECTED'
  | 'NOTIFIED'
  | 'NEGOTIATION'
  | 'SETTLED'
  | 'RESOLVED';

export interface Encumbrance {
  id: string;
  parcelId: string;
  surveyNo: string;
  village: string;
  projectId: string;
  encumbranceType: EncumbranceType;
  holderName: string;
  holderContact: string;
  amount?: number;
  registrationDate: string;
  registrationNumber: string;
  documentUrl?: string;
  expiryDate?: string;
  status: EncumbranceStatus;
  resolutionStage: ResolutionStage;
  resolutionNotes?: string;
  nocUrl?: string;
  settlementAmount?: number;
  bankConfirmationRef?: string;
  officerResponsible?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface EncumbranceHistory {
  id: string;
  encumbranceId: string;
  action: string;
  actorId?: string;
  actorName: string;
  actorRole: string;
  stage?: ResolutionStage;
  notes: string;
  createdAt: string;
}

export interface EncumbranceSummary {
  totalEncumberedParcels: number;
  mortgages: number;
  leases: number;
  liens: number;
  easements: number;
  attachments: number;
  charges: number;
  resolved: number;
  pending: number;
  totalSettlementAmountLakhs: number;
}

export const ENCUMBRANCE_TYPE_LABELS: Record<EncumbranceType, { label: string; description: string; icon: string }> = {
  MORTGAGE: { label: 'Mortgage (Bank/NBFC)', description: 'Financial charge hypothecated to banking institution', icon: '🏦' },
  LEASE: { label: 'Lease (Agricultural/Commercial)', description: 'Tenancy or land lease agreement active on parcel', icon: '📜' },
  LIEN: { label: 'Lien (Government/Private)', description: 'Statutory tax or private revenue recovery claim', icon: '⚖️' },
  EASEMENT: { label: 'Easement (Right of way)', description: 'Right of passage or utility servitude encumbrance', icon: '🛣️' },
  ATTACHMENT: { label: 'Attachment (Court order)', description: 'Judicial attachment or court execution order', icon: '🔨' },
  CHARGE: { label: 'Charge (Co-operative society)', description: 'Agriculture credit loan charge registered by PACS', icon: '🌾' },
};

export const RESOLUTION_STAGE_STEPS: { stage: ResolutionStage; label: string; desc: string }[] = [
  { stage: 'DETECTED', label: '1. DETECTED', desc: 'Encumbrance identified during revenue audit / sub-registrar search' },
  { stage: 'NOTIFIED', label: '2. NOTIFIED', desc: 'Form 12 statutory notice issued to encumbrance holder & landowner' },
  { stage: 'NEGOTIATION', label: '3. NEGOTIATION', desc: 'LAO & bank/holder in active tripartite settlement discussions' },
  { stage: 'SETTLED', label: '4. SETTLED', desc: 'Settlement amount agreed & escrow voucher generated' },
  { stage: 'RESOLVED', label: '5. RESOLVED', desc: 'Bank NOC uploaded, dues cleared & title free from encumbrance' },
];

export const SQL_SCHEMA_DDL = `
CREATE TABLE encumbrances (
  id UUID PRIMARY KEY,
  parcel_id UUID REFERENCES parcels(id),
  encumbrance_type VARCHAR(50),
  holder_name VARCHAR(200),
  holder_contact VARCHAR(200),
  amount DECIMAL,
  registration_date DATE,
  registration_number VARCHAR(100),
  document_url TEXT,
  expiry_date DATE,
  status VARCHAR(30),
  resolution_notes TEXT,
  noc_url TEXT,
  resolved_at TIMESTAMP,
  created_at TIMESTAMP
);

CREATE TABLE encumbrance_history (
  id UUID PRIMARY KEY,
  encumbrance_id UUID REFERENCES encumbrances(id),
  action VARCHAR(50),
  actor_id UUID,
  notes TEXT,
  created_at TIMESTAMP
);
`;
