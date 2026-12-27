// ============================================================================
// BHUMI-SETU — CANONICAL DEMONSTRATION ACQUISITION CASE: NH-48 EXPANSION
// Location: Andhra Pradesh, Guntur District (Tadikonda, Thullur, Mangalagiri)
// Demonstrates Real Operational Story: 14 Unverified, 6 Conflicts, 5 Objections,
// 3 Failed DBTs, 2 Court Stay Orders, 8 Completed Possessions
// ALL RECORDS ARE CLEARLY LABELED DEMONSTRATION DATA (isDemo = true)
// ============================================================================

import {
  AcquisitionCase,
  StageState,
  CaseBlocker,
  ObjectionRecord,
  HearingRecord,
  CourtDisputeRecord,
  StatutoryNotificationRecord,
  AwardRecord,
  CompensationRecord,
  RRRecord,
  PossessionRecord,
  FieldEvidenceRecord,
  WorkflowOverrideRequest,
} from '../types/acquisitionCaseTypes';
import { LandParcel } from '../types';
import { STAGE_DEFINITIONS, STAGE_ORDER } from '../services/caseEngine/stageRules';
import { readinessEngine } from '../services/caseEngine/readinessEngine';
import { progressEngine } from '../services/caseEngine/progressEngine';

export const NH48_PROJECT_ID = 'proj-nh48';
export const NH48_PROJECT_NAME = 'NH-48 Corridor Expansion (Guntur Sector)';
export const NH48_CASE_ID = 'case-ap-gnt-nh48-2026';

// ----------------------------------------------------------------------------
// 1. Generate 60 Coherent Parcels for the NH-48 Corridor
// ----------------------------------------------------------------------------
export const NH48_PARCELS: (LandParcel & { isDemo: boolean; dataClassification: string })[] = [];

const MANDALS = ['Tadikonda', 'Thullur', 'Mangalagiri'];
const BASE_LATS = [16.42, 16.48, 16.45];
const BASE_LNGS = [80.45, 80.52, 80.56];

