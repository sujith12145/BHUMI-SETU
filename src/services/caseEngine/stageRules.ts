// ============================================================================
// BHUMI-SETU — STAGE RULES & PREREQUISITES ENGINE
// Real-World Business Rules for 16 Statutory Acquisition Stages
// ============================================================================

import {
  AcquisitionStage,
  AcquisitionCase,
} from '../../types/acquisitionCaseTypes';
import { Role } from '../../auth/types';

export interface StageDefinition {
  stage: AcquisitionStage;
  order: number;
  name: string;
  description: string;
  ownerRole: Role;
  slaDays: number;
  prerequisiteStages: AcquisitionStage[];
  requiredEvidenceTypes: string[];
  validateEntry: (c: AcquisitionCase) => { satisfied: boolean; blockingReasons: string[] };
  validateExit: (c: AcquisitionCase) => { satisfied: boolean; blockingReasons: string[] };
}

export const STAGE_DEFINITIONS: Record<AcquisitionStage, StageDefinition> = {
  PROPOSAL: {
    stage: 'PROPOSAL',
    order: 1,
    name: 'Project Proposal & Requisition',
    description: 'Statutory submission of acquisition requisition by Requiring Body (NHAI/Railways/State)',
    ownerRole: 'PROJECT_AGENCY',
    slaDays: 7,
    prerequisiteStages: [],
    requiredEvidenceTypes: ['DPR_PROJECT_REPORT', 'REQUISITION_FORM_A', 'CORRIDOR_ALIGNMENT_MAP'],
    validateEntry: () => ({ satisfied: true, blockingReasons: [] }),
    validateExit: (c) => {
      const reasons: string[] = [];
      if (!c.projectName || c.projectName.trim().length === 0) {
        reasons.push('Project name and statutory description cannot be empty');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  SCRUTINY: {
    stage: 'SCRUTINY',
    order: 2,
    name: 'Administrative Scrutiny & SIA Exemption Check',
    description: 'Preliminary scrutiny of project coordinates, administrative sanction, and SIA necessity',
    ownerRole: 'DISTRICT_AUTHORITY',
    slaDays: 10,
    prerequisiteStages: ['PROPOSAL'],
    requiredEvidenceTypes: ['FEASIBILITY_SANCTION_ORDER', 'SIA_TERMS_OF_REFERENCE'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.PROPOSAL.status !== 'COMPLETED') {
        reasons.push('Stage 01 (PROPOSAL) must be formally approved before Administrative Scrutiny can begin');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: () => ({ satisfied: true, blockingReasons: [] }),
  },

  LAND_IDENTIFICATION: {
    stage: 'LAND_IDENTIFICATION',
    order: 3,
    name: 'Land Identification & Cadastral Demarcation',
    description: 'Demarcation of revenue survey numbers, village boundaries, and RoR khatas under acquisition corridor',
    ownerRole: 'REVENUE_OFFICER',
    slaDays: 14,
    prerequisiteStages: ['SCRUTINY'],
    requiredEvidenceTypes: ['VILLAGE_SURVEY_MAP', 'PRELIMINARY_PARCEL_SCHEDULE'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.SCRUTINY.status !== 'COMPLETED') {
        reasons.push('Digital Scrutiny approval required before beginning field parcel identification');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      if (c.totalParcelsCount === 0) {
        reasons.push('At least one revenue survey parcel must be identified in the acquisition corridor');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  LAND_VERIFICATION: {
    stage: 'LAND_VERIFICATION',
    order: 4,
    name: 'Land Record Verification & Title Scrutiny',
    description: 'MeeBhoomi / RoR 1B title validation, owner succession verification, and cadastral area matching',
    ownerRole: 'REVENUE_OFFICER',
    slaDays: 21,
    prerequisiteStages: ['LAND_IDENTIFICATION'],
    requiredEvidenceTypes: ['ADANGAL_EXTRACT', 'ROR_1B_CERTIFICATE', 'MUTATION_REGISTER_EXTRACT'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.LAND_IDENTIFICATION.status !== 'COMPLETED') {
        reasons.push('Parcel identification schedule must be completed before verifying land records');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const unverifiedCount = c.totalParcelsCount - c.verifiedParcelsCount;
      if (unverifiedCount > 0) {
        reasons.push(`${unverifiedCount} parcels require administrative land record verification by Revenue Officer`);
      }
      const ownershipConflicts = c.blockers.filter(
        (b) => b.stage === 'LAND_VERIFICATION' && b.severity === 'CRITICAL' && !b.resolvedAt
      );
      if (ownershipConflicts.length > 0) {
        reasons.push(`${ownershipConflicts.length} unresolved critical land record conflicts exist`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  GIS_VALIDATION: {
    stage: 'GIS_VALIDATION',
    order: 5,
    name: 'GIS Spatial Validation & Vector Alignment',
    description: 'PostGIS cadastral vector overlay, corridor buffer boundary check, and forest/CRZ overlap analysis',
    ownerRole: 'LAO',
    slaDays: 14,
    prerequisiteStages: ['LAND_VERIFICATION'],
    requiredEvidenceTypes: ['GEOJSON_CADASTRAL_VECTOR', 'POSTGIS_SPATIAL_OVERLAY_REPORT'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.LAND_VERIFICATION.status !== 'COMPLETED') {
        reasons.push('Land record verification required before finalizing GIS spatial coordinates');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const spatialBlockers = c.blockers.filter(
        (b) => b.stage === 'GIS_VALIDATION' && b.severity === 'CRITICAL' && !b.resolvedAt
      );
      if (spatialBlockers.length > 0) {
        reasons.push(`${spatialBlockers.length} unresolved GIS vector boundary overlaps detected`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  LEGAL_CHECK: {
    stage: 'LEGAL_CHECK',
    order: 6,
    name: 'Legal & Encumbrance Clearance',
    description: 'Sub-Registrar Encumbrance Certificate scrutiny, mortgage search, and High Court stay order check',
    ownerRole: 'LAO',
    slaDays: 14,
    prerequisiteStages: ['GIS_VALIDATION'],
    requiredEvidenceTypes: ['ENCUMBRANCE_CERTIFICATE_13_YEARS', 'TITLE_SEARCH_LEGAL_REPORT'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.GIS_VALIDATION.status !== 'COMPLETED') {
        reasons.push('GIS spatial validation must complete before conducting statutory title search');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const activeStays = c.courtCases.filter((cc) => cc.status === 'STAY');
      if (activeStays.length > 0) {
        reasons.push(`${activeStays.length} active court stay orders prevent legal clearance across affected parcels`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  NOTIFICATION: {
    stage: 'NOTIFICATION',
    order: 7,
    name: 'Section 20A / Section 11 Preliminary Notification',
    description: 'Statutory e-Gazette publication and local vernacular newspaper notice inviting objections',
    ownerRole: 'DISTRICT_AUTHORITY',
    slaDays: 21,
    prerequisiteStages: ['LEGAL_CHECK'],
    requiredEvidenceTypes: ['EGAZETTE_SEC_20A_NOTIFICATION', 'NEWSPAPER_PUBLICATION_PROOF'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.LEGAL_CHECK.status !== 'COMPLETED') {
        reasons.push('Legal encumbrance clearance required prior to issuing statutory public gazette notification');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const activeNotifications = c.notifications.filter((n) => n.status === 'PUBLISHED');
      if (activeNotifications.length === 0) {
        reasons.push('Statutory gazette notification must be published with valid notification number');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  OBJECTION: {
    stage: 'OBJECTION',
    order: 8,
    name: 'Section 20D / Section 15 Citizen Objections Window',
    description: 'Mandatory 60-day statutory window for receiving citizen landowner claims and boundary disputes',
    ownerRole: 'LAO',
    slaDays: 30,
    prerequisiteStages: ['NOTIFICATION'],
    requiredEvidenceTypes: ['OBJECTION_REGISTRY_BOOK', 'INDIVIDUAL_NOTICE_SERVED_PROOF'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.NOTIFICATION.status !== 'COMPLETED') {
        reasons.push('Statutory gazette notification must be published before registering public objections');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const pendingReview = c.objections.filter((o) => o.status === 'SUBMITTED');
      if (pendingReview.length > 0) {
        reasons.push(`${pendingReview.length} citizen objections still await preliminary scrutiny`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  HEARING: {
    stage: 'HEARING',
    order: 9,
    name: 'Statutory Quasi-Judicial Hearings',
    description: 'Personal hearings conducted by Competent Authority under Section 20D(2) with quasi-judicial orders',
    ownerRole: 'LAO',
    slaDays: 14,
    prerequisiteStages: ['OBJECTION'],
    requiredEvidenceTypes: ['GRAM_SABHA_HEARING_MINUTES', 'COLLECTOR_HEARING_PROCEEDINGS'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.OBJECTION.status !== 'COMPLETED') {
        reasons.push('Objections filing window must be closed and cataloged before scheduling final hearings');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const unresolvedObjections = c.objections.filter(
        (o) => o.status !== 'RESOLVED' && o.status !== 'REJECTED' && o.status !== 'WITHDRAWN'
      );
      if (unresolvedObjections.length > 0) {
        reasons.push(`${unresolvedObjections.length} objections remain unresolved without formal quasi-judicial order`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  VALUATION: {
    stage: 'VALUATION',
    order: 10,
    name: 'Joint Valuation & Solatium Determination',
    description: 'Market value assessment as per SRO circle rates, PWD structure estimates, and 100% statutory solatium',
    ownerRole: 'REVENUE_OFFICER',
    slaDays: 15,
    prerequisiteStages: ['HEARING'],
    requiredEvidenceTypes: ['SRO_BASIC_VALUE_REGISTER', 'PWD_STRUCTURE_ENGINEER_VALUATION', 'JOINT_VALUATION_PROCEEDINGS'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.HEARING.status !== 'COMPLETED') {
        reasons.push('Quasi-judicial objection hearings must conclude before fixing final parcel valuation');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const valuationBlockers = c.blockers.filter(
        (b) => b.stage === 'VALUATION' && b.severity === 'CRITICAL' && !b.resolvedAt
      );
      if (valuationBlockers.length > 0) {
        reasons.push(`${valuationBlockers.length} valuation discrepancies or rate objections pending`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  AWARD: {
    stage: 'AWARD',
    order: 11,
    name: 'Section 20F / Section 30 Collector Award Declaration',
    description: 'Formal pronouncement of acquisition award determining conclusive compensation for each parcel and owner',
    ownerRole: 'DISTRICT_AUTHORITY',
    slaDays: 14,
    prerequisiteStages: ['VALUATION'],
    requiredEvidenceTypes: ['COLLECTOR_AWARD_STATEMENT_20F', 'APPORTIONMENT_SCHEDULE'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.VALUATION.status !== 'COMPLETED') {
        reasons.push('Joint valuation statement must be officially approved prior to award declaration');
      }
      const activeStays = c.courtCases.filter((cc) => cc.status === 'STAY');
      if (activeStays.length > 0) {
        reasons.push(`${activeStays.length} active court stay orders prohibit Award declaration`);
      }
      const unresolvedObjections = c.objections.filter(
        (o) => o.status !== 'RESOLVED' && o.status !== 'REJECTED' && o.status !== 'WITHDRAWN'
      );
      if (unresolvedObjections.length > 0) {
        reasons.push(`${unresolvedObjections.length} unresolved objections remain; cannot declare Section 20F Award`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      if (c.awards.length === 0) {
        reasons.push('At least one statutory Award Order must be approved and declared');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  COMPENSATION: {
    stage: 'COMPENSATION',
    order: 12,
    name: 'PFMS Treasury Direct Bank Transfer (DBT)',
    description: 'Electronic disbursement of compensation directly to Aadhaar-verified bank accounts of verified owners',
    ownerRole: 'FINANCE_OFFICER',
    slaDays: 10,
    prerequisiteStages: ['AWARD'],
    requiredEvidenceTypes: ['PFMS_DBT_ADVICE_MANIFEST', 'TREASURY_DISBURSEMENT_SCROLL'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.AWARD.status !== 'COMPLETED') {
        reasons.push('Collector Award must be declared before initiating compensation payment');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const failedPayments = c.compensationRecords.filter((cr) => cr.status === 'FAILED');
      if (failedPayments.length > 0) {
        reasons.push(`${failedPayments.length} compensation disbursements failed in PFMS DBT gateway; reconciliation required`);
      }
      const pendingPayments = c.compensationRecords.filter(
        (cr) => cr.status === 'ASSESSED' || cr.status === 'APPROVED' || cr.status === 'PAYMENT_INITIATED'
      );
      if (pendingPayments.length > 0) {
        reasons.push(`${pendingPayments.length} compensation accounts pending final bank credit confirmation`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  RR: {
    stage: 'RR',
    order: 13,
    name: 'Rehabilitation & Resettlement (R&R) Execution',
    description: 'Allotment of developed rehabilitation plots, constructed housing, and displacement financial grants',
    ownerRole: 'RR_OFFICER',
    slaDays: 30,
    prerequisiteStages: ['COMPENSATION'],
    requiredEvidenceTypes: ['RR_ALLOTMENT_PATTA', 'COLONY_INFRASTRUCTURE_COMPLETION_CERT'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.COMPENSATION.status !== 'COMPLETED') {
        reasons.push('Land compensation must be disbursed before finalizing physical R&R relocation');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const pendingRR = c.rrRecords.filter((r) => r.status !== 'COMPLETED');
      if (pendingRR.length > 0) {
        reasons.push(`${pendingRR.length} affected families have pending R&R plot/grant allotments`);
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  POSSESSION: {
    stage: 'POSSESSION',
    order: 14,
    name: 'Physical Land Possession & Boundary Demarcation',
    description: 'Physical site takeover, panchnama proceedings, boundary pillar placement, and geotagged field capture',
    ownerRole: 'FIELD_OFFICER',
    slaDays: 7,
    prerequisiteStages: ['RR'],
    requiredEvidenceTypes: ['PANCHNAMA_POSSESSION_MEMO', 'GEOTAGGED_BOUNDARY_PHOTOS', 'DGPS_CORNER_COORDINATES'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.RR.status !== 'COMPLETED') {
        reasons.push('R&R package implementation must be complete before physical eviction or possession takeover');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: (c) => {
      const reasons: string[] = [];
      const completedPossessions = c.possessionRecords.filter((pr) => pr.status === 'COMPLETED');
      if (completedPossessions.length === 0) {
        reasons.push('At least one verified physical possession panchnama must be captured with GPS & photo evidence');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
  },

  HANDOVER: {
    stage: 'HANDOVER',
    order: 15,
    name: 'Statutory Land Vesting & Agency Handover',
    description: 'Formal issuance of Section 16 Vesting Certificate transferring encumbrance-free land to Requiring Body',
    ownerRole: 'STATE_ADMIN',
    slaDays: 5,
    prerequisiteStages: ['POSSESSION'],
    requiredEvidenceTypes: ['SECTION_16_VESTING_CERTIFICATE', 'JOINT_HANDOVER_TAKEOVER_MEMO'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.POSSESSION.status !== 'COMPLETED') {
        reasons.push('Physical possession must be verified on ground before handing over land to Implementing Agency');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: () => ({ satisfied: true, blockingReasons: [] }),
  },

  CLOSED: {
    stage: 'CLOSED',
    order: 16,
    name: 'Final Case Audit, Reconciliation & Closure',
    description: 'Auditor vigilance clearance, treasury reconciliation, digital vault archival, and case closure',
    ownerRole: 'CENTRAL_MINISTRY',
    slaDays: 10,
    prerequisiteStages: ['HANDOVER'],
    requiredEvidenceTypes: ['FINAL_ACQUISITION_AUDIT_REPORT', 'TREASURY_UTILISATION_CERTIFICATE'],
    validateEntry: (c) => {
      const reasons: string[] = [];
      if (c.stages.HANDOVER.status !== 'COMPLETED') {
        reasons.push('Land handover must be executed before closing the acquisition case');
      }
      return { satisfied: reasons.length === 0, blockingReasons: reasons };
    },
    validateExit: () => ({ satisfied: true, blockingReasons: [] }),
  },
};

/**
 * Ordered list of stage codes
 */
export const STAGE_ORDER: AcquisitionStage[] = [
  'PROPOSAL',
  'SCRUTINY',
  'LAND_IDENTIFICATION',
  'LAND_VERIFICATION',
  'GIS_VALIDATION',
  'LEGAL_CHECK',
  'NOTIFICATION',
  'OBJECTION',
  'HEARING',
  'VALUATION',
  'AWARD',
  'COMPENSATION',
  'RR',
  'POSSESSION',
  'HANDOVER',
  'CLOSED',
];
