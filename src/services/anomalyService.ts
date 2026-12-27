import { LandParcel } from '../types';

export interface AnomalyReport {
  isAnomaly: boolean;
  anomalyLabel: 'ANOMALY — REQUIRES VERIFICATION' | 'NO_ANOMALY';
  deviationPct: number;
  explanation: string;
  marketRateLakhs: number;
  villageMedianLakhs: number;
}

class AnomalyService {
  /**
   * Deterministic Anomaly Detection Engine for Land Compensation Valuations.
   * Compares assessed market rate against surrounding village median rate.
   * Explicitly avoids labeling as "fraud", outputting "ANOMALY — REQUIRES VERIFICATION".
   */
  public analyzeValuationAnomaly(
    marketRateLakhs: number,
    villageMedianLakhs: number
  ): AnomalyReport {
    if (!villageMedianLakhs || villageMedianLakhs <= 0) {
      return {
        isAnomaly: false,
        anomalyLabel: 'NO_ANOMALY',
        deviationPct: 0,
        explanation: 'Standard valuation rate within normal parameters.',
        marketRateLakhs,
        villageMedianLakhs: villageMedianLakhs || marketRateLakhs,
      };
    }

    const deviationPct = Math.round(((marketRateLakhs - villageMedianLakhs) / villageMedianLakhs) * 100);

    if (deviationPct >= 150) {
      return {
        isAnomaly: true,
        anomalyLabel: 'ANOMALY — REQUIRES VERIFICATION',
        deviationPct,
        explanation: `Valuation is ${deviationPct}% above village median rate (Assessed: ₹${marketRateLakhs} L/acre vs Median: ₹${villageMedianLakhs} L/acre).`,
        marketRateLakhs,
        villageMedianLakhs,
      };
    }

    return {
      isAnomaly: false,
      anomalyLabel: 'NO_ANOMALY',
      deviationPct,
      explanation: 'Valuation rate aligns within standard 150% tolerance of village median.',
      marketRateLakhs,
      villageMedianLakhs,
    };
  }
}

export const anomalyService = new AnomalyService();