for (let i = 1; i <= 60; i++) {
  const mandalIdx = (i - 1) % 3;
  const mandal = MANDALS[mandalIdx];
  const surveyNum = 100 + i;
  const subNum = (i % 3) + 1;
  const surveyNo = `${surveyNum}/${subNum}`;
  const ulpin = `AP-GNT-${mandal.substring(0, 3).toUpperCase()}-${String(surveyNum).padStart(4, '0')}-000${subNum}`;
  const area = Number((1.5 + (i * 0.12) % 3.8).toFixed(2));
  const parcelId = `p-nh48-${String(i).padStart(4, '0')}`;

  // Scenarios per prompt:
  // 1-14: Land record verification required (low OCR confidence or area mismatch)
  const isUnverified = i <= 14;
  // 15-20: Ownership conflict
  const isOwnershipConflict = i >= 15 && i <= 20;
  // 21-25: Subject to citizen objection
  const isObjectionSubject = i >= 21 && i <= 25;
  // 26-28: Subject to compensation failure
  const isCompensationPending = i >= 26 && i <= 28;
  // 29-30: High Court stay order
  const isCourtStay = i === 29 || i === 30;
  // 53-60: Completed possession
  const isPossessionDone = i >= 53;

  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  let disputeReason: string | undefined = undefined;
  let status: LandParcel['status'] = 'VALUATION';

  if (isCourtStay) {
    riskLevel = 'HIGH';
    disputeReason = 'AP High Court Interim Injunction (Stay Order on acquisition proceedings)';
    status = 'OBJECTION';
  } else if (isOwnershipConflict) {
    riskLevel = 'HIGH';
    disputeReason = 'Co-sharer partition dispute: 3 legal heirs contest revenue mutation 1B';
    status = 'VALUATION';
  } else if (isObjectionSubject) {
    riskLevel = 'MEDIUM';
    disputeReason = 'Section 20D objection filed challenging commercial tree/borewell valuation';
    status = 'OBJECTION';
  } else if (isUnverified) {
    riskLevel = 'MEDIUM';
    disputeReason = i % 2 === 0 ? 'MeeBhoomi Adangal extract area mismatch (0.34 acre discrepancy)' : 'Legacy Telugu RoR handwriting OCR confidence low (71%)';
    status = 'VALUATION';
  } else if (isPossessionDone) {
    riskLevel = 'LOW';
    status = 'ACQUIRED';
  } else if (isCompensationPending) {
    riskLevel = 'MEDIUM';
    status = 'COMPENSATION_PENDING';
  }

  const lat = BASE_LATS[mandalIdx] + (i * 0.0012);
  const lng = BASE_LNGS[mandalIdx] + (i * 0.0014);

  NH48_PARCELS.push({
    id: parcelId,
    ulpin,
    surveyNo,
    projectId: NH48_PROJECT_ID,
    projectName: NH48_PROJECT_NAME,
    state: 'Andhra Pradesh',
    district: 'Guntur',
    subDistrict: mandal,
    village: `${mandal} Rural`,
    surveyAreaAcres: area,
    docAreaAcres: isUnverified && i % 2 === 0 ? Number((area + 0.34).toFixed(2)) : area,
    status,
    riskLevel,
    disputeReason,
    owners: [
      {
        id: `own-nh48-${i}`,
        name: i % 4 === 0 ? 'Venkateswara Rao & Co-heirs' : i % 3 === 0 ? 'K. Ramaiah & Sons' : 'M. Subba Rao',
        sharePct: isOwnershipConflict ? 33.33 : 100,
        aadhaarMasked: `XXXX-XXXX-${String(4000 + i).padStart(4, '0')}`,
        bankAccountMasked: `XXXX-XXXX-${String(7000 + i).padStart(4, '0')}`,
        ifscCode: 'SBIN0002144',
        dbtStatus: isPossessionDone ? 'CREDITED' : isCompensationPending ? 'FAILED' : 'PENDING',
        paymentTxnId: isPossessionDone ? `PFMS-2026-AP-GNT-${String(1000 + i).padStart(5, '0')}` : undefined,
      },
    ],
    lat,
    lng,
    boundaryCoordinates: [
      [lat, lng],
      [lat + 0.0018, lng + 0.0022],
      [lat - 0.0009, lng + 0.0031],
      [lat - 0.0017, lng + 0.0008],
    ],
    compensationAssessedLakhs: Number((area * 24.5).toFixed(2)),
    compensationPaidLakhs: isPossessionDone ? Number((area * 24.5).toFixed(2)) : 0,
    solatiumLakhs: Number((area * 12.25).toFixed(2)),
    marketRatePerAcreLakhs: 12.25,
    villageMedianRateLakhs: 11.80,
    valuationAnomaly: isUnverified && i === 1,
    rrStatus: isPossessionDone ? 'COMPLETED' : 'IN_PROGRESS',
    isDemo: true,
    dataClassification: 'INTERNAL',
  });
}

