export type SIAStatus =
  | 'INITIATED'
  | 'SURVEY_IN_PROGRESS'
  | 'PUBLIC_HEARING_HELD'
  | 'GRAM_SABHA_PENDING'
  | 'EXPERT_REVIEW_PENDING'
  | 'APPROVED'
  | 'APPROVED_WITH_CONDITIONS'
  | 'REJECTED'
  | 'REVISION_REQUIRED';

export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'DELAYED';

export type ConsentStatus = 'CONSENT_GIVEN' | 'CONSENT_WITH_CONDITIONS' | 'NO_CONSENT';

export type ExpertDecision = 'APPROVED' | 'APPROVED_WITH_CONDITIONS' | 'REJECTED' | 'REVISION_NEEDED';

export interface SIAEmpanelledAgency {
  id: string;
  name: string;
  code: string;
  category: 'AUTONOMOUS_INSTITUTE' | 'UNIVERSITY' | 'EMPANELLED_NGO' | 'GOVT_RESEARCH_BODY';
  location: string;
  accreditationExpiry: string;
  studiesCompletedCount: number;
}

export interface SIAMilestone {
  id: string;
  milestoneNumber: number; // 1 to 8
  milestoneName: string;
  plannedDate: string; // YYYY-MM-DD
  actualDate?: string;
  responsibleOfficer: string;
  status: MilestoneStatus;
  documents: Array<{ name: string; url: string; uploadedAt: string }>;
  notes?: string;
}

export interface FamilyMember {
  name: string;
  age: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  relationToHead: string;
  education?: string;
  occupation?: string;
}

export interface HouseholdSurvey {
  id: string;
  siaId: string;
  familyId: string; // FAM-XXXX
  headOfFamily: string;
  members: FamilyMember[];
  memberCount: number;
  category: 'SC' | 'ST' | 'OBC' | 'General';
  isVulnerable: boolean;
  vulnerabilityFlags: Array<'DISABLED' | 'ELDERLY_HEADED' | 'WOMEN_HEADED' | 'LANDLESS_LABORER' | 'MARGINAL_FARMER'>;
  primaryLivelihood: 'Agriculture' | 'Agricultural Labor' | 'Business/Trade' | 'Artisan/Craft' | 'Private/Govt Job' | 'Other';
  annualIncomeINR: number;
  affectedLandSqM: number;
  totalLandSqM: number;
  structureDetails?: {
    structureType: 'Pucca House' | 'Semi-Pucca' | 'Kutcha Dwelling' | 'Commercial Shop' | 'Cattle Shed';
    areaSqM: number;
    condition: 'Good' | 'Fair' | 'Dilapidated';
  };
  dependencies: Array<'Crop Harvest' | 'Livestock Grazing' | 'Common Property Forest' | 'Fishery Waterbody'>;
  gpsCoordinates: { lat: number; lng: number };
  photoUrl?: string;
  surveyedBy: string;
  surveyedAt: string;
}

export interface CitizenConcern {
  id: string;
  category: 'COMPENSATION_RATE' | 'RESETTLEMENT_LOCATION' | 'EMPLOYMENT_ASSURANCE' | 'COMMON_PROPERTY' | 'ENVIRONMENTAL';
  raisedBy: string;
  concernSummary: string;
  officerResponse: string;
  isResolved: boolean;
}

export interface PublicHearing {
  id: string;
  siaId: string;
  hearingDate: string;
  scheduledTime: string;
  venue: string;
  presidingOfficer: string;
  presidingOfficerDesignation: string;
  villagesInvited: string[];
  noticePublicationDate: string;
  noticeChannel: string; // e.g. "Eenadu Newspaper + Local Panchayat Notice Board"
  attendanceCount: number;
  representativeCount: number;
  concerns: CitizenConcern[];
  minutesDocumentUrl: string;
  photoUrls: string[];
  videoLink?: string;
  createdAt: string;
}

export interface GramSabhaMeeting {
  id: string;
  siaId: string;
  gramPanchayatName: string;
  villageName: string;
  meetingDate: string;
  resolutionNumber: string;
  consentStatus: ConsentStatus;
  totalVoters: number;
  attendanceCount: number;
  consentCount: number;
  consentPercentage: number; // e.g. 88.5%
  resolutionDocumentUrl: string;
  evidencePhotoUrl?: string;
  createdAt: string;
}

