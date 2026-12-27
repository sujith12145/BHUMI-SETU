// ============================================================================
// BHUMI-SETU CITIZEN PUBLIC PORTAL TYPES & POSTGRESQL SCHEMAS
// ============================================================================

export type PublicNoticeType =
  | 'Preliminary Sec 11/20A'
  | 'Public Hearing Sec 15'
  | 'Award Notification Sec 19/20F'
  | 'Possession Notice Sec 37';

export type GrievanceCategory =
  | 'Compensation not received'
  | 'Incorrect compensation'
  | 'R&R entitlement issue'
  | 'Notice not received'
  | 'Possession dispute'
  | 'Land Area Survey Discrepancy'
  | 'Other';

export type GrievanceStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'ASSIGNED' | 'RESOLVED';

export interface PublicProjectItem {
  id: string;
  name: string;
  code: string;
  state: string;
  district: string;
  projectType: 'Highway Corridor' | 'Suburban Rail' | 'Airport Expansion' | 'Irrigation Canal' | 'Metro Rail';
  status: 'INITIATED' | 'SIA_IN_PROGRESS' | 'AWARD_DECLARED' | 'COMPLETED';
  areaNotifiedHa: number;
  areaAcquiredHa: number;
  familiesAffected: number;
  progressPct: number;
  targetCompletionDate: string;
  agency: string;
}

export interface LandownerParcelChecklist {
  notificationIssued: boolean;
  notificationDate?: string;
  awardDeclared: boolean;
  awardDate?: string;
  compensationStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'DISBURSED';
  paymentInitiatedDate?: string;
  assessedAmountInr?: number;
  rrEntitlementProcessing: boolean;
  rrStatusNote?: string;
}

export interface LandownerStatusOutput {
  surveyNo: string;
  gatNo?: string;
  village: string;
  subDistrict: string;
  district: string;
  state: string;
  projectName: string;
  projectId: string;
  currentStage: string;
  extentAcquired: string;
  checklist: LandownerParcelChecklist;
  isOtpVerified: boolean;
  maskedAadhaar?: string;
  maskedMobile?: string;
}

export interface PublicNoticeItem {
  id: string;
  noticeNumber: string;
  noticeType: PublicNoticeType;
  projectId: string;
  projectName: string;
  state: string;
  district: string;
  villages: string[];
  publishDate: string;
  documentUrl: string;
  summary: string;
  affectedExtent: string;
  issuingAuthority: string;
}

export interface PublicGrievanceRecord {
  id: string;
  grievanceId: string; // GRV-{year}-{seq}
  name: string;
  mobile: string; // Masked in UI
  email?: string;
  projectId?: string;
  village?: string;
  surveyNo?: string;
  parcelId?: string;
  category: GrievanceCategory;
  description: string;
  documents?: { name: string; url: string }[];
  status: GrievanceStatus;
  assignedToOfficer?: string;
  expectedResolutionDate?: string;
  resolution?: string;
  resolvedAt?: string;
  createdAt: string;
  feedbackRating?: number;
  history: { stage: string; timestamp: string; note: string }[];
}

export interface PublicDashboardStats {
  totalProjectsNational: number;
  totalAreaAcquiredHa: number;
  totalAreaNotifiedHa: number;
  totalCompensationDisbursedCr: number;
  totalFamiliesRehabilitated: number;
  stateBreakdown: Array<{
    state: string;
    projectsCount: number;
    areaAcquiredHa: number;
    disbursedCr: number;
    progressPct: number;
  }>;
  projectTypeBreakdown: Array<{
    type: string;
    percentage: number;
    count: number;
  }>;
  yearlyTrends: Array<{
    year: number;
    hectaresAcquired: number;
    payoutCr: number;
  }>;
}

// ============================================================================
// PART K: POSTGRESQL DDL SCHEMAS FOR PUBLIC PORTAL
// ============================================================================

export const PUBLIC_PORTAL_SQL_SCHEMAS = `
-- Table: public_grievances
CREATE TABLE IF NOT EXISTS public_grievances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grievance_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  email VARCHAR(200),
  project_id UUID REFERENCES projects(id),
  parcel_id UUID REFERENCES parcels(id),
  village VARCHAR(100),
  survey_no VARCHAR(50),
  category VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  documents JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
  assigned_to UUID,
  assigned_officer_name VARCHAR(200),
  expected_resolution_date DATE,
  resolution TEXT,
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_public_grievances_gid ON public_grievances(grievance_id);
CREATE INDEX IF NOT EXISTS idx_public_grievances_mobile ON public_grievances(mobile);
CREATE INDEX IF NOT EXISTS idx_public_grievances_status ON public_grievances(status);

-- Table: public_notices
CREATE TABLE IF NOT EXISTS public_notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_number VARCHAR(50) UNIQUE NOT NULL,
  notice_type VARCHAR(50) NOT NULL,
  project_id UUID REFERENCES projects(id),
  state VARCHAR(50) NOT NULL,
  district VARCHAR(50) NOT NULL,
  villages JSONB NOT NULL DEFAULT '[]'::jsonb,
  publish_date DATE NOT NULL,
  document_url TEXT NOT NULL,
  summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_public_notices_state_dist ON public_notices(state, district);
CREATE INDEX IF NOT EXISTS idx_public_notices_type ON public_notices(notice_type);
`;