// ----------------------------------------------------------------------------
// 2. Active Case Blockers (Explains Why Stage 11 AWARD is Blocked)
// ----------------------------------------------------------------------------
export const NH48_BLOCKERS: CaseBlocker[] = [
  // 6 Ownership Conflicts (Parcels 15-20)
  ...[15, 16, 17, 18, 19, 20].map((idx) => ({
    blockerId: `blk-own-conflict-${idx}`,
    stage: 'LAND_VERIFICATION' as const,
    severity: 'CRITICAL' as const,
    entityType: 'LAND_RECORD' as const,
    entityId: `p-nh48-${String(idx).padStart(4, '0')}`,
    reason: `Unresolved partition conflict on Parcel p-nh48-${String(idx).padStart(4, '0')} (Survey ${100 + idx}/${(idx % 3) + 1}). Three co-sharers filed conflicting RoR 1B title claims.`,
    requiredAction: 'Tahsildar must convene joint revenue enquiry under AP Rights in Land Act and pass definitive succession order.',
    ownerRole: 'REVENUE_OFFICER' as const,
    createdAt: '2026-08-12T10:00:00Z',
  })),

  // 2 High Court Stay Orders (Parcels 29-30)
  {
    blockerId: 'blk-court-stay-01',
    stage: 'AWARD' as const,
    severity: 'CRITICAL' as const,
    entityType: 'COURT_CASE' as const,
    entityId: 'court-wp-1402-2026',
    reason: 'AP High Court Interim Injunction (WP 1402/2026) on Parcel p-nh48-0029. Petitions challenge highway alignment proximity to irrigation canal.',
    requiredAction: 'Government Pleader must file counter-affidavit with NHAI hydrology technical report to vacate stay.',
    ownerRole: 'DISTRICT_AUTHORITY' as const,
    createdAt: '2026-08-04T11:30:00Z',
  },
  {
    blockerId: 'blk-court-stay-02',
    stage: 'AWARD' as const,
    severity: 'CRITICAL' as const,
    entityType: 'COURT_CASE' as const,
    entityId: 'court-wp-1984-2026',
    reason: 'AP High Court Interim Stay (WP 1984/2026) on Parcel p-nh48-0030. Landowner challenges agricultural vs commercial classification rate.',
    requiredAction: 'Collector must place joint re-inspection report before High Court Bench during next hearing.',
    ownerRole: 'DISTRICT_AUTHORITY' as const,
    createdAt: '2026-08-18T14:15:00Z',
  },

  // 3 Failed DBT Compensation Disbursements (Parcels 26-28)
  ...[26, 27, 28].map((idx) => ({
    blockerId: `blk-dbt-fail-${idx}`,
    stage: 'COMPENSATION' as const,
    severity: 'HIGH' as const,
    entityType: 'COMPENSATION' as const,
    entityId: `cmp-nh48-0${idx - 25}`,
    reason: `PFMS DBT payment of ₹${(NH48_PARCELS[idx - 1].compensationAssessedLakhs).toFixed(2)} Lakhs failed for Parcel p-nh48-${String(idx).padStart(4, '0')}: IFSC code discontinued post bank merger.`,
    requiredAction: 'Finance Officer must obtain updated IFSC / Passbook copy from pattadar and execute re-mandate in PFMS.',
    ownerRole: 'FINANCE_OFFICER' as const,
    createdAt: '2026-08-25T09:00:00Z',
  })),

  // 1 Overdue Task Blocker
  {
    blockerId: 'blk-sla-breach-valuation',
    stage: 'VALUATION' as const,
    severity: 'HIGH' as const,
    entityType: 'WORKFLOW' as const,
    entityId: 'task-nh48-val-pwd',
    reason: 'SLA BREACH: PWD Executive Engineer joint valuation schedule for 12 structure assessments delayed by 6 days.',
    requiredAction: 'Escalated to District Collector Guntur for immediate joint site inspection directive.',
    ownerRole: 'DISTRICT_AUTHORITY' as const,
    createdAt: '2026-08-20T10:00:00Z',
  },
];

