// ============================================================================
// BHUMI-SETU — BLOCKING ENGINE
// Answers: "WHY CAN'T THIS STAGE PROCEED?" with typed, explainable blockers
// ============================================================================

import {
  AcquisitionCase,
  CaseBlocker,
  AcquisitionStage,
  BlockerSeverity,
} from '../../types/acquisitionCaseTypes';
import { STAGE_DEFINITIONS, STAGE_ORDER } from './stageRules';

export class BlockingEngine {
  /**
   * Evaluate blockers for a specific statutory stage
   */
  public evaluateStageBlockers(c: AcquisitionCase, stageToCheck: AcquisitionStage): CaseBlocker[] {
    const stageDef = STAGE_DEFINITIONS[stageToCheck];
    const blockers: CaseBlocker[] = [];
    const now = new Date().toISOString();

    // 1. Check prerequisite stages
    stageDef.prerequisiteStages.forEach((prereq) => {
      const prereqState = c.stages[prereq];
      if (prereqState && prereqState.status !== 'COMPLETED') {
        blockers.push({
          blockerId: `blk-prereq-${prereq.toLowerCase()}-${stageToCheck.toLowerCase()}`,
          stage: stageToCheck,
          severity: 'CRITICAL',
          entityType: 'WORKFLOW',
          entityId: prereq,
          reason: `Prerequisite stage "${STAGE_DEFINITIONS[prereq].name}" is currently ${prereqState.status}. It must be COMPLETED before ${stageDef.name} can proceed.`,
          requiredAction: `Authorized officer (${STAGE_DEFINITIONS[prereq].ownerRole}) must fulfill exit conditions and mark ${prereq} as COMPLETED.`,
          ownerRole: STAGE_DEFINITIONS[prereq].ownerRole,
          createdAt: now,
        });
      }
    });

    // 2. Stage-specific deep diagnostics
    switch (stageToCheck) {
      case 'LAND_VERIFICATION': {
        // Parcels requiring verification
        const unverifiedCount = c.totalParcelsCount - c.verifiedParcelsCount;
        if (unverifiedCount > 0) {
          blockers.push({
            blockerId: `blk-lv-unverified-${c.id}`,
            stage: 'LAND_VERIFICATION',
            severity: 'HIGH',
            entityType: 'PARCEL',
            entityId: c.projectId,
            reason: `${unverifiedCount} parcels require administrative land record verification by Revenue Officer`,
            requiredAction: 'Conduct spot land record scrutiny and sign verification certificates in Revenue workspace.',
            ownerRole: 'REVENUE_OFFICER',
            createdAt: now,
          });
        }
        break;
      }

      case 'LEGAL_CHECK':
      case 'AWARD':
      case 'POSSESSION': {
        // Active court stay orders
        const activeStays = c.courtCases.filter((cc) => cc.status === 'STAY');
        activeStays.forEach((stay) => {
          blockers.push({
            blockerId: `blk-stay-${stay.id}`,
            stage: stageToCheck,
            severity: 'CRITICAL',
            entityType: 'COURT_CASE',
            entityId: stay.id,
            reason: `Active Stay Order granted in ${stay.court} (${stay.caseNumber}) on Parcel ${stay.parcelId}. Precludes statutory advancement.`,
            requiredAction: 'Government Pleader must file urgency application to vacate stay or seek modification in High Court.',
            ownerRole: 'DISTRICT_AUTHORITY',
            createdAt: stay.filedDate,
          });
        });
        break;
      }

      case 'OBJECTION':
      case 'HEARING': {
        const pendingScrutiny = c.objections.filter((o) => o.status === 'SUBMITTED');
        if (pendingScrutiny.length > 0) {
          blockers.push({
            blockerId: `blk-obj-scrutiny-${c.id}`,
            stage: stageToCheck,
            severity: 'MEDIUM',
            entityType: 'OBJECTION',
            entityId: c.projectId,
            reason: `${pendingScrutiny.length} citizen objections await preliminary scrutiny under Section 20D.`,
            requiredAction: 'Land Acquisition Officer must classify objections and determine if personal hearing is warranted.',
            ownerRole: 'LAO',
            createdAt: now,
          });
        }
        break;
      }

      case 'COMPENSATION': {
        // Failed DBT payments
        const failedPayments = c.compensationRecords.filter((cr) => cr.status === 'FAILED');
        failedPayments.forEach((fp) => {
          blockers.push({
            blockerId: `blk-dbt-${fp.id}`,
            stage: 'COMPENSATION',
            severity: 'HIGH',
            entityType: 'COMPENSATION',
            entityId: fp.id,
            reason: `PFMS DBT payment of ₹${(fp.approvedAmount / 100000).toFixed(2)} Lakhs to ${fp.ownerName} failed: ${fp.failureReason || 'Bank account / IFSC mismatch'}.`,
            requiredAction: 'Finance Officer must trigger re-KYC camp or obtain updated cancelled cheque from landowner.',
            ownerRole: 'FINANCE_OFFICER',
            createdAt: fp.paymentInitiatedAt || now,
          });
        });
        break;
      }

      case 'RR': {
        // Unsettled R&R families
        const unsettled = c.rrRecords.filter((r) => r.status !== 'COMPLETED');
        if (unsettled.length > 0) {
          blockers.push({
            blockerId: `blk-rr-unsettled-${c.id}`,
            stage: 'RR',
            severity: 'HIGH',
            entityType: 'RR',
            entityId: c.projectId,
            reason: `${unsettled.length} project-affected families await final R&R plot allotment or displacement grant disbursement.`,
            requiredAction: 'R&R Officer must complete resettlement colony patta issuance and credit displacement grants.',
            ownerRole: 'RR_OFFICER',
            createdAt: now,
          });
        }
        break;
      }
    }

    // Include existing unresolved stage blockers in the case object
    const existingActive = c.blockers.filter((b) => b.stage === stageToCheck && !b.resolvedAt);
    existingActive.forEach((eb) => {
      if (!blockers.some((b) => b.blockerId === eb.blockerId)) {
        blockers.push(eb);
      }
    });

    return blockers;
  }

