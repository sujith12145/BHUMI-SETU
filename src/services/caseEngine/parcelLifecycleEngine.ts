// ============================================================================
// BHUMI-SETU — PARCEL ACQUISITION LIFECYCLE ENGINE
// Independent 13-State Parcel Lifecycle & State Progression
// ============================================================================

import {
  ParcelAcquisitionStatus,
  AcquisitionCase,
} from '../../types/acquisitionCaseTypes';
import { LandParcel } from '../../types';

export const PARCEL_LIFECYCLE_ORDER: ParcelAcquisitionStatus[] = [
  'IDENTIFIED',
  'VERIFIED',
  'INCLUDED_IN_NOTIFICATION',
  'OBJECTION_PENDING',
  'OBJECTION_RESOLVED',
  'AWARD_PENDING',
  'AWARDED',
  'COMPENSATION_PENDING',
  'COMPENSATION_PAID',
  'RR_PENDING',
  'RR_COMPLETED',
  'POSSESSION_PENDING',
  'POSSESSION_COMPLETED',
];

export interface ParcelLifecycleState {
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  status: ParcelAcquisitionStatus;
  isBlocked: boolean;
  blockerReason?: string;
  stayOrderActive: boolean;
  compensationStatus: 'NOT_ASSESSED' | 'ASSESSED' | 'PAID' | 'FAILED';
  possessionTaken: boolean;
  history: Array<{
    status: ParcelAcquisitionStatus;
    timestamp: string;
    actor: string;
    remarks: string;
  }>;
}

export class ParcelLifecycleEngine {
  /**
   * Determine the current lifecycle status for a given parcel based on case records
   */
  public determineParcelStatus(parcel: LandParcel, c: AcquisitionCase): ParcelLifecycleState {
    const parcelId = parcel.id;
    const history: ParcelLifecycleState['history'] = [
      {
        status: 'IDENTIFIED',
        timestamp: '2026-01-10T10:00:00Z',
        actor: 'Revenue Officer (Survey Demarcation)',
        remarks: 'Survey number identified under corridor acquisition DPR',
      },
    ];

    // Check stay order
    const stay = c.courtCases.find((cc) => cc.parcelId === parcelId && cc.status === 'STAY');
    const hasStay = !!stay;

    // Check objection
    const objection = c.objections.find((o) => o.parcelId === parcelId);
    const hasUnresolvedObjection = objection && (objection.status !== 'RESOLVED' && objection.status !== 'REJECTED' && objection.status !== 'WITHDRAWN');

    // Check notification
    const notification = c.notifications.find((n) => n.affectedParcels.includes(parcelId) && n.status === 'PUBLISHED');

    // Check award
    const award = c.awards.find((a) => a.parcelId === parcelId && (a.status === 'APPROVED' || a.status === 'DECLARED'));

    // Check compensation
    const comp = c.compensationRecords.find((cr) => cr.parcelId === parcelId);
    const isCompPaid = comp?.status === 'COMPLETED';
    const isCompFailed = comp?.status === 'FAILED';

    // Check R&R
    const rr = c.rrRecords.find((r) => r.parcelId === parcelId);
    const isRRCompleted = rr?.status === 'COMPLETED';

    // Check possession
    const possession = c.possessionRecords.find((pr) => pr.parcelId === parcelId && pr.status === 'COMPLETED');
    const isPossessionDone = !!possession;

    let status: ParcelAcquisitionStatus = 'IDENTIFIED';
    let isBlocked = false;
    let blockerReason: string | undefined = undefined;

    if (hasStay) {
      isBlocked = true;
      blockerReason = `High Court stay order active (${stay?.caseNumber || 'Injunction'})`;
    }

    // Progression logic
    if ((parcel.status as string) === 'VERIFIED' || parcel.status !== 'IDENTIFIED' || parcel.riskLevel !== 'HIGH') {
      status = 'VERIFIED';
    }

    if (notification) {
      status = 'INCLUDED_IN_NOTIFICATION';
    }

    if (objection) {
      if (hasUnresolvedObjection) {
        status = 'OBJECTION_PENDING';
        if (!isBlocked) {
          isBlocked = true;
          blockerReason = `Objection filed by ${objection.applicant}: ${objection.category}`;
        }
      } else {
        status = 'OBJECTION_RESOLVED';
      }
    }

    if (award) {
      status = 'AWARDED';
    } else if (status === 'OBJECTION_RESOLVED' || (notification && !objection)) {
      status = 'AWARD_PENDING';
    }

    if (comp) {
      if (isCompPaid) {
        status = 'COMPENSATION_PAID';
      } else if (isCompFailed) {
        status = 'COMPENSATION_PENDING';
        isBlocked = true;
        blockerReason = `PFMS DBT transfer failed: ${comp.failureReason || 'Account error'}`;
      } else {
        status = 'COMPENSATION_PENDING';
      }
    }

    if (rr) {
      if (isRRCompleted) {
        status = 'RR_COMPLETED';
      } else if (status === 'COMPENSATION_PAID') {
        status = 'RR_PENDING';
      }
    }

    if (isPossessionDone) {
      status = 'POSSESSION_COMPLETED';
    } else if (status === 'RR_COMPLETED' || (status === 'COMPENSATION_PAID' && !rr)) {
      status = 'POSSESSION_PENDING';
    }

    return {
      parcelId,
      ulpin: parcel.ulpin,
      surveyNo: parcel.surveyNo,
      village: parcel.village,
      status,
      isBlocked,
      blockerReason,
      stayOrderActive: hasStay,
      compensationStatus: isCompPaid ? 'PAID' : isCompFailed ? 'FAILED' : comp ? 'ASSESSED' : 'NOT_ASSESSED',
      possessionTaken: isPossessionDone,
      history,
    };
  }

  /**
   * Aggregate parcel metrics for a project
   */
  public aggregateParcelMetrics(parcels: LandParcel[], c: AcquisitionCase) {
    const states = parcels.map((p) => this.determineParcelStatus(p, c));
    const distribution: Record<ParcelAcquisitionStatus, number> = {
      IDENTIFIED: 0,
      VERIFIED: 0,
      INCLUDED_IN_NOTIFICATION: 0,
      OBJECTION_PENDING: 0,
      OBJECTION_RESOLVED: 0,
      AWARD_PENDING: 0,
      AWARDED: 0,
      COMPENSATION_PENDING: 0,
      COMPENSATION_PAID: 0,
      RR_PENDING: 0,
      RR_COMPLETED: 0,
      POSSESSION_PENDING: 0,
      POSSESSION_COMPLETED: 0,
    };

    states.forEach((s) => {
      distribution[s.status] = (distribution[s.status] || 0) + 1;
    });

    const blockedCount = states.filter((s) => s.isBlocked).length;
    const possessionCompletedCount = states.filter((s) => s.status === 'POSSESSION_COMPLETED').length;

    return {
      total: states.length,
      distribution,
      blockedCount,
      possessionCompletedCount,
      states,
    };
  }
}

export const parcelLifecycleEngine = new ParcelLifecycleEngine();