// ----------------------------------------------------------------------------
// 3. Citizen Objections (5 Unresolved, 2 Scheduled for Hearings)
// ----------------------------------------------------------------------------
export const NH48_OBJECTIONS: ObjectionRecord[] = [
  {
    id: 'obj-nh48-01',
    parcelId: 'p-nh48-0021',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    applicant: 'K. Sambasiva Rao',
    contactMasked: 'XXXXXX4812',
    category: 'VALUATION_COMPENSATION',
    submittedAt: '2026-07-20T11:00:00Z',
    status: 'HEARING_SCHEDULED',
    documents: ['doc-tree-valuation-claim.pdf'],
    hearingRequired: true,
    hearingDate: '2026-09-22T10:30:00Z',
    dataClassification: 'INTERNAL',
    isDemo: true,
  },
  {
    id: 'obj-nh48-02',
    parcelId: 'p-nh48-0022',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    applicant: 'Y. Lakshmi Devi',
    contactMasked: 'XXXXXX9123',
    category: 'AREA_DISCREPANCY',
    submittedAt: '2026-07-22T14:30:00Z',
    status: 'HEARING_SCHEDULED',
    documents: ['doc-survey-discrepancy-map.pdf'],
    hearingRequired: true,
    hearingDate: '2026-09-24T11:00:00Z',
    dataClassification: 'INTERNAL',
    isDemo: true,
  },
  {
    id: 'obj-nh48-03',
    parcelId: 'p-nh48-0023',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    applicant: 'B. Srinivasa Rao',
    contactMasked: 'XXXXXX3482',
    category: 'ALIGNMENT_CORRIDOR',
    submittedAt: '2026-07-28T16:00:00Z',
    status: 'UNDER_REVIEW',
    documents: ['doc-irrigation-well-photo.pdf'],
    hearingRequired: false,
    dataClassification: 'INTERNAL',
    isDemo: true,
  },
  {
    id: 'obj-nh48-04',
    parcelId: 'p-nh48-0024',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    applicant: 'P. Venkata Subbamma',
    contactMasked: 'XXXXXX7719',
    category: 'RR_BENEFITS',
    submittedAt: '2026-08-01T10:15:00Z',
    status: 'UNDER_REVIEW',
    documents: ['doc-family-ration-card.pdf'],
    hearingRequired: false,
    dataClassification: 'INTERNAL',
    isDemo: true,
  },
  {
    id: 'obj-nh48-05',
    parcelId: 'p-nh48-0025',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    applicant: 'Ch. Nageswara Rao',
    contactMasked: 'XXXXXX5520',
    category: 'PUBLIC_EASEMENT',
    submittedAt: '2026-08-05T12:00:00Z',
    status: 'SUBMITTED',
    documents: ['doc-cart-track-pathway.pdf'],
    hearingRequired: true,
    dataClassification: 'INTERNAL',
    isDemo: true,
  },
];

// ----------------------------------------------------------------------------
// 4. Quasi-Judicial Hearings (2 Scheduled)
// ----------------------------------------------------------------------------
export const NH48_HEARINGS: HearingRecord[] = [
  {
    id: 'hrg-nh48-01',
    objectionId: 'obj-nh48-01',
    caseId: NH48_CASE_ID,
    hearingDate: '2026-09-22T10:30:00Z',
    venue: 'Mandal Revenue Office, Tadikonda',
    presidingOfficer: 'K. Satyanarayana, IAS',
    presidingRole: 'LAO',
    minutesOfHearing: 'Preliminary summons issued to Horticultural Officer and Pattadar K. Sambasiva Rao to submit certified tree count register.',
    attendanceCount: 6,
    outcome: 'PENDING',
    isDemo: true,
  },
  {
    id: 'hrg-nh48-02',
    objectionId: 'obj-nh48-02',
    caseId: NH48_CASE_ID,
    hearingDate: '2026-09-24T11:00:00Z',
    venue: 'Gram Panchayat Meeting Hall, Mandadam',
    presidingOfficer: 'K. Satyanarayana, IAS',
    presidingRole: 'LAO',
    minutesOfHearing: 'Joint field inspection ordered with Mandal Surveyor to measure boundary stone distance from corridor centerline.',
    attendanceCount: 12,
    outcome: 'PENDING',
    isDemo: true,
  },
];

// ----------------------------------------------------------------------------
// 5. Court Disputes (2 High Court Stay Orders)
// ----------------------------------------------------------------------------
export const NH48_COURT_CASES: CourtDisputeRecord[] = [
  {
    id: 'court-wp-1402-2026',
    caseNumber: 'WP No. 1402 of 2026',
    court: 'High Court of Andhra Pradesh (Amaravati)',
    caseType: 'WRIT_PETITION',
    parcelId: 'p-nh48-0029',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    parties: {
      petitioner: 'K. Ranga Rao & Others',
      respondent: 'State of AP, rep. by Collector Guntur & NHAI',
    },
    filedDate: '2026-08-04',
    status: 'STAY',
    stayOrderGranted: true,
    stayOrderDetails: 'Interim stay granted on acquisition and physical possession taking of Survey 129/2 pending irrigation department safety certificate.',
    nextHearingDate: '2026-10-08',
    documents: ['doc-hc-order-wp1402.pdf', 'doc-wp1402-petition.pdf'],
    dataClassification: 'RESTRICTED',
    isDemo: true,
  },
  {
    id: 'court-wp-1984-2026',
    caseNumber: 'WP No. 1984 of 2026',
    court: 'High Court of Andhra Pradesh (Amaravati)',
    caseType: 'WRIT_PETITION',
    parcelId: 'p-nh48-0030',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    parties: {
      petitioner: 'M/s Guntur Cold Storage Pvt Ltd',
      respondent: 'Competent Authority (Land Acquisition) & NHAI Project Director',
    },
    filedDate: '2026-08-18',
    status: 'STAY',
    stayOrderGranted: true,
    stayOrderDetails: 'Status quo ordered regarding possession takeover of cold storage compound boundary (Survey 130/1).',
    nextHearingDate: '2026-10-15',
    documents: ['doc-hc-order-wp1984.pdf'],
    dataClassification: 'RESTRICTED',
    isDemo: true,
  },
];

