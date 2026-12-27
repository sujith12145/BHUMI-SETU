import { ProjectRiskPrediction, FactorContribution } from './riskEngine';

export interface EvidenceRecord {
  id: string;
  type: 'PARCEL' | 'DOCUMENT' | 'DISPUTE' | 'COMPENSATION' | 'FIELD_PHOTO';
  title: string;
  subtitle: string;
  impactText: string;
  status: string;
  navTarget: string;
}

export interface ExplainabilityBreakdown {
  projectId: string;
  projectName: string;
  riskScore: number;
  riskLevel: string;
  predictedDelayDays: number;
  explanationTitle: string;
  explanationSubtitle: string;
  topFactors: FactorContribution[];
  underlyingEvidence: EvidenceRecord[];
}

export class ExplainabilityEngine {
  public generateBreakdown(prediction: ProjectRiskPrediction): ExplainabilityBreakdown {
    const sortedFactors = [...prediction.factors].sort((a, b) => b.pointsAdded - a.pointsAdded);

    const underlyingEvidence: EvidenceRecord[] = [
      {
        id: 'ev-101',
        type: 'COMPENSATION',
        title: '₹4.8 Cr Pending Treasury Release',
        subtitle: '43 Disbursement Files in Tadikonda Mandal',
        impactText: '+24 Days Delay Impact',
        status: 'PENDING_DIGITAL_SIGNATURE',
        navTarget: 'compensation',
      },
      {
        id: 'ev-102',
        type: 'DISPUTE',
        title: '18 Title Partition Disputes',
        subtitle: 'Survey Nos 142/2B, 145/1 in Guntur Sector',
        impactText: '+19 Days Delay Impact',
        status: 'SPECIAL_BENCH_PENDING',
        navTarget: 'gis-map',
      },
      {
        id: 'ev-103',
        type: 'DISPUTE',
        title: '6 High Court Interim Stay Orders',
        subtitle: 'AP High Court Cause List Case #W.P. 14209/2026',
        impactText: '+16 Days Delay Impact',
        status: 'HIGH_COURT_STAY',
        navTarget: 'action-center',
      },
      {
        id: 'ev-104',
        type: 'PARCEL',
        title: '2 R&R Layout Clearances Overdue',
        subtitle: 'Mangalagiri Model R&R Colony Phase 2',
        impactText: '+12 Days Delay Impact',
        status: 'GRAM_SABHA_PENDING',
        navTarget: 'rr-center',
      },
      {
        id: 'ev-105',
        type: 'DOCUMENT',
        title: '14 Document Area Mismatches',
        subtitle: '0.36a Variance in Survey 128/2 (Adangal vs OCR)',
        impactText: '+8 Days Delay Impact',
        status: 'OCR_AUDIT_FLAGGED',
        navTarget: 'land-records',
      },
    ];

    return {
      projectId: prediction.projectId,
      projectName: prediction.projectName,
      riskScore: prediction.riskScore,
      riskLevel: prediction.riskLevel,
      predictedDelayDays: prediction.predictedDelayDays,
      explanationTitle: `WHY IS THIS PROJECT DELAYED?`,
      explanationSubtitle: `Mathematical breakdown of ${prediction.riskScore}/100 (${prediction.riskLevel}) Risk Score & +${prediction.predictedDelayDays} Days Delay Forecast`,
      topFactors: sortedFactors,
      underlyingEvidence,
    };
  }
}

export const explainabilityEngine = new ExplainabilityEngine();