  /**
   * Evaluate active blockers for an AcquisitionCase across all stages or a specific stage
   */
  public evaluateCaseBlockers(c: AcquisitionCase, targetStage?: AcquisitionStage): CaseBlocker[] {
    if (targetStage) {
      return this.evaluateStageBlockers(c, targetStage);
    }

    const allBlockers: CaseBlocker[] = [];
    const seenIds = new Set<string>();

    // Evaluate across all statutory stages
    STAGE_ORDER.forEach((stage) => {
      const stageBlockers = this.evaluateStageBlockers(c, stage);
      stageBlockers.forEach((b) => {
        if (!seenIds.has(b.blockerId)) {
          seenIds.add(b.blockerId);
          allBlockers.push(b);
        }
      });
    });

    // Also include any unresolved case blockers directly defined on the case
    c.blockers
      .filter((b) => !b.resolvedAt)
      .forEach((b) => {
        if (!seenIds.has(b.blockerId)) {
          seenIds.add(b.blockerId);
          allBlockers.push(b);
        }
      });

    return allBlockers;
  }

  /**
   * Determine if a stage is currently hard-blocked from starting or completing
   */
  public isStageBlocked(c: AcquisitionCase, stage?: AcquisitionStage): {
    blocked: boolean;
    highestSeverity?: BlockerSeverity;
    blockers: CaseBlocker[];
    explanation: string;
  } {
    const stageToCheck = stage || c.currentStage;
    const blockers = this.evaluateCaseBlockers(c, stageToCheck);
    const critical = blockers.filter((b) => b.severity === 'CRITICAL');
    const high = blockers.filter((b) => b.severity === 'HIGH');

    const blocked = critical.length > 0 || high.length > 0;
    const highestSeverity: BlockerSeverity | undefined =
      critical.length > 0 ? 'CRITICAL' : high.length > 0 ? 'HIGH' : blockers.length > 0 ? 'MEDIUM' : undefined;

    let explanation = '';
    if (!blocked) {
      explanation = `Stage "${STAGE_DEFINITIONS[stageToCheck].name}" has satisfied statutory entry criteria. No critical blockers active.`;
    } else {
      explanation = `Stage "${STAGE_DEFINITIONS[stageToCheck].name}" is BLOCKED by ${critical.length} critical and ${high.length} high-severity issues: ` +
        blockers.slice(0, 3).map((b) => b.reason).join('; ');
    }

    return { blocked, highestSeverity, blockers, explanation };
  }
}

export const blockingEngine = new BlockingEngine();