// ----------------------------------------------------------------------------
// 6. Statutory Gazette Notifications
// ----------------------------------------------------------------------------
export const NH48_NOTIFICATIONS: StatutoryNotificationRecord[] = [
  {
    id: 'notif-nh48-sec20a',
    notificationNumber: 'S.O. 1842(E) / Gazette No. 294',
    notificationType: 'HIGHWAY_SEC_20A',
    issueDate: '2026-05-15',
    authority: 'Ministry of Road Transport and Highways (MoRTH) / District Collector Guntur',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    affectedParcelsCount: 60,
    affectedParcels: NH48_PARCELS.map((p) => p.id),
    documentId: 'doc-gazette-so1842e.pdf',
    publicationEvidence: 'Published in Gazette of India Extraordinary Part II Section 3(ii) on 15 May 2026. Vernacular published in Eenadu and Sakshi Guntur Editions on 20 May 2026.',
    status: 'PUBLISHED',
    gazetteUrl: 'https://egazette.gov.in/demonstration/so1842e-nh48.pdf',
    dataClassification: 'PUBLIC',
    isDemo: true,
  },
];

// ----------------------------------------------------------------------------
// 7. Awards (Initial Tranche Approved)
// ----------------------------------------------------------------------------
export const NH48_AWARDS: AwardRecord[] = [
  {
    id: 'awd-nh48-001',
    awardNumber: 'AWARD/2026/GNT/NH48/001',
    projectId: NH48_PROJECT_ID,
    caseId: NH48_CASE_ID,
    parcelId: 'p-nh48-0053',
    ownerId: 'own-nh48-53',
    ownerName: 'M. Subba Rao',
    landValuationRupees: 4250000,
    structureValuationRupees: 650000,
    solatiumPercentage: 100,
    solatiumRupees: 4900000,
    additionalInterestRupees: 245000,
    totalAwardAmountRupees: 10045000,
    awardDate: '2026-08-01',
    documentId: 'doc-award-order-001.pdf',
    status: 'APPROVED',
    approvedBy: 'District Collector Guntur',
    isDemo: true,
  },
];

