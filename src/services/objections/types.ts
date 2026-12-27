export type ObjectorType = 'Owner' | 'Tenant' | 'Interested Person' | 'Legal Heir';

export type ObjectionCategory =
  | 'Ownership dispute'
  | 'Area measurement dispute'
  | 'Compensation inadequacy'
  | 'Eligibility for R&R'
  | 'Land classification dispute'
  | 'Encumbrance issue'
  | 'Other';

export type ObjectionStatus =
  | 'SUBMITTED'
  | 'UNDER_VERIFICATION'
  | 'SCHEDULED'
  | 'HEARD'
  | 'DISPOSED'
  | 'APPEALED';

export type HearingDecision = 'ACCEPTED' | 'REJECTED' | 'PARTIALLY_ACCEPTED';

export type HearingStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'ADJOURNED' | 'CANCELLED';

export interface ObjectionDocument {
  id: string;
  name: string;
  fileUrl: string;
  uploadedAt: string;
  documentType: string;
}

export interface ObjectionRecord {
  id: string; // UUID
  objectionNumber: string; // OBJ-{state}-{year}-{seq}
  projectId: string;
  projectName: string;
  parcelId: string;
  parcelSurveyNumber: string;
  villageName: string;
  districtName: string;
  stateCode: string;
  objectorName: string;
  objectorType: ObjectorType;
  contactNumber: string;
  maskedAadhaar?: string;
  category: ObjectionCategory;
  description: string;
  claimedAreaSqM?: number;
  claimedAmountINR?: number;
  documents: ObjectionDocument[];
  preferredLanguage: string;
  status: ObjectionStatus;
  createdAt: string; // ISO date
  verifiedAt?: string;
  verifiedBy?: string;
  ownershipVerified: boolean;
  duplicateFlag: boolean;
  hearingId?: string;
  disposalId?: string;
  appealId?: string;
  slaDueDate: string; // 30 days from registration
  isEscalatedToCollector: boolean;
  isEscalatedToState: boolean;
}

export interface HearingRecord {
  id: string; // UUID
  hearingNumber: string; // HRG-{state}-{year}-{seq}
  objectionId: string;
  objectionNumber: string;
  projectId: string;
  parcelId: string;
  hearingOfficerId: string;
  hearingOfficerName: string;
  hearingOfficerDesignation: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  venue: string; // e.g., "Collectorate Conference Room #3, Guntur"
  status: HearingStatus;
  objectorPresent: boolean;
  representativeName?: string;
  documentsPresented: string[];
  argumentsSummary?: string;
  witnessStatements?: string;
  officerNotes?: string;
  decision?: HearingDecision;
  decisionReason?: string;
  revisedCompensationINR?: number;
  revisedRREntitlementINR?: number;
  orderUrl?: string;
  interpreterRequired: boolean;
  interpreterLanguage?: string;
  createdAt: string;
  conductedAt?: string;
}

export interface DisposalRecord {
  id: string; // UUID
  orderNumber: string; // DISP-{state}-{year}-{seq}
  objectionId: string;
  objectionNumber: string;
  hearingId: string;
  decision: HearingDecision;
  decisionSummary: string;
  legalBasis: string; // RFCTLARR Section reference, e.g., "Section 15(2) read with Section 20"
  compensationAdjustmentINR: number;
  rrAdjustmentINR: number;
  appealRightsNotice: string; // "30 days appeal window to High Court under Section 64/74"
  signedByOfficer: string;
  disposalDate: string;
  orderDocumentUrl: string;
  parcelStatusUpdated: boolean;
}

export interface AppealRecord {
  id: string; // UUID
  objectionId: string;
  objectionNumber: string;
  parcelId: string;
  courtName: string; // e.g., "High Court of Andhra Pradesh"
  caseNumber: string; // e.g., "WP/2026/89412"
  filingDate: string;
  nextHearingDate: string;
  interimOrder?: string; // e.g. "Stay on Possession Granted"
  status: 'PENDING' | 'IN_HEARING' | 'DISPOSED' | 'DISMISSED' | 'ALLOWED';
  outcome?: string;
  createdAt: string;
}

export interface ObjectionSummaryStats {
  totalObjections: number;
  pendingVerification: number;
  scheduled: number;
  heard: number;
  disposed: number;
  appealed: number;
  avgResolutionDays: number;
  slaCompliancePercentage: number;
  heatMapByVillage: Array<{
    villageName: string;
    total: number;
    pending: number;
    disposed: number;
    highRisk: boolean;
  }>;
}

/** PostgreSQL Schema Definition String for Quality Assurance */
export const OBJECTION_DB_SCHEMA_SQL = `
CREATE TABLE objections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  objection_number VARCHAR(50) UNIQUE NOT NULL,
  project_id UUID NOT NULL,
  parcel_id UUID NOT NULL,
  objector_name VARCHAR(200) NOT NULL,
  objector_type VARCHAR(50) NOT NULL,
  contact VARCHAR(15) NOT NULL,
  category VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  claimed_amount DECIMAL(15, 2),
  documents JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
  preferred_language VARCHAR(30) DEFAULT 'English',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP WITH TIME ZONE,
  ownership_verified BOOLEAN DEFAULT FALSE,
  duplicate_flag BOOLEAN DEFAULT FALSE,
  sla_due_date TIMESTAMP WITH TIME ZONE,
  is_escalated_collector BOOLEAN DEFAULT FALSE,
  is_escalated_state BOOLEAN DEFAULT FALSE
);

CREATE TABLE hearings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hearing_number VARCHAR(50) UNIQUE NOT NULL,
  objection_id UUID NOT NULL REFERENCES objections(id) ON DELETE CASCADE,
  hearing_officer_id UUID NOT NULL,
  hearing_officer_name VARCHAR(150),
  scheduled_date TIMESTAMP WITH TIME ZONE NOT NULL,
  venue VARCHAR(200) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
  attendance JSONB DEFAULT '{}'::jsonb,
  arguments TEXT,
  witness_statements TEXT,
  officer_notes TEXT,
  decision VARCHAR(30),
  decision_reason TEXT,
  revised_compensation DECIMAL(15, 2),
  order_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE appeals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  objection_id UUID NOT NULL REFERENCES objections(id) ON DELETE CASCADE,
  court_name VARCHAR(200) NOT NULL,
  case_number VARCHAR(100) NOT NULL,
  filing_date DATE NOT NULL,
  next_hearing DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  interim_order TEXT,
  outcome TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;
