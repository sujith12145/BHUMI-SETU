import { ObjectionRecord } from './types';
import { objectionService } from './objectionService';
import { alertNotificationService } from '../alertNotificationService';

export interface SLAStatusReport {
  objectionId: string;
  objectionNumber: string;
  daysElapsed: number;
  schedulingDaysRemaining: number;
  hearingDaysRemaining: number;
  decisionDaysRemaining: number;
  isBreached15Day: boolean; // Overdue for scheduling
  isBreached30Day: boolean; // Overdue for hearing
  isBreached45Day: boolean; // Overdue for disposal -> Collector Escalation
  isBreached60Day: boolean; // Overdue >60d -> State Escalation
  slaLevel: 'NORMAL' | 'WARNING' | 'BREACHED_COLLECTOR' | 'BREACHED_STATE';
}

class SLAEscalationService {
  /**
   * Evaluate SLA timers for an objection
   */
  evaluateSLA(objection: ObjectionRecord): SLAStatusReport {
    const created = new Date(objection.createdAt).getTime();
    const now = new Date().getTime();
    const diffDays = Math.floor((now - created) / (1000 * 60 * 60 * 24));

    const isBreached15Day = diffDays > 15 && objection.status === 'SUBMITTED';
    const isBreached30Day = diffDays > 30 && objection.status !== 'DISPOSED';
    const isBreached45Day = diffDays > 45 && objection.status !== 'DISPOSED';
    const isBreached60Day = diffDays > 60 && objection.status !== 'DISPOSED';

    let slaLevel: SLAStatusReport['slaLevel'] = 'NORMAL';
    if (diffDays >= 20 && diffDays <= 45) slaLevel = 'WARNING';
    if (isBreached45Day) slaLevel = 'BREACHED_COLLECTOR';
    if (isBreached60Day) slaLevel = 'BREACHED_STATE';

    return {
      objectionId: objection.id,
      objectionNumber: objection.objectionNumber,
      daysElapsed: diffDays,
      schedulingDaysRemaining: Math.max(0, 15 - diffDays),
      hearingDaysRemaining: Math.max(0, 30 - diffDays),
      decisionDaysRemaining: Math.max(0, 45 - diffDays),
      isBreached15Day,
      isBreached30Day,
      isBreached45Day,
      isBreached60Day,
      slaLevel,
    };
  }

  /**
   * Run automated SLA breach audit sweep and dispatch alerts to District Collector & State Authorities
   */
  runSLASweep(): {
    totalChecked: number;
    collectorEscalations: number;
    stateEscalations: number;
    escalatedObjections: ObjectionRecord[];
  } {
    const objections = objectionService.getObjections();
    let collectorCount = 0;
    let stateCount = 0;
    const escalatedObjections: ObjectionRecord[] = [];

    objections.forEach((obj) => {
      if (obj.status === 'DISPOSED') return;

      const sla = this.evaluateSLA(obj);

      if (sla.isBreached45Day && !obj.isEscalatedToCollector) {
        obj.isEscalatedToCollector = true;
        collectorCount++;
        escalatedObjections.push(obj);

        alertNotificationService.createAlert({
          type: 'SLA_BREACH',
          title: `CRITICAL SLA ESCALATION: Objection ${obj.objectionNumber} overdue (>45 Days)`,
          message: `Objection ${obj.objectionNumber} (Parcel ${obj.parcelSurveyNumber}, ${obj.villageName}) has breached 45-day statutory limit. Auto-escalated to District Collector.`,
          severity: 'HIGH',
          entityId: obj.id,
          entityType: 'OBJECTION',
        });
      }

      if (sla.isBreached60Day && !obj.isEscalatedToState) {
        obj.isEscalatedToState = true;
        stateCount++;
        if (!escalatedObjections.includes(obj)) escalatedObjections.push(obj);

        alertNotificationService.createAlert({
          type: 'SYSTEM_FAILURE',
          title: `STATE LEVEL ESCALATION: Objection ${obj.objectionNumber} severely overdue (>60 Days)`,
          message: `Objection ${obj.objectionNumber} in ${obj.districtName} district overdue >60 days. Escalated to State Revenue & Land Reforms Secretary.`,
          severity: 'CRITICAL',
          entityId: obj.id,
          entityType: 'OBJECTION',
        });
      }
    });

    return {
      totalChecked: objections.length,
      collectorEscalations: collectorCount,
      stateEscalations: stateCount,
      escalatedObjections,
    };
  }
}

export const slaEscalationService = new SLAEscalationService();