// ----------------------------------------------------------------------------
// 8. Compensation Disbursements (3 Failed PFMS DBT Transfers)
// ----------------------------------------------------------------------------
export const NH48_COMPENSATIONS: CompensationRecord[] = [
  {
    id: 'cmp-nh48-01',
    caseId: NH48_CASE_ID,
    awardId: 'awd-nh48-001',
    parcelId: 'p-nh48-0026',
    ownerId: 'own-nh48-26',
    ownerName: 'G. Rama Krishna',
    assessedAmount: 4850000,
    approvedAmount: 4850000,
    disbursedAmount: 0,
    status: 'FAILED',
    assessmentDate: '2026-08-02',
    approvalDate: '2026-08-10',
    paymentInitiatedAt: '2026-08-25T08:30:00Z',
    failureReason: 'PFMS Bank Error: IFSC Code SBIN0002144 merged into SBIN0020148. Transaction rejected by Beneficiary Bank.',
    failureCode: 'PFMS_ERR_IFSC_INVALID',
    isSimulatedPayment: true,
    dataClassification: 'SENSITIVE',
    isDemo: true,
  },
  {
    id: 'cmp-nh48-02',
    caseId: NH48_CASE_ID,
    awardId: 'awd-nh48-001',
    parcelId: 'p-nh48-0027',
    ownerId: 'own-nh48-27',
    ownerName: 'V. Srinivasa Reddy',
    assessedAmount: 5200000,
    approvedAmount: 5200000,
    disbursedAmount: 0,
    status: 'FAILED',
    assessmentDate: '2026-08-02',
    approvalDate: '2026-08-10',
    paymentInitiatedAt: '2026-08-25T08:31:00Z',
    failureReason: 'PFMS Bank Error: Account closed or inoperative. Re-KYC verification required.',
    failureCode: 'PFMS_ERR_ACCOUNT_INOPERATIVE',
    isSimulatedPayment: true,
    dataClassification: 'SENSITIVE',
    isDemo: true,
  },
  {
    id: 'cmp-nh48-03',
    caseId: NH48_CASE_ID,
    awardId: 'awd-nh48-001',
    parcelId: 'p-nh48-0028',
    ownerId: 'own-nh48-28',
    ownerName: 'K. Venkateswarlu',
    assessedAmount: 3950000,
    approvedAmount: 3950000,
    disbursedAmount: 0,
    status: 'FAILED',
    assessmentDate: '2026-08-02',
    approvalDate: '2026-08-10',
    paymentInitiatedAt: '2026-08-25T08:32:00Z',
    failureReason: 'PFMS Bank Error: Name mismatch between Aadhaar NPCI mapper and Bank passbook.',
    failureCode: 'PFMS_ERR_NAME_MISMATCH',
    isSimulatedPayment: true,
    dataClassification: 'SENSITIVE',
    isDemo: true,
  },
  // Paid Records for Possession Parcels 53-60
  ...[53, 54, 55, 56, 57, 58, 59, 60].map((idx) => ({
    id: `cmp-nh48-paid-${idx}`,
    caseId: NH48_CASE_ID,
    awardId: 'awd-nh48-001',
    parcelId: `p-nh48-${String(idx).padStart(4, '0')}`,
    ownerId: `own-nh48-${idx}`,
    ownerName: NH48_PARCELS[idx - 1].owners[0].name,
    assessedAmount: Math.round(NH48_PARCELS[idx - 1].compensationAssessedLakhs * 100000),
    approvedAmount: Math.round(NH48_PARCELS[idx - 1].compensationAssessedLakhs * 100000),
    disbursedAmount: Math.round(NH48_PARCELS[idx - 1].compensationAssessedLakhs * 100000),
    status: 'COMPLETED' as const,
    assessmentDate: '2026-07-15',
    approvalDate: '2026-07-28',
    paymentInitiatedAt: '2026-08-05T09:00:00Z',
    paymentCompletedAt: '2026-08-05T14:20:00Z',
    dbtTxnId: `PFMS-2026-AP-GNT-${String(1000 + idx).padStart(5, '0')}`,
    bankRefNumber: `UTR-SBI-2026-${String(8000 + idx).padStart(6, '0')}`,
    reconciledAt: '2026-08-06T18:00:00Z',
    isSimulatedPayment: true,
    dataClassification: 'SENSITIVE' as const,
    isDemo: true,
  })),
];