export interface CommitteeMember {
  name: string;
  designation: string;
  organization: string;
  role: 'Chairperson' | 'Member Secretary' | 'Independent Social Expert' | 'Technical Expert';
}

export interface ExpertGroupReview {
  id: string;
  siaId: string;
  reviewDate: string;
  committeeMembers: CommitteeMember[];
  reportVersionReviewed: string; // e.g. "Draft SIA v2.1"
  commentsSummary: string;
  recommendations: string[];
  decision: ExpertDecision;
  conditionsDocumentUrl?: string;
  decisionSignedBy: string;
  createdAt: string;
}

export interface SIAStudy {
  id: string;
  siaNumber: string; // SIA-{state}-{year}-{seq}
  projectId: string;
  projectName: string;
  stateCode: string;
  districtName: string;
  agencyId: string;
  agencyName: string;
  teamLeadName: string;
  teamLeadContact: string;
  torDocumentUrl: string;
  studyVillages: string[];
  status: SIAStatus;
  startDate: string;
  targetEndDate: string; // 60 days standard
  actualEndDate?: string;
  budgetINR: number;
  milestones: SIAMilestone[];
  householdSurveysCount: number;
  publicHearingId?: string;
  gramSabhaId?: string;
  expertReviewId?: string;
  isPreliminaryNotificationTriggered: boolean;
  createdAt: string;
}

export interface SIASummaryStats {
  totalStudies: number;
  activeStudies: number;
  surveysCompletedTotal: number;
  publicHearingsCompleted: number;
  gramSabhaConsentRatePct: number;
  expertApprovedCount: number;
  avgCompletionDays: number;
}

export const SIA_DB_SCHEMA_SQL = `
CREATE TABLE sia_studies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sia_number VARCHAR(50) UNIQUE NOT NULL,
  project_id UUID NOT NULL,
  agency_id UUID NOT NULL,
  team_lead VARCHAR(200) NOT NULL,
  tor_url TEXT,
  study_villages JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'INITIATED',
  start_date DATE NOT NULL,
  target_end_date DATE NOT NULL,
  actual_end_date DATE,
  budget_inr DECIMAL(15, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sia_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sia_id UUID NOT NULL REFERENCES sia_studies(id) ON DELETE CASCADE,
  milestone_number INTEGER NOT NULL,
  milestone_name VARCHAR(100) NOT NULL,
  planned_date DATE NOT NULL,
  actual_date DATE,
  responsible_officer VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  documents JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE household_surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sia_id UUID NOT NULL REFERENCES sia_studies(id) ON DELETE CASCADE,
  family_id VARCHAR(50) NOT NULL,
  head_of_family VARCHAR(200) NOT NULL,
  survey_data JSONB NOT NULL,
  gps_lat DECIMAL(10, 8),
  gps_lng DECIMAL(11, 8),
  photo_url TEXT,
  surveyed_by VARCHAR(150),
  surveyed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public_hearings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sia_id UUID NOT NULL REFERENCES sia_studies(id) ON DELETE CASCADE,
  hearing_date TIMESTAMP WITH TIME ZONE NOT NULL,
  venue VARCHAR(200) NOT NULL,
  presiding_officer VARCHAR(150) NOT NULL,
  attendance_count INTEGER DEFAULT 0,
  concerns JSONB DEFAULT '[]'::jsonb,
  minutes_url TEXT,
  photos JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE gram_sabha_meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sia_id UUID NOT NULL REFERENCES sia_studies(id) ON DELETE CASCADE,
  gram_panchayat VARCHAR(200) NOT NULL,
  meeting_date DATE NOT NULL,
  resolution_number VARCHAR(50) NOT NULL,
  consent_status VARCHAR(30) NOT NULL,
  consent_percentage DECIMAL(5, 2) NOT NULL,
  resolution_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE expert_group_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sia_id UUID NOT NULL REFERENCES sia_studies(id) ON DELETE CASCADE,
  review_date DATE NOT NULL,
  committee_members JSONB NOT NULL,
  comments JSONB DEFAULT '[]'::jsonb,
  decision VARCHAR(30) NOT NULL,
  conditions TEXT,
  report_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;
