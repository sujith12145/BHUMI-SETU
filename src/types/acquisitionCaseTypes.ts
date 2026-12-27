// ============================================================================
// BHUMI-SETU — CANONICAL ACQUISITION CASE DOMAIN CONTRACTS
// Real-World Business Rules + End-to-End Lifecycle Types
// ============================================================================

import { Role } from '../auth/types';

/**
 * 16 Statutory Acquisition Stages (Complete Pipeline)
 */
export type AcquisitionStage =
  | 'PROPOSAL'
  | 'SCRUTINY'
  | 'LAND_IDENTIFICATION'
  | 'LAND_VERIFICATION'
  | 'GIS_VALIDATION'
  | 'LEGAL_CHECK'
  | 'NOTIFICATION'
  | 'OBJECTION'
  | 'HEARING'
  | 'VALUATION'
  | 'AWARD'
  | 'COMPENSATION'
  | 'RR'
  | 'POSSESSION'
  | 'HANDOVER'
  | 'CLOSED';

/**
 * 6 Stage Statuses
 */
export type StageStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'BLOCKED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'SKIPPED';

/**
 * 13 Parcel Acquisition Lifecycle States
 */
export type ParcelAcquisitionStatus =
  | 'IDENTIFIED'
  | 'VERIFIED'
  | 'INCLUDED_IN_NOTIFICATION'
  | 'OBJECTION_PENDING'
  | 'OBJECTION_RESOLVED'
  | 'AWARD_PENDING'
  | 'AWARDED'
  | 'COMPENSATION_PENDING'
  | 'COMPENSATION_PAID'
  | 'RR_PENDING'
  | 'RR_COMPLETED'
  | 'POSSESSION_PENDING'
  | 'POSSESSION_COMPLETED';

/**
 * Blocker Severity Levels
 */
export type BlockerSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

/**
 * Blocker Entity Types
 */
export type BlockerEntityType =
  | 'PARCEL'
  | 'LAND_RECORD'
  | 'DOCUMENT'
  | 'OBJECTION'
  | 'HEARING'
  | 'COURT_CASE'
  | 'VALUATION'
  | 'AWARD'
  | 'COMPENSATION'
  | 'RR'
  | 'POSSESSION'
  | 'WORKFLOW';

/**
 * Typed Case Blocker Entity
 */
export interface CaseBlocker {
  blockerId: string;
  stage: AcquisitionStage;
  severity: BlockerSeverity;
  entityType: BlockerEntityType;
  entityId: string;
  reason: string;
  requiredAction: string;
  ownerRole: Role;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionProofDocumentId?: string;
}

/**
 * Stage State Object
 */
export interface StageState {
  stage: AcquisitionStage;
  name: string;
  order: number;
  status: StageStatus;
  ownerRole: Role;
  slaDays: number;
  startedAt?: string;
  dueAt?: string;
  completedAt?: string;
  blockers: CaseBlocker[];
  evidenceDocumentIds: string[];
  tasks: CaseTask[];
  decision?: string;
  decisionReason?: string;
  decidedBy?: string;
  decidedAt?: string;
}

/**
 * Discrete Task within a Stage
 */
export interface CaseTask {
  id: string;
  stage: AcquisitionStage;
  title: string;
  description: string;
  assignedRole: Role;
  assignedOfficerName?: string;
  dueDate: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED';
  completedAt?: string;
  isSlaBreached: boolean;
}

/**
 * 7 Dimensional Readiness Categories
 */
export type ReadinessDimensionName =
  | 'LAND'
  | 'DOCUMENT'
  | 'LEGAL'
  | 'GIS'
  | 'COMPENSATION'
  | 'RR'
  | 'POSSESSION';

export interface ReadinessDimension {
  dimension: ReadinessDimensionName;
  name: string;
  score: number; // 0-100%
  weight: number; // 0-1.0
  blockingIssuesCount: number;
  blockingIssues: string[];
  evidence: string[];
  lastUpdated: string;
}

export interface ProjectReadinessScore {
  overallScore: number; // 0-100%
  formulaExplanation: string;
  dimensions: Record<ReadinessDimensionName, ReadinessDimension>;
  criticalBlockersCount: number;
  lastCalculatedAt: string;
}

/**
 * Objection / Hearing
 */
export type ObjectionStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'HEARING_REQUIRED'
  | 'HEARING_SCHEDULED'
  | 'RESOLVED'
  | 'REJECTED'
  | 'WITHDRAWN';

export interface ObjectionRecord {
  id: string;
  parcelId: string;
  projectId: string;
  caseId: string;
  applicant: string;
  contactMasked?: string;
  category:
    | 'OWNERSHIP_TITLE'
    | 'AREA_DISCREPANCY'
    | 'VALUATION_COMPENSATION'
    | 'ALIGNMENT_CORRIDOR'
    | 'RR_BENEFITS'
    | 'PUBLIC_EASEMENT';
  submittedAt: string;
  status: ObjectionStatus;
  documents: string[];
  hearingRequired: boolean;
  hearingDate?: string;
  decision?: string;
  decisionReason?: string;
  decidedBy?: string;
  decidedAt?: string;
  dataClassification: DataClassification;
  isDemo: boolean;
}