// ----------------------------------------------------------------------------
// 9. R&R Records
// ----------------------------------------------------------------------------
export const NH48_RR_RECORDS: RRRecord[] = [
  {
    id: 'rr-nh48-01',
    caseId: NH48_CASE_ID,
    parcelId: 'p-nh48-0053',
    familyId: 'fam-nh48-001',
    headOfFamily: 'M. Subba Rao',
    displacementType: 'ECONOMIC',
    status: 'COMPLETED',
    entitlements: {
      housingPlotAllocated: false,
      subsistenceGrantAmount: 36000,
      resettlementAllowanceAmount: 50000,
      stampDutyReimbursement: true,
      jobOrAnnuity: 'Lump-sum annuity grant of ₹5,00,000 disbursed',
    },
    allotmentLetterNumber: 'RR/GNT/2026/048',
    allotmentDate: '2026-08-08',
    completedDate: '2026-08-10',
    dataClassification: 'INTERNAL',
    isDemo: true,
  },
  {
    id: 'rr-nh48-02',
    caseId: NH48_CASE_ID,
    parcelId: 'p-nh48-0024',
    familyId: 'fam-nh48-002',
    headOfFamily: 'P. Venkata Subbamma',
    displacementType: 'PHYSICAL',
    status: 'ELIGIBILITY_REVIEW',
    entitlements: {
      housingPlotAllocated: true,
      colonyLocation: 'Navuluru R&R Layout, Mangalagiri',
      plotNumber: 'Plot No. B-14',
      subsistenceGrantAmount: 36000,
      resettlementAllowanceAmount: 50000,
      stampDutyReimbursement: true,
      jobOrAnnuity: 'One eligible family member enrolled for PMKVY Skill Training',
    },
    dataClassification: 'INTERNAL',
    isDemo: true,
  },
];

// ----------------------------------------------------------------------------
// 10. Possession Records (8 Parcels Completed: 53-60 with Geotagged DEMO Proof)
// ----------------------------------------------------------------------------
export const NH48_POSSESSIONS: PossessionRecord[] = [53, 54, 55, 56, 57, 58, 59, 60].map((idx) => ({
  id: `pos-nh48-${idx}`,
  caseId: NH48_CASE_ID,
  parcelId: `p-nh48-${String(idx).padStart(4, '0')}`,
  possessionDate: '2026-08-15',
  officer: 'Revenue Inspector (Tadikonda) & NHAI Site Engineer',
  latitude: Number((16.442 + idx * 0.0008).toFixed(6)),
  longitude: Number((80.468 + idx * 0.0009).toFixed(6)),
  photos: [
    {
      photoId: `photo-pos-${idx}-corner1`,
      caption: `[DEMO] Boundary Pillar No. BP-${idx}-A installed at chainage 422+120`,
      url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
      timestamp: '2026-08-15T10:45:00Z',
      hashSha256: `sha256-pos-${idx}-a19b84c3`,
      isDemo: true,
    },
  ],
  documentId: `doc-panchnama-pos-${idx}.pdf`,
  remarks: `[DEMONSTRATION FIELD EVIDENCE] Peaceful physical possession taken in presence of village elders. Boundary demarcated.`,
  status: 'COMPLETED',
  verifiedBy: 'Tahsildar Tadikonda',
  verifiedAt: '2026-08-16T11:00:00Z',
  isDemo: true,
}));

// ----------------------------------------------------------------------------
// 11. Field Evidence Records
// ----------------------------------------------------------------------------
export const NH48_FIELD_EVIDENCE: FieldEvidenceRecord[] = [
  {
    evidenceId: 'fe-nh48-001',
    caseId: NH48_CASE_ID,
    parcelId: 'p-nh48-0053',
    taskId: 'task-nh48-dgps-01',
    capturedAt: '2026-08-15T10:40:00Z',
    capturedBy: 'Field Surveyor (R. Kumar)',
    officerRole: 'FIELD_OFFICER',
    location: {
      lat: 16.4844,
      lng: 80.5158,
      accuracyMeters: 0.04,
    },
    deviceId: 'TRIMBLE-R12-SN9841',
    syncStatus: 'SYNCED',
    photoUrls: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80'],
    documentIds: ['doc-panchnama-pos-53.pdf'],
    observation: 'Boundary pillar erected and verified against PostGIS vector. No physical encroachments observed.',
    isDemo: true,
  },
];

