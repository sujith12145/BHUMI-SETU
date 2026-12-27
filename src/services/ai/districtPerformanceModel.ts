// BHUMI-SETU District Performance Score Model

export type DistrictPerformanceTier = 'ELITE' | 'HIGH_PERFORMING' | 'MODERATE' | 'LAGGING';

export interface DistrictPerformanceInput {
  districtId: string;
  districtName: string;
  stateName: string;
  avgProcessingTimeDays: number;            // Lower is better (target: 30d)
  compensationDisbursementRatePct: number; // Higher is better (0-100)
  rrCompletionRatePct: number;             // Higher is better (0-100)
  grievanceResolutionRatePct: number;       // Higher is better (0-100)
  slaComplianceRatePct: number;            // Higher is better (0-100)
}

export interface DistrictPerformanceOutput {
  districtId: string;
  districtName: string;
  stateName: string;
  performanceScore: number;                 // 0 - 100
  performanceTier: DistrictPerformanceTier;
  keyBottlenecks: string[];
  recommendedIntervention: string;
  calculatedAt: string;
}

class DistrictPerformanceModel {
  public predictDistrictPerformance(input: DistrictPerformanceInput): DistrictPerformanceOutput {
    // 1. Normalize processing time score (30d = 100 pts, 60d = 0 pts)
    const processingTimeScore = Math.max(0, Math.min(100, Math.round(((60 - input.avgProcessingTimeDays) / 30) * 100)));

    // 2. Weighted Score Components (Total = 100%)
    // - Compensation Disbursement Rate: 25%
    // - SLA Compliance Rate: 25%
    // - R&R Completion Rate: 20%
    // - Grievance Resolution Rate: 15%
    // - Processing Time Score: 15%
    const score =
      input.compensationDisbursementRatePct * 0.25 +
      input.slaComplianceRatePct * 0.25 +
      input.rrCompletionRatePct * 0.20 +
      input.grievanceResolutionRatePct * 0.15 +
      processingTimeScore * 0.15;

    const performanceScore = Math.min(99, Math.max(10, Math.round(score)));

    let performanceTier: DistrictPerformanceTier = 'LAGGING';
    if (performanceScore >= 85) performanceTier = 'ELITE';
    else if (performanceScore >= 70) performanceTier = 'HIGH_PERFORMING';
    else if (performanceScore >= 50) performanceTier = 'MODERATE';

    const bottlenecks: string[] = [];
    if (input.compensationDisbursementRatePct < 70) {
      bottlenecks.push(`Compensation Disbursement Lag (${input.compensationDisbursementRatePct}% released)`);
    }
    if (input.slaComplianceRatePct < 75) {
      bottlenecks.push(`SLA Compliance Breaches (${input.slaComplianceRatePct}% compliant)`);
    }
    if (input.rrCompletionRatePct < 65) {
      bottlenecks.push(`R&R Resettlement Backlog (${input.rrCompletionRatePct}% completed)`);
    }
    if (input.avgProcessingTimeDays > 40) {
      bottlenecks.push(`High Average Processing Time (${input.avgProcessingTimeDays} days/stage)`);
    }

    let recommendedIntervention = 'Maintain current SLA performance monitoring';
    if (performanceTier === 'LAGGING') {
      recommendedIntervention = `Deploy Special Task Force to ${input.districtName} for Treasury & Tribunal clearance`;
    } else if (input.compensationDisbursementRatePct < 70) {
      recommendedIntervention = `Authorize bulk digital signature releasing ₹18 Cr treasury funds in ${input.districtName}`;
    } else if (input.rrCompletionRatePct < 65) {
      recommendedIntervention = `Expedite Gram Sabha layout sanctions for model R&R colonies in ${input.districtName}`;
    }

    return {
      districtId: input.districtId,
      districtName: input.districtName,
      stateName: input.stateName,
      performanceScore,
      performanceTier,
      keyBottlenecks: bottlenecks.length > 0 ? bottlenecks : ['Operating within benchmark targets'],
      recommendedIntervention,
      calculatedAt: new Date().toISOString(),
    };
  }
}

export const districtPerformanceModel = new DistrictPerformanceModel();