export interface HearingRecord {
  id: string;
  objectionId: string;
  caseId: string;
  hearingDate: string;
  venue: string;
  presidingOfficer: string;
  presidingRole: Role;
  minutesOfHearing: string;
  attendanceCount: number;
  outcome: 'PENDING' | 'RESOLVED_FAVOR_OWNER' | 'DISMISSED' | 'REVALUATION_ORDERED' | 'ADJOURNED';
  adjournedDate?: string;
  decisionOrderDocId?: string;
  isDemo: boolean;
}

/**
 * Dispute / Court Case (Judicial)
 */
export type CourtCaseStatus = 'OPEN' | 'STAY' | 'HEARING' | 'ORDERED' | 'CLOSED';

export interface CourtDisputeRecord {
  id: string;
  caseNumber: string;
  court: string;
  caseType: 'WRIT_PETITION' | 'CIVIL_SUIT' | 'LAND_TRIBUNAL' | 'APPEAL';
  parcelId: string;
  projectId: string;
  caseId: string;
  parties: {
    petitioner: string;
    respondent: string;
  };
  filedDate: string;
  status: CourtCaseStatus;
  stayOrderGranted: boolean;
  stayOrderDetails?: string;
  nextHearingDate?: string;
  orderDate?: string;
  documents: string[];
  dataClassification: DataClassification;
  isDemo: boolean;
}

/**
 * Statutory Gazette Notification
 */
export interface StatutoryNotificationRecord {
  id: string;
  notificationNumber: string;
  notificationType:
    | 'PRELIMINARY_SEC_11'
    | 'DECLARATION_SEC_19'
    | 'HIGHWAY_SEC_20A'
    | 'HIGHWAY_SEC_20E'
    | 'PUBLIC_HEARING_SEC_15';
  issueDate: string;
  authority: string;
  projectId: string;
  caseId: string;
  affectedParcelsCount: number;
  affectedParcels: string[];
  documentId: string;
  publicationEvidence: string;
  status: 'DRAFT' | 'PUBLISHED' | 'EXPIRED' | 'SUPERSEDED';
  gazetteUrl?: string;
  dataClassification: DataClassification;
  isDemo: boolean;
}

/**
 * Collector / Authority Award
 */
export interface AwardRecord {
  id: string;
  awardNumber: string;
  projectId: string;
  caseId: string;
  parcelId: string;
  ownerId: string;
  ownerName: string;
  landValuationRupees: number;
  structureValuationRupees: number;
  solatiumPercentage: number;
  solatiumRupees: number;
  additionalInterestRupees: number;
  totalAwardAmountRupees: number;
  awardDate: string;
  documentId: string;
  status: 'DRAFT' | 'UNDER_REVIEW' | 'APPROVED' | 'DECLARED' | 'CHALLENGED';
  approvedBy?: string;
  isDemo: boolean;
}

/**
 * Compensation Ledger & DBT Tracking
 */
export type CompensationStatus =
  | 'ASSESSED'
  | 'APPROVED'
  | 'PAYMENT_INITIATED'
  | 'COMPLETED'
  | 'FAILED'
  | 'RECONCILED';

export interface CompensationRecord {
  id: string;
  caseId: string;
  awardId: string;
  parcelId: string;
  ownerId: string;
  ownerName: string;
  familyId?: string;
  assessedAmount: number;
  approvedAmount: number;
  disbursedAmount: number;
  status: CompensationStatus;
  assessmentDate: string;
  approvalDate?: string;
  paymentInitiatedAt?: string;
  paymentCompletedAt?: string;
  failureReason?: string;
  failureCode?: string;
  dbtTxnId?: string;
  bankRefNumber?: string;
  reconciledAt?: string;
  isSimulatedPayment: boolean;
  dataClassification: DataClassification;
  isDemo: boolean;
}

/**
 * R&R Case Tracking
 */
export type RRStatus =
  | 'IDENTIFIED'
  | 'ELIGIBILITY_REVIEW'
  | 'ENTITLEMENT_ASSESSED'
  | 'APPROVED'
  | 'PROVISIONED'
  | 'COMPLETED';

export interface RRRecord {
  id: string;
  caseId: string;
  parcelId: string;
  familyId: string;
  headOfFamily: string;
  displacementType: 'PHYSICAL' | 'ECONOMIC' | 'BOTH';
  status: RRStatus;
  entitlements: {
    housingPlotAllocated: boolean;
    colonyLocation?: string;
    plotNumber?: string;
    subsistenceGrantAmount: number;
    resettlementAllowanceAmount: number;
    stampDutyReimbursement: boolean;
    jobOrAnnuity: string;
  };
  implementationEvidenceDocId?: string;
  allotmentLetterNumber?: string;
  allotmentDate?: string;
  completedDate?: string;
  dataClassification: DataClassification;
  isDemo: boolean;
}

/**
 * Possession & Field Evidence
 */
export type PossessionStatus =
  | 'SCHEDULED'
  | 'FIELD_CAPTURED'
  | 'SUBMITTED'
  | 'VERIFIED'
  | 'COMPLETED'
  | 'DISPUTED';