// ----------------------------------------------------------------------------
// 12. Build the Canonical 16 Stage States
// ----------------------------------------------------------------------------
function initializeStageStates(): Record<string, StageState> {
  const stages: Record<string, StageState> = {};
  STAGE_ORDER.forEach((stageCode, index) => {
    const def = STAGE_DEFINITIONS[stageCode];
    const isPastStage = index < 9; // Stages 1 to 9 (Proposal to Hearing) COMPLETED
    const isCurrentStage = index === 9; // Stage 10 VALUATION IN_PROGRESS
    const isFuture = index > 9;

    stages[stageCode] = {
      stage: stageCode,
      name: def.name,
      order: def.order,
      status: isPastStage ? 'COMPLETED' : isCurrentStage ? 'IN_PROGRESS' : 'PENDING',
      ownerRole: def.ownerRole,
      slaDays: def.slaDays,
      startedAt: isPastStage || isCurrentStage ? `2026-0${Math.min(9, Math.floor(index / 2) + 1)}-10T10:00:00Z` : undefined,
      completedAt: isPastStage ? `2026-0${Math.min(9, Math.floor(index / 2) + 2)}-05T18:00:00Z` : undefined,
      dueAt: isCurrentStage ? '2026-09-20T18:00:00Z' : undefined,
      blockers: NH48_BLOCKERS.filter((b) => b.stage === stageCode),
      evidenceDocumentIds: isPastStage ? [`doc-stage-${stageCode.toLowerCase()}-proof.pdf`] : [],
      tasks: [
        {
          id: `task-${stageCode.toLowerCase()}-1`,
          stage: stageCode,
          title: `Statutory execution of ${def.name}`,
          description: def.description,
          assignedRole: def.ownerRole,
          dueDate: '2026-09-20',
          status: isPastStage ? 'COMPLETED' : isCurrentStage ? 'IN_PROGRESS' : 'PENDING',
          isSlaBreached: isCurrentStage && stageCode === 'VALUATION',
        },
      ],
      decision: isPastStage ? 'APPROVED_BY_COMPETENT_AUTHORITY' : undefined,
      decisionReason: isPastStage ? 'Statutory requirements complied with certified government records.' : undefined,
      decidedBy: isPastStage ? 'Competent Authority (Land Acquisition)' : undefined,
      decidedAt: isPastStage ? '2026-08-01T10:00:00Z' : undefined,
    };
  });
  return stages;
}

// ----------------------------------------------------------------------------
// 13. Assemble the Root AcquisitionCase
// ----------------------------------------------------------------------------
const baseStages = initializeStageStates() as Record<any, StageState>;

export const CANONICAL_NH48_CASE: AcquisitionCase = {
  id: NH48_CASE_ID,
  caseNumber: 'ACQ-2026-AP-GNT-NH48',
  projectId: NH48_PROJECT_ID,
  projectName: NH48_PROJECT_NAME,
  state: 'Andhra Pradesh',
  district: 'Guntur',
  currentStage: 'VALUATION',
  stageStatus: 'IN_PROGRESS',
  stageProgressPct: 56, // 9/16 stages completed
  operationalProgressPct: 52, // Weighted composite
  readinessScore: {} as any, // computed below
  stages: baseStages,
  parcelIds: NH48_PARCELS.map((p) => p.id),
  totalParcelsCount: 60,
  verifiedParcelsCount: 46, // 60 - 14 unverified = 46 verified
  disputedParcelsCount: 8, // 6 ownership conflicts + 2 court stays
  blockers: NH48_BLOCKERS,
  objections: NH48_OBJECTIONS,
  hearings: NH48_HEARINGS,
  courtCases: NH48_COURT_CASES,
  notifications: NH48_NOTIFICATIONS,
  awards: NH48_AWARDS,
  compensationRecords: NH48_COMPENSATIONS,
  rrRecords: NH48_RR_RECORDS,
  possessionRecords: NH48_POSSESSIONS,
  fieldEvidences: NH48_FIELD_EVIDENCE,
  overrides: [],
  isDemo: true,
  createdAt: '2026-01-10T10:00:00Z',
  updatedAt: '2026-09-16T12:00:00Z',
};

// Compute dynamic readiness and progress
CANONICAL_NH48_CASE.readinessScore = readinessEngine.computeProjectReadiness(CANONICAL_NH48_CASE);
const progressResult = progressEngine.computeProgress(CANONICAL_NH48_CASE);
CANONICAL_NH48_CASE.stageProgressPct = progressResult.stageProgressPct;
CANONICAL_NH48_CASE.operationalProgressPct = progressResult.operationalProgressPct;
