// ============================================================================
// BHUMI-SETU — SLA & ESCALATION ENGINE
// Statutory Timeframes & 5-Tier Administrative Escalation Matrix
// ============================================================================

import {
  AcquisitionStage,
  SLAStatus,
  EscalationLevel,
  StageSLA,
} from '../../types/acquisitionCaseTypes';
import { Role } from '../../auth/types';

export interface EscalationPolicy {
  stage: AcquisitionStage;
  slaDays: number;
  initialRole: Role;
  supervisorRole: Role;
  districtRole: Role;
  stateRole: Role;
  centralRole: Role;
}

export const STAGE_ESCALATION_POLICIES: Record<AcquisitionStage, EscalationPolicy> = {
  PROPOSAL: {
    stage: 'PROPOSAL',
    slaDays: 7,
    initialRole: 'PROJECT_AGENCY',
    supervisorRole: 'LAO',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  SCRUTINY: {
    stage: 'SCRUTINY',
    slaDays: 10,
    initialRole: 'DISTRICT_AUTHORITY',
    supervisorRole: 'DISTRICT_AUTHORITY',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  LAND_IDENTIFICATION: {
    stage: 'LAND_IDENTIFICATION',
    slaDays: 14,
    initialRole: 'REVENUE_OFFICER',
    supervisorRole: 'LAO',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  LAND_VERIFICATION: {
    stage: 'LAND_VERIFICATION',
    slaDays: 21,
    initialRole: 'REVENUE_OFFICER',
    supervisorRole: 'LAO',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  GIS_VALIDATION: {
    stage: 'GIS_VALIDATION',
    slaDays: 14,
    initialRole: 'LAO',
    supervisorRole: 'LAO',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  LEGAL_CHECK: {
    stage: 'LEGAL_CHECK',
    slaDays: 14,
    initialRole: 'LAO',
    supervisorRole: 'LAO',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  NOTIFICATION: {
    stage: 'NOTIFICATION',
    slaDays: 21,
    initialRole: 'DISTRICT_AUTHORITY',
    supervisorRole: 'DISTRICT_AUTHORITY',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  OBJECTION: {
    stage: 'OBJECTION',
    slaDays: 30,
    initialRole: 'LAO',
    supervisorRole: 'LAO',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  HEARING: {
    stage: 'HEARING',
    slaDays: 14,
    initialRole: 'LAO',
    supervisorRole: 'DISTRICT_AUTHORITY',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  VALUATION: {
    stage: 'VALUATION',
    slaDays: 15,
    initialRole: 'REVENUE_OFFICER',
    supervisorRole: 'LAO',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  AWARD: {
    stage: 'AWARD',
    slaDays: 14,
    initialRole: 'DISTRICT_AUTHORITY',
    supervisorRole: 'DISTRICT_AUTHORITY',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  COMPENSATION: {
    stage: 'COMPENSATION',
    slaDays: 10,
    initialRole: 'FINANCE_OFFICER',
    supervisorRole: 'DISTRICT_AUTHORITY',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  RR: {
    stage: 'RR',
    slaDays: 30,
    initialRole: 'RR_OFFICER',
    supervisorRole: 'DISTRICT_AUTHORITY',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  POSSESSION: {
    stage: 'POSSESSION',
    slaDays: 7,
    initialRole: 'FIELD_OFFICER',
    supervisorRole: 'LAO',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  HANDOVER: {
    stage: 'HANDOVER',
    slaDays: 5,
    initialRole: 'STATE_ADMIN',
    supervisorRole: 'STATE_ADMIN',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
  CLOSED: {
    stage: 'CLOSED',
    slaDays: 10,
    initialRole: 'CENTRAL_MINISTRY',
    supervisorRole: 'CENTRAL_MINISTRY',
    districtRole: 'DISTRICT_AUTHORITY',
    stateRole: 'STATE_ADMIN',
    centralRole: 'CENTRAL_MINISTRY',
  },
};

export class SLAEscalationEngine {
  /**
   * Compute SLA status and escalation level based on dates
   */
  public evaluateSLA(
    stage: AcquisitionStage,
    startedAt: string,
    dueAt: string,
    completedAt?: string,
    referenceNow?: Date
  ): StageSLA {
    const now = referenceNow || new Date();
    const dueDate = new Date(dueAt);
    const policy = STAGE_ESCALATION_POLICIES[stage];
    const slaDays = policy.slaDays;

    if (completedAt) {
      const compDate = new Date(completedAt);
      const isBreached = compDate > dueDate;
      const diffDays = Math.max(0, Math.ceil((compDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)));
      return {
        stage,
        slaDays,
        startedAt,
        dueAt,
        completedAt,
        status: isBreached ? 'BREACHED' : 'ON_TRACK',
        currentEscalationLevel: isBreached ? 'SUPERVISOR' : 'OFFICER',
        breachDays: diffDays,
      };
    }

    const diffTime = dueDate.getTime() - now.getTime();
    const remainingDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (remainingDays > 3) {
      return {
        stage,
        slaDays,
        startedAt,
        dueAt,
        status: 'ON_TRACK',
        currentEscalationLevel: 'OFFICER',
        breachDays: 0,
      };
    }

    if (remainingDays >= 0 && remainingDays <= 3) {
      return {
        stage,
        slaDays,
        startedAt,
        dueAt,
        status: 'DUE_SOON',
        currentEscalationLevel: 'OFFICER',
        breachDays: 0,
      };
    }

    // Overdue or Breached
    const overdueDays = Math.abs(remainingDays);
    let escalationLevel: EscalationLevel = 'OFFICER';

    if (overdueDays <= 3) {
      escalationLevel = 'OFFICER';
    } else if (overdueDays <= 7) {
      escalationLevel = 'SUPERVISOR';
    } else if (overdueDays <= 14) {
      escalationLevel = 'DISTRICT';
    } else if (overdueDays <= 30) {
      escalationLevel = 'STATE';
    } else {
      escalationLevel = 'CENTRAL';
    }

    return {
      stage,
      slaDays,
      startedAt,
      dueAt,
      status: overdueDays > 7 ? 'BREACHED' : 'OVERDUE',
      currentEscalationLevel: escalationLevel,
      breachDays: overdueDays,
    };
  }

  /**
   * Determine the target role for an escalation level
   */
  public getEscalatedRole(stage: AcquisitionStage, level: EscalationLevel): Role {
    const policy = STAGE_ESCALATION_POLICIES[stage];
    switch (level) {
      case 'OFFICER':
        return policy.initialRole;
      case 'SUPERVISOR':
        return policy.supervisorRole;
      case 'DISTRICT':
        return policy.districtRole;
      case 'STATE':
        return policy.stateRole;
      case 'CENTRAL':
        return policy.centralRole;
    }
  }
}

export const slaEscalationEngine = new SLAEscalationEngine();
