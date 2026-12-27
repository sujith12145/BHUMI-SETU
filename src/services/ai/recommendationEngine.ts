import { ProjectRiskPrediction } from './riskEngine';

export interface DecisionRecommendation {
  id: string;
  projectId: string;
  projectName: string;
  action: string;
  reason: string;
  expectedImpact: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  responsibleRole: 'LAO' | 'REVENUE_OFFICER' | 'FINANCE_OFFICER' | 'DISTRICT_AUTHORITY' | 'PROJECT_AGENCY';
  deadline: string;
  evidence: string;
  targetTab: string;
}

export class RecommendationEngine {
  public generateRecommendations(prediction: ProjectRiskPrediction): DecisionRecommendation[] {
    const recs: DecisionRecommendation[] = [];

    if (prediction.riskScore >= 60) {
      recs.push({
        id: `rec-${prediction.projectId}-01`,
        projectId: prediction.projectId,
        projectName: prediction.projectName,
        action: 'Fast-track resolution of 18 disputed partition parcels in Guntur Special Revenue Bench',
        reason: '18 Title partition dispute parcels are blocking Section 20F Award Declaration',
        expectedImpact: 'Save 21–29 Days (Delay Reduction)',
        priority: 'CRITICAL',
        responsibleRole: 'DISTRICT_AUTHORITY',
        deadline: 'Target: 5 Days',
        evidence: 'Parcels P-018, P-021, P-034 in Tadikonda Sector',
        targetTab: 'action-center',
      });

      recs.push({
        id: `rec-${prediction.projectId}-02`,
        projectId: prediction.projectId,
        projectName: prediction.projectName,
        action: 'Bulk sign treasury digital certificates for ₹4.8 Cr pending compensation release',
        reason: '43 cleared disbursement files pending collector digital signature > 14 days',
        expectedImpact: 'Save 9–15 Days (Delay Reduction)',
        priority: 'CRITICAL',
        responsibleRole: 'FINANCE_OFFICER',
        deadline: 'Target: 48 Hours',
        evidence: '₹4.8 Cr Escrow Treasury Batch #TR-GNT-2026-88',
        targetTab: 'compensation',
      });

      recs.push({
        id: `rec-${prediction.projectId}-03`,
        projectId: prediction.projectId,
        projectName: prediction.projectName,
        action: 'Deploy spot field survey squad for 14 document area discrepancies',
        reason: '0.36a discrepancy in Survey 128/2 flagged by SIH 26018 OCR validation',
        expectedImpact: 'Save 7–10 Days (Quality Assurance)',
        priority: 'HIGH',
        responsibleRole: 'REVENUE_OFFICER',
        deadline: 'Target: 3 Days',
        evidence: '14 Flagged Survey Files in Mangalagiri Mandal',
        targetTab: 'land-records',
      });

      recs.push({
        id: `rec-${prediction.projectId}-04`,
        projectId: prediction.projectId,
        projectName: prediction.projectName,
        action: 'Obtain Gram Sabha layout clearance for Mangalagiri Model R&R Colony Phase 2',
        reason: 'R&R Housing allotments pending Gram Sabha certification for 1,240 families',
        expectedImpact: 'Save 5–10 Days (R&R Clearance)',
        priority: 'HIGH',
        responsibleRole: 'LAO',
        deadline: 'Target: 7 Days',
        evidence: 'Mangalagiri Colony Phase 2 Layout Plan',
        targetTab: 'rr-center',
      });
    }

    return recs;
  }
}

export const recommendationEngine = new RecommendationEngine();
