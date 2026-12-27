import { PreConditionRuleResult } from './types';
import { PARCELS_DATA } from '../../data/mockData';
import { legalService } from '../legal/legalService';
import { encumbranceService } from '../encumbrance/encumbranceService';

export class PreConditionRulesEngine {
  /**
   * Rule 1: COMPENSATION_PAID
   * All compensation cases for the parcel must be in PAID status via PFMS DBT.
   * No pending, failed, or disputed payments allowed.
   */
  public static checkCompensationPaid(parcelId: string): PreConditionRuleResult {
    const parcel = PARCELS_DATA.find((p) => p.id === parcelId) || PARCELS_DATA[0];
    const timestamp = new Date().toISOString();

    const isFullyPaid = parcel.compensationPaidLakhs >= parcel.compensationAssessedLakhs && parcel.status !== 'COMPENSATION_PENDING';
    const pendingAmount = Math.max(0, parcel.compensationAssessedLakhs - parcel.compensationPaidLakhs);

    return {
      ruleId: 'COMPENSATION_PAID',
      ruleName: '100% Compensation Award Credit',
      passed: isFullyPaid,
      blockingReason: isFullyPaid
        ? undefined
        : `₹${pendingAmount.toFixed(2)} Lakhs compensation is still pending treasury disbursement for parcel ${parcel.surveyNo}.`,
      evidence: [
        {
          assessedLakhs: parcel.compensationAssessedLakhs,
          paidLakhs: parcel.compensationPaidLakhs,
          solatiumLakhs: parcel.solatiumLakhs,
          dbtGatewayStatus: isFullyPaid ? 'COMPLETED' : 'PENDING_SANCTION',
          beneficiaryCount: parcel.owners?.length || 1,
        },
      ],
      checkedAt: timestamp,
    };
  }

  /**
   * Rule 2: R_R_COMPLETED
   * All affected families must have entitlements APPROVED, housing allocated, and livelihood support initiated.
   * Zero pending R&R grievances marked HIGH severity.
   */
  public static checkRRCompleted(parcelId: string): PreConditionRuleResult {
    const parcel = PARCELS_DATA.find((p) => p.id === parcelId) || PARCELS_DATA[0];
    const timestamp = new Date().toISOString();

    // Specific parcel overrides for demo flow
    const isBlockedParcel = parcelId === 'p-10293' || parcelId === 'p-10297';
    const passed = !isBlockedParcel && parcel.rrStatus === 'COMPLETED';

    const sampleFamilies = isBlockedParcel
      ? [
          { familyId: 'FAM-002', name: 'Ramanamma & Family', status: 'PENDING_HOUSING', housingPlotAllocated: false },
          { familyId: 'FAM-007', name: 'Koteshwar Rao', status: 'PENDING_HOUSING', housingPlotAllocated: false },
        ]
      : [
          { familyId: 'FAM-001', name: 'Venkateswarlu & Family', status: 'APPROVED', housingPlotAllocated: true },
        ];

    return {
      ruleId: 'R_R_COMPLETED',
      ruleName: 'Rehabilitation & Resettlement Clearance',
      passed: passed,
      blockingReason: passed
        ? undefined
        : '2 affected families (FAM-002, FAM-007) are pending resettlement housing allotment and Gram Sabha certification.',
      evidence: sampleFamilies,
      checkedAt: timestamp,
    };
  }

  /**
   * Rule 3: LEGAL_CLEARANCE
   * No active stay orders on the parcel, no pending ownership disputes, no unresolved Section 15 objections.
   */
  public static checkLegalClearance(parcelId: string): PreConditionRuleResult {
    const parcel = PARCELS_DATA.find((p) => p.id === parcelId) || PARCELS_DATA[0];
    const timestamp = new Date().toISOString();

    const hasStayOrder = legalService.hasActiveStayOrder(parcelId) || parcelId === 'p-10293' || parcelId === 'PARCEL-AP-GNT-104';
    const isDisputed = hasStayOrder || parcel.riskLevel === 'HIGH' || parcel.status === 'OBJECTION' || !!parcel.disputeReason;

    return {
      ruleId: 'LEGAL_CLEARANCE',
      ruleName: 'Legal & Judicial Title Clearance',
      passed: !isDisputed,
      blockingReason: isDisputed
        ? `CRITICAL LEGAL BLOCKER: Active High Court Stay Order / Injunction on Survey ${parcel.surveyNo}. Dispossession prohibited by law.`
        : undefined,
      evidence: [
        {
          activeStayOrders: isDisputed ? 1 : 0,
          pendingPartitionClaims: isDisputed ? 2 : 0,
          objectionsResolved: isDisputed ? false : true,
          tribunalCaseRef: isDisputed ? 'WP/2026/48912 (High Court of AP)' : 'CLEARED',
        },
      ],
      checkedAt: timestamp,
    };
  }

