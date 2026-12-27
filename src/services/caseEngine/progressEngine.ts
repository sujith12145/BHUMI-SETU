// ============================================================================
// BHUMI-SETU — PROJECT PROGRESS ENGINE
// Dual Progress Evaluation: Stage Milestone Progress vs Real Operational Progress
// ============================================================================

import {
  AcquisitionCase,
  AcquisitionStage,
} from '../../types/acquisitionCaseTypes';
import { STAGE_ORDER } from './stageRules';

export interface ProgressResult {
  stageProgressPct: number;
  operationalProgressPct: number;
  explanation: string;
  operationalBreakdown: {
    parcelVerification: { score: number; weight: number; contribution: number; detail: string };
    notificationCoverage: { score: number; weight: number; contribution: number; detail: string };
    objectionResolution: { score: number; weight: number; contribution: number; detail: string };
    awardCompletion: { score: number; weight: number; contribution: number; detail: string };
    compensationPayment: { score: number; weight: number; contribution: number; detail: string };
    rrCompletion: { score: number; weight: number; contribution: number; detail: string };
    possessionTakeover: { score: number; weight: number; contribution: number; detail: string };
  };
}

export class ProgressEngine {
  /**
   * Compute Stage Progress and Operational Progress for an AcquisitionCase
   */
  public computeProgress(c: AcquisitionCase): ProgressResult {
    // 1. Stage Milestone Progress
    const totalStages = STAGE_ORDER.length;
    let completedStagesCount = 0;
    STAGE_ORDER.forEach((stageCode: AcquisitionStage) => {
      if (c.stages[stageCode]?.status === 'COMPLETED') {
        completedStagesCount++;
      }
    });
    const stageProgressPct = Math.round((completedStagesCount / totalStages) * 100);

    // 2. Real Operational Progress Dimensions
    const totalParcels = Math.max(1, c.totalParcelsCount);
    const verifiedParcels = c.verifiedParcelsCount || 0;
    const parcelVerificationScore = Math.min(100, Math.round((verifiedParcels / totalParcels) * 100));

    // Notification coverage (affected parcels in published notifications / total)
    const notifiedParcels = new Set<string>();
    c.notifications.filter((n) => n.status === 'PUBLISHED').forEach((n) => {
      n.affectedParcels.forEach((pid) => notifiedParcels.add(pid));
    });
    const notificationCoverageScore = Math.min(100, Math.round((notifiedParcels.size / totalParcels) * 100));

    // Objection resolution (resolved or rejected / total objections)
    const totalObjections = c.objections.length;
    const resolvedObjections = c.objections.filter(
      (o) => o.status === 'RESOLVED' || o.status === 'REJECTED' || o.status === 'WITHDRAWN'
    ).length;
    const objectionResolutionScore = totalObjections > 0 ? Math.round((resolvedObjections / totalObjections) * 100) : 100;

    // Award completion (parcels with declared award / total)
    const awardedParcels = c.awards.filter((a) => a.status === 'APPROVED' || a.status === 'DECLARED').length;
    const awardCompletionScore = Math.min(100, Math.round((awardedParcels / totalParcels) * 100));

    // Compensation disbursement (disbursed amount / assessed amount)
    const totalAssessed = c.compensationRecords.reduce((sum, r) => sum + r.assessedAmount, 0) || 1;
    const totalDisbursed = c.compensationRecords
      .filter((r) => r.status === 'COMPLETED')
      .reduce((sum, r) => sum + r.disbursedAmount, 0);
    const compensationPaymentScore = Math.min(100, Math.round((totalDisbursed / totalAssessed) * 100));

    // R&R completion (settled families / total affected families)
    const totalRR = c.rrRecords.length;
    const completedRR = c.rrRecords.filter((r) => r.status === 'COMPLETED').length;
    const rrCompletionScore = totalRR > 0 ? Math.round((completedRR / totalRR) * 100) : 75;

    // Possession takeover (verified possession parcels / total)
    const completedPossession = c.possessionRecords.filter((p) => p.status === 'COMPLETED').length;
    const possessionTakeoverScore = Math.min(100, Math.round((completedPossession / totalParcels) * 100));

    // Weights: Verification 20%, Notification 15%, Objections 15%, Award 15%, Comp 15%, R&R 10%, Possession 10%
    const operationalProgressPct = Math.round(
      parcelVerificationScore * 0.20 +
      notificationCoverageScore * 0.15 +
      objectionResolutionScore * 0.15 +
      awardCompletionScore * 0.15 +
      compensationPaymentScore * 0.15 +
      rrCompletionScore * 0.10 +
      possessionTakeoverScore * 0.10
    );

    const explanation =
      `Stage Progress is ${stageProgressPct}% (${completedStagesCount}/${totalStages} administrative milestones completed). ` +
      `Operational Progress is ${operationalProgressPct}%, reflecting actual ground execution: ` +
      `Land Records Verified (${parcelVerificationScore}%), Gazette Coverage (${notificationCoverageScore}%), ` +
      `Objections Resolved (${objectionResolutionScore}%), Awards Declared (${awardCompletionScore}%), ` +
      `Compensation Disbursed (${compensationPaymentScore}%), R&R Settled (${rrCompletionScore}%), ` +
      `and Physical Possession Taken (${possessionTakeoverScore}%).`;

    return {
      stageProgressPct,
      operationalProgressPct,
      explanation,
      operationalBreakdown: {
        parcelVerification: {
          score: parcelVerificationScore,
          weight: 0.20,
          contribution: Math.round(parcelVerificationScore * 0.20),
          detail: `${verifiedParcels}/${totalParcels} Parcels Verified`,
        },
        notificationCoverage: {
          score: notificationCoverageScore,
          weight: 0.15,
          contribution: Math.round(notificationCoverageScore * 0.15),
          detail: `${notifiedParcels.size}/${totalParcels} Covered in Gazette`,
        },
        objectionResolution: {
          score: objectionResolutionScore,
          weight: 0.15,
          contribution: Math.round(objectionResolutionScore * 0.15),
          detail: `${resolvedObjections}/${totalObjections || 0} Objections Concluded`,
        },
        awardCompletion: {
          score: awardCompletionScore,
          weight: 0.15,
          contribution: Math.round(awardCompletionScore * 0.15),
          detail: `${awardedParcels}/${totalParcels} Awards Approved`,
        },
        compensationPayment: {
          score: compensationPaymentScore,
          weight: 0.15,
          contribution: Math.round(compensationPaymentScore * 0.15),
          detail: `₹${(totalDisbursed / 10000000).toFixed(2)} Cr Disbursed via PFMS`,
        },
        rrCompletion: {
          score: rrCompletionScore,
          weight: 0.10,
          contribution: Math.round(rrCompletionScore * 0.10),
          detail: `${completedRR}/${totalRR || 0} Families Resettled`,
        },
        possessionTakeover: {
          score: possessionTakeoverScore,
          weight: 0.10,
          contribution: Math.round(possessionTakeoverScore * 0.10),
          detail: `${completedPossession}/${totalParcels} Parcels Handed Over`,
        },
      },
    };
  }
}

export const progressEngine = new ProgressEngine();
