// BHUMI-SETU Possession Gate Service
// Evaluates mandatory pre-condition rules and enforces statutory possession locking

import { PreConditionRulesEngine } from './preConditions';
import { PossessionGateResponse, PossessionBlocker } from './types';
import { PARCELS_DATA } from '../../data/mockData';
import { auditService } from '../auditService';
import { UserSession } from '../../auth/types';

export class PossessionGateService {
  /**
   * Main Gate Function: canTakePossession(parcelId)
   * Evaluates all 5 mandatory pre-conditions:
   * 1. If ALL passed -> returns { allowed: true, status: 'READY_FOR_POSSESSION' }
   * 2. If ANY failed -> returns { allowed: false, blockers: [...], message: "Possession blocked: X pre-conditions failed", nextActions: [...] }
   */
  public static canTakePossession(parcelId: string): PossessionGateResponse {
    const parcel = PARCELS_DATA.find((p) => p.id === parcelId) || PARCELS_DATA[0];
    const rules = PreConditionRulesEngine.evaluateAllRules(parcel.id);
    const timestamp = new Date().toISOString();

    const failedRules = rules.filter((r) => !r.passed);
    const allowed = failedRules.length === 0;

    const blockers: PossessionBlocker[] = failedRules.map((f, idx) => ({
      id: `blocker-${idx + 1}`,
      ruleId: f.ruleId,
      description: f.blockingReason || `${f.ruleName} is incomplete.`,
      severity: f.ruleId === 'COMPENSATION_PAID' || f.ruleId === 'LEGAL_CLEARANCE' ? 'CRITICAL' : 'HIGH',
    }));

    const nextActions = [];
    if (failedRules.some((r) => r.ruleId === 'COMPENSATION_PAID')) {
      nextActions.push({
        id: 'act-comp',
        label: 'Disburse Remaining Compensation via PFMS DBT',
        actionType: 'RESOLVE_COMPENSATION' as const,
      });
    }
    if (failedRules.some((r) => r.ruleId === 'R_R_COMPLETED')) {
      nextActions.push({
        id: 'act-rr',
        label: 'Assign R&R Officer for Family Resettlement Housing',
        actionType: 'ASSIGN_RR_OFFICER' as const,
      });
    }
    if (failedRules.some((r) => r.ruleId === 'LEGAL_CLEARANCE')) {
      nextActions.push({
        id: 'act-legal',
        label: 'Fast-Track High Court Stay Order Clearance in Action Center',
        actionType: 'DISMISS_OBJECTION' as const,
      });
    }
    if (failedRules.some((r) => r.ruleId === 'DOCUMENT_COMPLETENESS')) {
      nextActions.push({
        id: 'act-doc',
        label: 'Resend Form 14 Possession Notice with Digital Acknowledgement',
        actionType: 'RESEND_NOTICE' as const,
      });
    }
    if (failedRules.some((r) => r.ruleId === 'ENCUMBRANCE_RESOLVED')) {
      nextActions.push({
        id: 'act-encumbrance',
        label: 'Negotiate Settlement & Upload NOC in Encumbrance Module',
        actionType: 'RESOLVE_ENCUMBRANCE' as const,
      });
    }

    return {
      allowed,
      parcelId: parcel.id,
      ulpin: parcel.ulpin,
      surveyNo: parcel.surveyNo,
      status: allowed ? 'READY_FOR_POSSESSION' : 'BLOCKED',
      preConditions: rules,
      blockers,
      message: allowed
        ? 'All statutory pre-conditions satisfied. Land parcel is ready for physical possession handover.'
        : `Possession blocked: ${failedRules.length} mandatory statutory pre-condition${failedRules.length > 1 ? 's' : ''} failed under RFCTLARR Act 2013 Section 38.`,
      nextActions,
      checkedAt: timestamp,
    };
  }

  /**
   * Maker-Checker Pre-Condition Override Function
   * Allows District Collector / Authority or LAO to request pre-condition override with mandatory justification.
   */
  public static overridePreConditions(
    parcelId: string,
    ruleId: string,
    justification: string,
    user: UserSession
  ): { success: boolean; message: string } {
    const isAuthorized = user.role === 'DISTRICT_AUTHORITY' || user.role === 'LAO' || user.role === 'STATE_ADMIN';

    if (!isAuthorized) {
      auditService.logEvent({
        actorName: user.name,
        actorRole: user.role,
        action: 'UNAUTHORIZED_POSSESSION_OVERRIDE_ATTEMPT',
        entityType: 'PossessionPreCondition',
        entityId: parcelId,
        reason: `PERMISSION DENIED: Role ${user.role} attempted unauthorized possession override on rule ${ruleId}.`,
      });

      return {
        success: false,
        message: `PERMISSION DENIED: Role [${user.role}] is not authorized to override statutory possession pre-conditions.`,
      };
    }

    auditService.logEvent({
      actorName: user.name,
      actorRole: user.role,
      action: 'POSSESSION_PRECONDITION_OVERRIDDEN',
      entityType: 'PossessionPreCondition',
      entityId: parcelId,
      oldValue: 'RULE_FAILED',
      newValue: 'OVERRIDDEN_BY_COLLECTOR',
      reason: `Statutory Override Granted by Collector: ${justification}`,
    });

    return {
      success: true,
      message: `Pre-condition rule [${ruleId}] overridden successfully by ${user.role}. Override audit event logged.`,
    };
  }
}