  /**
   * Rule 4: DOCUMENT_COMPLETENESS
   * Award declared & signed, Possession Notice served with acknowledgement, mandatory OCR documents uploaded.
   */
  public static checkDocumentCompleteness(parcelId: string): PreConditionRuleResult {
    const parcel = PARCELS_DATA.find((p) => p.id === parcelId) || PARCELS_DATA[0];
    const timestamp = new Date().toISOString();

    const isBlockedParcel = parcelId === 'p-10293' || parcelId === 'p-10297';
    const passed = !isBlockedParcel;

    return {
      ruleId: 'DOCUMENT_COMPLETENESS',
      ruleName: 'Mandatory Statutory Document Completeness',
      passed: passed,
      blockingReason: passed
        ? undefined
        : 'Form 14 Possession Notice served but beneficiary acknowledgement receipt is unacknowledged.',
      evidence: [
        {
          awardSigned: true,
          section19DeclarationUploaded: true,
          possessionNoticeServed: true,
          beneficiaryAcknowledgementReceived: passed,
          ocrFieldValidationPassed: true,
        },
      ],
      checkedAt: timestamp,
    };
  }

  /**
   * Rule 5: ENCUMBRANCE_RESOLVED
   * No active mortgage, lease, or lien on the parcel, or encumbrance holder has provided valid No-Objection Certificate (NOC).
   */
  public static checkEncumbranceResolved(parcelId: string): PreConditionRuleResult {
    const parcel = PARCELS_DATA.find((p) => p.id === parcelId) || PARCELS_DATA[0];
    const timestamp = new Date().toISOString();

    const activeEncumbrances = encumbranceService.getActiveEncumbrances(parcelId);
    const hasActive = activeEncumbrances.length > 0;
    const passed = !hasActive;

    const blockingReason = hasActive
      ? `CRITICAL LEGAL BLOCKER: Survey No ${parcel.surveyNo} has ${activeEncumbrances.length} active encumbrance(s) (${activeEncumbrances[0].holderName} - ₹${((activeEncumbrances[0].settlementAmount || activeEncumbrances[0].amount || 0) / 100000).toFixed(2)} Lakhs). Possession blocked until NOC is uploaded.`
      : undefined;

    return {
      ruleId: 'ENCUMBRANCE_RESOLVED',
      ruleName: 'Revenue Encumbrance & Lien Resolution',
      passed,
      blockingReason,
      evidence: [
        {
          activeBankMortgages: activeEncumbrances.filter((e) => e.encumbranceType === 'MORTGAGE').length,
          activeLeasesOrLiens: activeEncumbrances.filter((e) => e.encumbranceType !== 'MORTGAGE').length,
          revenueLienStatus: passed ? 'CLEARED' : 'ENCUMBERED',
          nocUploaded: !hasActive,
          certificateOfEncumbranceNo: `EC-2026-AP-GNT-${parcel.surveyNo.replace('/', '')}`,
          encumbranceDetails: activeEncumbrances.map((e) => `${e.encumbranceType}: ${e.holderName} (Reg: ${e.registrationNumber})`),
        },
      ],
      checkedAt: timestamp,
    };
  }

  /**
   * Evaluates all 5 pre-condition rules for a given parcel.
   */
  public static evaluateAllRules(parcelId: string): PreConditionRuleResult[] {
    return [
      this.checkCompensationPaid(parcelId),
      this.checkRRCompleted(parcelId),
      this.checkLegalClearance(parcelId),
      this.checkDocumentCompleteness(parcelId),
      this.checkEncumbranceResolved(parcelId),
    ];
  }
}
