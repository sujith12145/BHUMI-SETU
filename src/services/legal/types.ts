export type CourtType =
  | 'Supreme Court of India'
  | 'High Court of Andhra Pradesh'
  | 'High Court of Karnataka'
  | 'District Court Guntur'
  | 'Land Acquisition Tribunal';

export type CaseType =
  | 'Writ Petition'
  | 'Civil Suit'
  | 'Appeal'
  | 'PIL'
  | 'Compensation Dispute';

export type CaseStatus =
  | 'FILED'
  | 'NOTICE_ISSUED'
  | 'HEARING'
  | 'INTERIM_ORDER'
  | 'FINAL_ORDER'
  | 'CLOSED';

export type InterimOrderType = 'STAY_ORDER' | 'STATUS_QUO' | 'INTERIM_COMPENSATION' | 'NO_STAY';

export type RiskSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface StayOrder {
  id: string;
  caseId: string;
  caseNumber: string;
  parcelId: string;
  parcelSurveyNumber: string;
  orderDate: string; // YYYY-MM-DD
  orderType: InterimOrderType;
  scopeDescription: string;
  expiresOn?: string;
  status: 'ACTIVE' | 'VACATED' | 'EXPIRED';
  documentUrl: string;
}

export interface CaseHearing {
  id: string;
  caseId: string;
  caseNumber: string;
  hearingDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  courtName: CourtType;
  assignedAdvocate: string;
  purpose: string;
  preparationStatus: 'PREPARED' | 'COUNTER_AFFIDAVIT_DRAFTED' | 'DOCUMENT_PENDING' | 'READY';
  orderSummary?: string;
  orderDocumentUrl?: string;
  nextHearingDate?: string;
  outcome?: string;
  createdAt: string;
}

export interface LegalOpinion {
  id: string;
  opinionNumber: string; // LOP-{year}-{seq}
  caseId?: string;
  caseNumber?: string;
  parcelId?: string;
  opinionBy: string; // e.g. "Govt Pleader (High Court of AP)"
  opinionByRole: 'Government Pleader' | 'Additional Advocate General' | 'Legal Advisor' | 'Special Counsel';
  opinionDate: string;
  summary: string;
  riskAssessment: RiskSeverity;
  recommendedAction: string;
  documentUrl: string;
  createdAt: string;
}

export interface LegalCase {
  id: string;
  caseNumber: string; // e.g. WP/2026/89412
  caseIdNumber: string; // CASE-{state}-{year}-{seq}
  courtName: CourtType;
  caseType: CaseType;
  petitioner: string;
  respondent: string;
  filingDate: string;
  affectedParcelIds: string[];
  affectedParcelSurveyNumbers: string[];
  affectedProjectIds: string[];
  affectedProjectNames: string[];
  description: string;
  reliefSought: string;
  govtAdvocate: string;
  petitionerAdvocate: string;
  courtFeePaid: boolean;
  status: CaseStatus;
  hasActiveStayOrder: boolean;
  interimOrderType?: InterimOrderType;
  nextHearingDate?: string;
  assignedHearings: CaseHearing[];
  opinions: LegalOpinion[];
  stayOrders: StayOrder[];
  estimatedDelayDays: number;
  costImpactLakhs: number;
  createdAt: string;
}

export interface LegalSummaryStats {
  totalCases: number;
  activeCases: number;
  criticalStayOrders: number; // Stay order Y/N
  highRiskCases: number;
  mediumRiskCases: number;
  parcelsBlockedTotal: number;
  projectsDelayedTotal: number;
  estimatedTotalDelayDays: number;
  estimatedFinancialImpactCr: number;
}

export interface ProjectLegalImpact {
  projectId: string;
  projectName: string;
  totalActiveCases: number;
  stayOrdersCount: number;
  parcelsBlockedCount: number;
  estimatedDelayDays: number;
  financialImpactCr: number;
  mitigationActions: string[];
}

export const LEGAL_DB_SCHEMA_SQL = `
CREATE TABLE legal_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number VARCHAR(100) UNIQUE NOT NULL,
  case_id_number VARCHAR(50) UNIQUE NOT NULL,
  court_name VARCHAR(200) NOT NULL,
  case_type VARCHAR(50) NOT NULL,
  petitioner VARCHAR(200) NOT NULL,
  respondent VARCHAR(200) NOT NULL,
  filing_date DATE NOT NULL,
  description TEXT NOT NULL,
  relief_sought TEXT NOT NULL,
  govt_advocate VARCHAR(200) NOT NULL,
  petitioner_advocate VARCHAR(200) NOT NULL,
  court_fee_paid BOOLEAN DEFAULT TRUE,
  status VARCHAR(30) NOT NULL DEFAULT 'FILED',
  parcels JSONB DEFAULT '[]'::jsonb,
  projects JSONB DEFAULT '[]'::jsonb,
  has_active_stay BOOLEAN DEFAULT FALSE,
  estimated_delay_days INTEGER DEFAULT 90,
  cost_impact_lakhs DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE case_hearings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES legal_cases(id) ON DELETE CASCADE,
  case_number VARCHAR(100) NOT NULL,
  hearing_date TIMESTAMP WITH TIME ZONE NOT NULL,
  court VARCHAR(200) NOT NULL,
  assigned_advocate VARCHAR(150),
  purpose VARCHAR(100),
  preparation_status VARCHAR(50) DEFAULT 'READY',
  order_summary TEXT,
  order_document_url TEXT,
  next_hearing_date TIMESTAMP WITH TIME ZONE,
  outcome TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE legal_opinions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opinion_number VARCHAR(50) UNIQUE NOT NULL,
  case_id UUID REFERENCES legal_cases(id) ON DELETE SET NULL,
  parcel_id UUID,
  opinion_by VARCHAR(200) NOT NULL,
  opinion_by_role VARCHAR(100) NOT NULL,
  opinion_date DATE NOT NULL,
  summary TEXT NOT NULL,
  risk_assessment VARCHAR(30) NOT NULL,
  recommended_action TEXT NOT NULL,
  document_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE stay_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES legal_cases(id) ON DELETE CASCADE,
  parcel_id UUID NOT NULL,
  order_date DATE NOT NULL,
  order_type VARCHAR(50) NOT NULL,
  scope TEXT NOT NULL,
  expires_on DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  document_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;
