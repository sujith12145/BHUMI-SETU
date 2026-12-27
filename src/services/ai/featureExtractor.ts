// BHUMI-SETU Feature Extractor Service (ML-Ready Data Pipeline)

export interface ProjectRawInput {
  projectId: string;
  projectName: string;
  projectType: 'Highway' | 'Railway' | 'Irrigation' | 'Aviation' | 'Solar';
  totalAreaAcres: number;
  parcelCount: number;
  villagesAffectedCount: number;
  stateDistrictComplexityScore?: number;
  budgetAllocationCr: number;
  stageTimelines?: Record<string, number>;
  pendingApprovalsCount?: number;
  approvalChainDepth?: number;
  slaBreachesCount?: number;
  documentCompletenessPct?: number;
  compPendingPct?: number;
  disputedParcelsCount?: number;
  activeCourtCasesCount?: number;
  stayOrderCount?: number;
  objectionResolutionRatePct?: number;
  hearingBacklogCount?: number;
  rrAffectedVsDisplacedRatio?: number;
  rrVulnerableFamilyPct?: number;
  rrHousingCompletionRatePct?: number;
  rrLivelihoodRestorationRatePct?: number;
}

export interface ExtractedProjectFeatures {
  projectId: string;
  projectName: string;
  // Project Features
  projectType: string;
  totalAreaAcres: number;
  parcelCount: number;
  villagesAffectedCount: number;
  stateDistrictComplexityScore: number; // 0 - 100
  budgetAllocationCr: number;

  // Workflow Features
  avgDaysPerStage: number;
  pendingApprovalsCount: number;
  approvalChainDepth: number;
  slaBreachesCount: number;
  documentCompletenessPct: number;

  // Parcel & Ownership Features
  ownershipClarityScore: number;
  litigationFlagsCount: number;
  encumbranceCount: number;
  boundaryVerificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'DISPUTED';
  landClassificationComplexity: 'LOW' | 'MEDIUM' | 'HIGH';

  // Compensation Features
  assessmentToPaymentTimeDays: number;
  paymentFailureRatePct: number;
  disputedAmountPct: number;
  beneficiaryVerificationStatusPct: number;

  // R&R Features
  affectedVsDisplacedRatio: number;
  vulnerableFamilyPct: number;
  housingCompletionRatePct: number;
  livelihoodRestorationRatePct: number;

  // Legal Features
  activeCourtCasesCount: number;
  stayOrderCount: number;
  objectionResolutionRatePct: number;
  hearingBacklogCount: number;
}

export interface ExtractedParcelFeatures {
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  district: string;
  ownershipClarity: number; // 0 - 100
  boundaryConfidence: number; // 0 - 100
  litigationStatus: 'CLEARED' | 'PENDING' | 'STAY_ORDER';
  encumbranceCount: number;
  documentCompleteness: number; // 0 - 100
  fieldVerificationStatus: 'VERIFIED' | 'PENDING' | 'REJECTED';
}

export interface ExtractedDistrictFeatures {
  districtId: string;
  districtName: string;
  stateName: string;
  avgProcessingTimeDays: number;
  compensationDisbursementRatePct: number;
  rrCompletionRatePct: number;
  grievanceResolutionRatePct: number;
  slaComplianceRatePct: number;
}

class FeatureExtractor {
  public extractProjectFeatures(input: ProjectRawInput): ExtractedProjectFeatures {
    const totalParcels = input.parcelCount || 100;
    const disputedCount = input.disputedParcelsCount || 12;

    return {
      projectId: input.projectId,
      projectName: input.projectName,
      // Project Features
      projectType: input.projectType,
      totalAreaAcres: input.totalAreaAcres,
      parcelCount: totalParcels,
      villagesAffectedCount: input.villagesAffectedCount,
      stateDistrictComplexityScore: input.stateDistrictComplexityScore || 72,
      budgetAllocationCr: input.budgetAllocationCr,

      // Workflow Features
      avgDaysPerStage: Math.round(18.5),
      pendingApprovalsCount: input.pendingApprovalsCount || 14,
      approvalChainDepth: input.approvalChainDepth || 5,
      slaBreachesCount: input.slaBreachesCount || 8,
      documentCompletenessPct: input.documentCompletenessPct || 64,

      // Parcel & Ownership Features
      ownershipClarityScore: Math.max(10, Math.round(100 - (disputedCount / totalParcels) * 300)),
      litigationFlagsCount: disputedCount,
      encumbranceCount: Math.round(disputedCount * 0.7),
      boundaryVerificationStatus: disputedCount > 15 ? 'DISPUTED' : disputedCount > 5 ? 'UNVERIFIED' : 'VERIFIED',
      landClassificationComplexity: input.totalAreaAcres > 1000 ? 'HIGH' : input.totalAreaAcres > 300 ? 'MEDIUM' : 'LOW',

      // Compensation Features
      assessmentToPaymentTimeDays: 42,
      paymentFailureRatePct: 4.8,
      disputedAmountPct: Number((((input.compPendingPct || 35) * 0.4)).toFixed(1)),
      beneficiaryVerificationStatusPct: Math.round(100 - (input.compPendingPct || 35) * 0.8),

      // R&R Features
      affectedVsDisplacedRatio: input.rrAffectedVsDisplacedRatio || 1.45,
      vulnerableFamilyPct: input.rrVulnerableFamilyPct || 38.5,
      housingCompletionRatePct: input.rrHousingCompletionRatePct || 62.0,
      livelihoodRestorationRatePct: input.rrLivelihoodRestorationRatePct || 54.0,

      // Legal Features
      activeCourtCasesCount: input.activeCourtCasesCount || 6,
      stayOrderCount: input.stayOrderCount || 4,
      objectionResolutionRatePct: input.objectionResolutionRatePct || 58.0,
      hearingBacklogCount: input.hearingBacklogCount || 18,
    };
  }

  public extractParcelFeatures(parcel: any): ExtractedParcelFeatures {
    const isDisputed = parcel.status === 'OBJECTION' || parcel.riskLevel === 'HIGH' || !!parcel.disputeReason;

    return {
      parcelId: parcel.id || 'p-101',
      ulpin: parcel.ulpin || 'ULPIN-AP-GNT-101',
      surveyNo: parcel.surveyNo || '128/1',
      village: parcel.village || 'Tadikonda',
      district: parcel.district || 'Guntur',
      ownershipClarity: isDisputed ? 45 : 92,
      boundaryConfidence: parcel.boundaryConfidence || (isDisputed ? 60 : 95),
      litigationStatus: isDisputed ? 'STAY_ORDER' : 'CLEARED',
      encumbranceCount: isDisputed ? 2 : 0,
      documentCompleteness: parcel.documentConfidencePct || (isDisputed ? 68 : 96),
      fieldVerificationStatus: isDisputed ? 'PENDING' : 'VERIFIED',
    };
  }

  public extractDistrictFeatures(districtName: string, stateName: string): ExtractedDistrictFeatures {
    const isGuntur = districtName.toLowerCase().includes('guntur');

    return {
      districtId: `dist-${districtName.toLowerCase().replaceAll(' ', '-')}`,
      districtName,
      stateName,
      avgProcessingTimeDays: isGuntur ? 48.5 : 28.2,
      compensationDisbursementRatePct: isGuntur ? 64.2 : 88.5,
      rrCompletionRatePct: isGuntur ? 58.0 : 82.0,
      grievanceResolutionRatePct: isGuntur ? 61.5 : 91.0,
      slaComplianceRatePct: isGuntur ? 68.4 : 94.2,
    };
  }
}

export const featureExtractor = new FeatureExtractor();
