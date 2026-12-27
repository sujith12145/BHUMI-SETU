import { Project, LandParcel } from '../../data/mockData';

export interface RawFeatureInput {
  projectId: string;
  projectName: string;
  projectType?: 'Highways' | 'Railways' | 'Solar/Energy' | 'Aviation' | 'Industrial';
  landAreaAcres?: number;
  affectedFamiliesCount?: number;
  compensationPendingPct?: number;       // 0-100%
  approvalTimelineDays?: number;         // Days variance
  legalDisputesCount?: number;           // Count of active court cases
  possessionPendingPct?: number;         // 0-100%
  rrProgressPct?: number;                // 0-100%
  stakeholderResponsivenessScore?: number; // 0-100
  historicalPerformanceScore?: number;   // 0-100
  documentCompletenessPct?: number;      // 0-100%
  notificationDelayDays?: number;        // SLA delay
  ownershipConflictsCount?: number;       // Disputed parcels count
}

export interface NormalizedFeatures {
  disputesScore: number;       // 0 - 100
  compPendingScore: number;    // 0 - 100
  docMismatchScore: number;    // 0 - 100
  legalDisputesScore: number;  // 0 - 100
  rrPendingScore: number;      // 0 - 100
  possessionScore: number;     // 0 - 100
  notifDelayScore: number;     // 0 - 100
  timelineScore: number;       // 0 - 100
  historicalScore: number;     // 0 - 100
  areaScaleScore: number;      // 0 - 100
  familyDensityScore: number;  // 0 - 100
  responsivenessScore: number; // 0 - 100
  sectorTypeScore: number;     // 0 - 100
}

export interface InputSnapshot {
  timestamp: string;
  projectId: string;
  rawParams: RawFeatureInput;
  normalizedFeatures: NormalizedFeatures;
  featureVersion: string;
}

export class FeatureEngine {
  public extractAndNormalize(input: RawFeatureInput): { features: NormalizedFeatures; snapshot: InputSnapshot } {
    const disputesScore = input.ownershipConflictsCount !== undefined 
      ? Math.min(100, input.ownershipConflictsCount * 5.5) 
      : 81;

    const compPendingScore = input.compensationPendingPct !== undefined 
      ? input.compensationPendingPct 
      : 72;

    const docMismatchScore = input.documentCompletenessPct !== undefined 
      ? (100 - input.documentCompletenessPct) 
      : 45;

    const legalDisputesScore = input.legalDisputesCount !== undefined 
      ? Math.min(100, input.legalDisputesCount * 8) 
      : 65;

    const rrPendingScore = input.rrProgressPct !== undefined 
      ? (100 - input.rrProgressPct) 
      : 55;

    const possessionScore = input.possessionPendingPct !== undefined 
      ? input.possessionPendingPct 
      : 60;

    const notifDelayScore = input.notificationDelayDays !== undefined 
      ? Math.min(100, input.notificationDelayDays * 4) 
      : 50;

    const timelineScore = input.approvalTimelineDays !== undefined 
      ? Math.min(100, input.approvalTimelineDays * 3) 
      : 40;

    const historicalScore = input.historicalPerformanceScore !== undefined 
      ? (100 - input.historicalPerformanceScore) 
      : 35;

    const areaScaleScore = input.landAreaAcres !== undefined 
      ? Math.min(100, (input.landAreaAcres / 1500) * 100) 
      : 75;

    const familyDensityScore = input.affectedFamiliesCount !== undefined 
      ? Math.min(100, (input.affectedFamiliesCount / 2000) * 100) 
      : 80;

    const responsivenessScore = input.stakeholderResponsivenessScore !== undefined 
      ? (100 - input.stakeholderResponsivenessScore) 
      : 30;

    const sectorTypeScore = input.projectType === 'Highways' ? 70 : input.projectType === 'Railways' ? 65 : 40;

    const features: NormalizedFeatures = {
      disputesScore,
      compPendingScore,
      docMismatchScore,
      legalDisputesScore,
      rrPendingScore,
      possessionScore,
      notifDelayScore,
      timelineScore,
      historicalScore,
      areaScaleScore,
      familyDensityScore,
      responsivenessScore,
      sectorTypeScore,
    };

    const snapshot: InputSnapshot = {
      timestamp: new Date().toISOString(),
      projectId: input.projectId,
      rawParams: input,
      normalizedFeatures: features,
      featureVersion: 'v2.0-SIH25017',
    };

    return { features, snapshot };
  }
}

export const featureEngine = new FeatureEngine();