export interface PossessionPhoto {
  photoId: string;
  caption: string;
  url: string;
  timestamp: string;
  hashSha256: string;
  isDemo: boolean;
}

export interface PossessionRecord {
  id: string;
  caseId: string;
  parcelId: string;
  possessionDate: string;
  officer: string;
  latitude: number;
  longitude: number;
  photos: PossessionPhoto[];
  documentId: string;
  remarks: string;
  status: PossessionStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  isDemo: boolean;
}

export interface FieldEvidenceRecord {
  evidenceId: string;
  caseId: string;
  parcelId: string;
  taskId: string;
  capturedAt: string;
  capturedBy: string;
  officerRole: Role;
  location: {
    lat: number;
    lng: number;
    accuracyMeters: number;
  };
  deviceId: string;
  syncStatus: 'SYNCED' | 'LOCAL_CACHE' | 'CONFLICT';
  photoUrls: string[];
  documentIds: string[];
  observation: string;
  isDemo: boolean;
}

/**
 * SLA & Escalation
 */
export type SLAStatus = 'ON_TRACK' | 'DUE_SOON' | 'OVERDUE' | 'BREACHED';

export type EscalationLevel = 'OFFICER' | 'SUPERVISOR' | 'DISTRICT' | 'STATE' | 'CENTRAL';

export interface StageSLA {
  stage: AcquisitionStage;
  slaDays: number;
  startedAt: string;
  dueAt: string;
  completedAt?: string;
  status: SLAStatus;
  currentEscalationLevel: EscalationLevel;
  breachDays: number;
}

/**
 * Data Classification
 */
export type DataClassification = 'PUBLIC' | 'INTERNAL' | 'RESTRICTED' | 'SENSITIVE';

/**
 * Controlled Exception / Override
 */
export interface WorkflowOverrideRequest {
  id: string;
  caseId: string;
  stage: AcquisitionStage;
  blockerId: string;
  reason: string;
  evidenceDocumentId: string;
  requestedBy: string;
  requestedRole: Role;
  requestedAt: string;
  approverRole: Role;
  approvedBy?: string;
  approvedAt?: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  auditHash?: string;
}

/**
 * Action-Level Permissions
 */
export type ActionPermission =
  | 'parcel.read'
  | 'parcel.verify'
  | 'parcel.correct'
  | 'document.upload'
  | 'document.verify'
  | 'objection.create'
  | 'objection.resolve'
  | 'hearing.schedule'
  | 'award.review'
  | 'award.approve'
  | 'compensation.assess'
  | 'compensation.approve'
  | 'payment.reconcile'
  | 'rr.assess'
  | 'rr.approve'
  | 'possession.capture'
  | 'possession.verify'
  | 'workflow.advance'
  | 'workflow.override'
  | 'access_request.approve'
  | 'audit.read';

/**
 * Unified Acquisition Case Root Entity
 */
export interface AcquisitionCase {
  id: string;
  caseNumber: string; // e.g. 'ACQ-2026-AP-GNT-NH48'
  projectId: string;
  projectName: string;
  state: string;
  district: string;
  currentStage: AcquisitionStage;
  stageStatus: StageStatus;
  stageProgressPct: number;
  operationalProgressPct: number;
  readinessScore: ProjectReadinessScore;

  // Stage states for all 16 statutory stages
  stages: Record<AcquisitionStage, StageState>;

  // Aggregated operational collections
  parcelIds: string[];
  totalParcelsCount: number;
  verifiedParcelsCount: number;
  disputedParcelsCount: number;

  blockers: CaseBlocker[];
  objections: ObjectionRecord[];
  hearings: HearingRecord[];
  courtCases: CourtDisputeRecord[];
  notifications: StatutoryNotificationRecord[];
  awards: AwardRecord[];
  compensationRecords: CompensationRecord[];
  rrRecords: RRRecord[];
  possessionRecords: PossessionRecord[];
  fieldEvidences: FieldEvidenceRecord[];
  overrides: WorkflowOverrideRequest[];

  // Metadata
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Timeline Event (Unified chronological history)
 */
export interface CaseTimelineEvent {
  id: string;
  caseId: string;
  timestamp: string;
  title: string;
  description: string;
  actorName: string;
  actorRole: Role;
  stage: AcquisitionStage;
  eventType:
    | 'PROJECT_INITIATED'
    | 'PARCEL_VERIFIED'
    | 'CONFLICT_FLAGGED'
    | 'NOTIFICATION_ISSUED'
    | 'OBJECTION_FILED'
    | 'HEARING_CONDUCTED'
    | 'OBJECTION_RESOLVED'
    | 'AWARD_DECLARED'
    | 'COMPENSATION_APPROVED'
    | 'PAYMENT_COMPLETED'
    | 'RR_ALLOTTED'
    | 'POSSESSION_CAPTURED'
    | 'STAGE_ADVANCED'
    | 'BLOCKER_CREATED'
    | 'BLOCKER_RESOLVED'
    | 'OVERRIDE_APPROVED';
  evidenceDocId?: string;
  isDemo: boolean;
  sha256Hash: string;
}
