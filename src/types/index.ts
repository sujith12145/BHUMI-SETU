export type UserRole =
  | 'Central Ministry Officer'
  | 'DoLR Administrator'
  | 'State Administrator'
  | 'District Collector / Authority'
  | 'Land Acquisition Officer'
  | 'Revenue Officer'
  | 'R&R Officer'
  | 'Finance Officer'
  | 'Project Implementing Agency'
  | 'Field Officer'
  | 'Auditor'
  | 'Citizen / Landowner';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  jurisdictionState: string;
  jurisdictionDistrict?: string;
  organization: string;
  departmentRealName?: string;
  designationRealName?: string;
  jurisdiction?: string;
}

export type RiskBand = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface RiskFactor {
  name: string;
  weight: number;
  score: number;
  contributionPct: number;
  reason: string;
  actualMetricText?: string;
}

export interface StageRiskPrediction {
  stageCode: string;
  stageName: string;
  delayProbability: number; // 0-100%
  predictedDays: number;
  stageRiskBand: RiskBand;
  stageBlockers: string[];
}

export interface ModelMetadata {
  modelVersion: string;
  trainingDatasetVersion: string;
  trainingSampleCount: number;
  modelAccuracyPct: number;
  maeDays: number;
  lastRetrainedDate: string;

  // Compatibility alias properties for components
  modelName?: string;
  version?: string;
  accuracy?: number;
  accuracyPct?: number;
  trainingSamples?: number;
  featureVersion?: string;
}

export interface UnderlyingMetrics {
  disputedParcelsCount: number;
  pendingCompAmountCr: number;
  documentMismatchCount: number;
  rrPendingCount: number;
}

export interface RiskPrediction {
  projectId: string;
  riskScore: number; // 0-100
  riskBand: RiskBand;
  delayProbability: number; // 0-100%
  predictedDelayDays: number;
  originalCompletionDate: string;
  predictedCompletionDate: string;
  factors: RiskFactor[];
  stagePredictions?: StageRiskPrediction[];
  stageRisks?: any[]; // Compatibility alias
  underlyingMetrics?: UnderlyingMetrics;
  modelMetadata?: ModelMetadata;
  recommendedActions: string[];
  estimatedDaysSaved: number;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  type: 'Highways' | 'Railways' | 'Solar/Energy' | 'Aviation' | 'Industrial';
  sector: string;
  state: string;
  district: string;
  agency: string;
  progressPct: number;
  landAcquiredPct: number;
  compPaidPct: number;
  rrPct: number;
  possessionPct: number;
  totalBudgetCr: number;
  disbursedCr: number;
  totalAcres: number;
  acquiredAcres: number;
  totalParcelsCount: number;
  acquiredParcelsCount: number;
  disputedParcelsCount: number;
  affectedFamiliesCount: number;
  currentStage: string;
  startDate: string;
  targetDate: string;
  riskPrediction: RiskPrediction;
  sourceName?: string;
  sourceUrl?: string;
  dataAsOf?: string;
  verifiedDate?: string;
}

export type ParcelStatus =
  | 'IDENTIFIED'
  | 'NOTIFIED'
  | 'OBJECTION'
  | 'VALUATION'
  | 'AWARDED'
  | 'COMPENSATION_PENDING'
  | 'POSSESSION_PENDING'
  | 'ACQUIRED';

export interface ParcelOwner {
  id: string;
  name: string;
  sharePct: number;
  aadhaarMasked: string;
  bankAccountMasked: string;
  ifscCode: string;
  dbtStatus: 'CREDITED' | 'PENDING' | 'SANCTIONED' | 'FAILED';
  paymentTxnId?: string;
}

export interface LandParcel {
  id: string;
  ulpin: string;
  surveyNo: string;
  projectId: string;
  projectName: string;
  state: string;
  district: string;
  subDistrict: string;
  village: string;
  surveyAreaAcres: number;
  docAreaAcres?: number;
  guntas?: number; // Karnataka land measurement unit (1 acre = 40 guntas)
  karnatakaLandType?: 'Dry (Jirayat)' | 'Wet (Bagayat)' | 'Garden (Tophan)' | 'Kharab (unusable)';
  gatNo?: string; // Maharashtra land measurement unit (Gat / Group No)
  extract712No?: string; // Maharashtra 7/12 land extract document number
  surveyAreaHectares?: number; // Maharashtra land area measurement unit (1 ha = ~2.47 acres)
  maharashtraLandType?: 'Jirayat (Rainfed)' | 'Bagayat (Irrigated)' | 'Tophan (Orchard)' | 'Pot Kharaba (Uncultivable)';
  lgdStateCode?: number;
  lgdDistrictCode?: number;
  lgdTalukaCode?: number;
  lgdVillageCode?: number;
  status: ParcelStatus;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  disputeReason?: string;
  owners: ParcelOwner[];
  lat: number;
  lng: number;
  boundaryCoordinates: [number, number][];
  compensationAssessedLakhs: number;
  compensationPaidLakhs: number;
  solatiumLakhs: number;
  marketRatePerAcreLakhs: number;
  villageMedianRateLakhs: number;
  valuationAnomaly: boolean;
  rrStatus: 'NOT_REQUIRED' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  sourceName?: string;
  sourceRecordId?: string;
  verifiedDate?: string;
  ownerName?: string;
}

export type DocumentCategory =
  | 'Notification'
  | 'Award'
  | 'Land Record'
  | 'Title/Ownership'
  | 'Valuation'
  | 'Compensation'
  | 'R&R'
  | 'Possession'
  | 'Legal';

export type DocumentAccessClassification = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED';

export type DocumentRetentionType = 'Notifications' | 'Awards' | 'Project Proposals' | 'Working Files';

export type DocumentSignatureType = 'CANVAS' | 'DSC' | 'ESIGN';

export type DocumentActionType = 'UPLOAD' | 'DOWNLOAD' | 'VIEW' | 'EDIT' | 'SIGN' | 'SHARE' | 'ARCHIVE' | 'DELETE';

export interface DocumentVersionRecord {
  id: string;
  documentId: string;
  versionNumber: number;
  versionString: string; // e.g. "v3.0"
  fileUrl: string;
  fileSize: string;
  checksumSha256: string;
  changeReason: string;
  uploadedBy: string;
  uploadedById?: string;
  uploadedAt: string;
  isCurrent: boolean;
  parentVersionId?: string | null;
  textContentSnippet?: string;
  structuredJsonSnippet?: string;
}

export interface DocumentSignature {
  id: string;
  documentId: string;
  signerId: string;
  signerName: string;
  signerRole: string;
  signatureType: DocumentSignatureType;
  signatureValue: string; // Base64 data URL or cryptographic signature hash
  certificateSerial: string;
  signedAt: string;
  ipAddress: string;
  documentChecksum: string;
  signedPdfBadgeUrl?: string;
}

export interface DocumentAccessLogEntry {
  id: string;
  documentId: string;
  userId: string;
  userName: string;
  userRole: string;
  action: DocumentActionType;
  ipAddress: string;
  userAgent: string;
  purpose: string;
  accessedAt: string;
}

export interface RetentionPolicy {
  id: string;
  documentType: DocumentRetentionType;
  retentionYears: number; // e.g., 30 for Notifications, 999 for Awards (Permanent), 10 for Proposals, 5 for Working
  isPermanent: boolean;
  archiveAfterYears: number;
  legalBasis: string; // e.g. "LARR Act 2013 Section 20A statutory requirement"
}

export interface DocumentVersion {
  version: string;
  uploadDate: string;
  uploadedBy: string;
  fileSize: string;
  notes: string;
  checksumSha256?: string;
  parentVersionId?: string;
  isCurrent?: boolean;
}

export interface DocumentAuditEntry {
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  notes: string;
  ipAddress?: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: DocumentCategory;
  type: 'Award Order' | 'Notification 20A' | 'SIA Report' | 'Title Deed' | 'Cadastral Survey' | 'Gazette Notice' | 'Valuation Sheet' | 'R&R Entitlement' | 'Possession Certificate' | 'Court Injunction';
  projectId: string;
  projectName?: string;
  parcelId?: string;
  ulpin?: string;
  version: string;
  versionNumber?: number;
  uploadDate: string;
  uploadedBy?: string;
  fileSize: string;
  status: 'VERIFIED' | 'MISMATCH_FLAGGED' | 'PENDING_OCR' | 'REQUIRES_VERIFICATION' | 'REJECTED';
  ocrStatus: 'COMPLETED' | 'PROCESSING' | 'FAILED';
  extractedSurveyNo?: string;
  extractedArea?: string;
  dbArea?: string;
  mismatchDetail?: string;
  confidenceScore: number;
  ocrRawTextSnippet?: string;
  versionHistory?: DocumentVersion[];
  auditHistory?: DocumentAuditEntry[];
  
  // Extended fields for Version Control & e-Sign
  entityType?: 'PARCEL' | 'PROJECT' | 'CASE' | 'AFF_FAMILY';
  entityId?: string;
  fileUrl?: string;
  checksumSha256?: string;
  parentDocumentId?: string;
  isCurrentVersion?: boolean;
  accessClassification?: DocumentAccessClassification;
  retentionType?: DocumentRetentionType;
  retentionYears?: number | string;
  expiryDate?: string;
  isArchived?: boolean;
  signatures?: DocumentSignature[];
  accessLogs?: DocumentAccessLogEntry[];
  versionRecords?: DocumentVersionRecord[];
}

export interface ComparableSale {
  id: string;
  location: string;
  sroRegistrationNo: string;
  areaAcres: number;
  salePriceRs: number;
  perAcreRateRs: number;
  saleDate: string;
  distanceKm: number;
  typeMatch: boolean;
  recencyWeight: number;
  distanceWeight: number;
  combinedWeight: number;
}

export interface StructureAsset {
  id: string;
  type: string; // e.g. "Residential Pucca House", "Open Well", "Borewell", "Compound Wall"
  areaSqFt: number;
  condition: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'DILAPIDATED';
  ratePerSqFt: number;
  valueRs: number;
}

export interface TreeAsset {
  id: string;
  species: string; // e.g. "Mango (Fruit Bearing)", "Teak", "Coconut", "Neem"
  count: number;
  ageYears: number;
  ratePerTree: number;
  valueRs: number;
}

export interface CropAsset {
  id: string;
  cropName: string; // e.g. "Paddy (Wet)", "Sugarcane", "Cotton", "Chilli"
  areaAcres: number;
  yieldValuePerAcre: number;
  valueRs: number;
}

export interface CalculationBreakdownItem {
  id: string;
  category: 'LAND_VALUE' | 'ASSETS' | 'TREES' | 'CROPS' | 'STATUTORY_SOLATIUM' | 'INTEREST';
  label: string;
  formulaNote: string;
  amountRs: number;
}

export interface RFCTLARRCalculationInput {
  parcelId: string;
  surveyNo: string;
  ulpin: string;
  areaAcres: number;
  landType: string;
  classification: string;
  village: string;
  district: string;
  state: string;
  isRural: boolean;
  distanceToMunicipalityKm: number;
  urbanTier?: 'METRO' | 'TIER_2' | 'OTHER_URBAN';
  circleRatePerAcreRs: number;
  comparableSales: ComparableSale[];
  structures: StructureAsset[];
  trees: TreeAsset[];
  crops: CropAsset[];
  notificationDate: string;
  awardDate: string;
}

export interface RFCTLARRCalculationResult {
  parcelId: string;
  areaAcres: number;
  circleRatePerAcreRs: number;
  comparablesAveragePerAcreRs: number;
  marketValuePerAcreRs: number;
  totalBaseMarketValueRs: number;
  multiplier: number;
  adjustedLandValuePerAcreRs: number;
  totalLandValueRs: number;
  structuresValueRs: number;
  treesValueRs: number;
  cropsValueRs: number;
  totalAssetsValueRs: number;
  subtotalBeforeStatutoryRs: number;
  solatiumPct: number; // 100%
  solatiumRs: number;
  additionalInterestRatePct: number; // 12% p.a.
  additionalInterestMonths: number;
  additionalInterestRs: number;
  totalCompensationRs: number;
  breakdownItems: CalculationBreakdownItem[];
  calculatedAt: string;
  calculatedBy: string;
}

export interface RREntitlementInput {
  familyId: string;
  headName: string;
  village: string;
  district: string;
  isRural: boolean;
  acquiredAreaAcres: number;
  familyMembersCount: number;
  isBpl: boolean;
  isArtisan: boolean;
  artisanTrade?: string;
  housingOption: 'CONSTRUCTED_HOUSE' | 'CASH_GRANT';
  employmentChoice: 'GOVT_JOB' | 'CASH_GRANT';
}

export interface RREntitlementResult {
  familyId: string;
  headName: string;
  housingGrantRs: number;
  landForLandAreaAcres: number;
  subsistenceAllowanceRs: number; // ₹3,000 x 12 = ₹36,000
  transportationAllowanceRs: number; // ₹50,000
  resettlementGrantRs: number; // ₹50,000
  cattleShedShopGrantRs: number;
  artisanTrainingGrantRs: number;
  employmentGrantRs: number; // ₹5,00,000
  totalRREntitlementRs: number;
  calculatedAt: string;
}

export interface CompensationRevision {
  id: string;
  calculationId: string;
  parcelId: string;
  surveyNo: string;
  revisedBy: string;
  revisedAt: string;
  previousTotalRs: number;
  newTotalRs: number;
  revisionReason: string;
  status: 'PENDING_COLLECTOR_APPROVAL' | 'APPROVED' | 'REJECTED';
  collectorNotes?: string;
}

export interface CircleRateRecord {
  id: string;
  stateCode: string;
  districtCode: string;
  landType: string;
  ratePerAcreRs: number;
  unit: 'ACRE' | 'HECTARE' | 'SQ_FT';
  effectiveYear: number;
  sourceSroName: string;
}

export interface AffectedFamily {
  id: string;
  headName: string;
  membersCount: number;
  village: string;
  projectId: string;
  parcelId: string;
  compLakhs: number;
  compStatus: 'PAID' | 'PENDING' | 'SANCTIONED';
  housingStatus: 'ALLOTTED' | 'CONSTRUCTION_IN_PROGRESS' | 'NOT_STARTED';
  livelihoodSupport: 'TRAINING_COMPLETE' | 'JOB_ASSIGNED' | 'GRANT_DISBURSED' | 'PENDING';
  resettlementColonyName: string;
  overallPct: number;
}

export interface CompensationCase {
  id: string;
  projectId: string;
  projectName: string;
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  beneficiaryName: string;
  aadhaarMasked: string;
  bankAccountMasked: string;
  ifscCode: string;
  marketValueLakhs: number;
  solatiumLakhs: number;
  interestLakhs: number;
  otherComponentsLakhs: number;
  totalAssessedLakhs: number;
  approvedAmountLakhs: number;
  paymentStatus: 'PAID' | 'SANCTIONED' | 'INITIATED' | 'PENDING';
  paymentRef?: string;
  pendingDays: number;
  valuationAnomaly: boolean;
  marketRateLakhs: number;
  villageMedianLakhs: number;
  timeline: Array<{ stage: string; date: string; status: string; actor: string }>;
  sourceName?: string;
  rateType?: string;
  verifiedDate?: string;
}


export interface AuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  oldValue?: string;
  newValue?: string;
  reason?: string;
  documentRef?: string;
  previousHash: string;
  currentHash: string;
  signature: string;
  verified?: boolean;
}

export type MakerCheckerStatus = 'PENDING_CHECKER' | 'PENDING_APPROVER' | 'APPROVED' | 'REJECTED';

export interface MakerCheckerFlow {
  id: string;
  actionType: string;
  actionTitle: string;
  entityType: string;
  entityId: string;
  makerRole: string;
  checkerRole: string;
  approverRole: string;
  makerId: string;
  makerName: string;
  makerAt: string;
  makerNotes: string;
  checkerId?: string;
  checkerName?: string;
  checkerAt?: string;
  checkerDecision?: 'APPROVED' | 'REJECTED';
  checkerNotes?: string;
  approverId?: string;
  approverName?: string;
  approverAt?: string;
  approverDecision?: 'APPROVED' | 'REJECTED';
  approverNotes?: string;
  status: MakerCheckerStatus;
  payloadSummary?: string;
}

export interface WhistleblowerReport {
  id: string;
  auditEntryId: string;
  suspicionReason: string;
  evidenceNotes?: string;
  reportedAt: string;
  status: 'RECEIVED' | 'UNDER_VIGILANCE_AUDIT' | 'ESCALATED_TO_CBI' | 'DISMISSED';
  vigilanceOfficerNotes?: string;
  updatedAt?: string;
}

export interface AuditVerificationResult {
  verified: boolean;
  entries_checked: number;
  chain_valid: boolean;
  broken_at: string | null;
  reason?: string;
  verified_at: string;
}

export interface AlertItem {
  id: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  projectId: string;
  parcelId?: string;
  timestamp: string;
  actionLabel: string;
  actionTargetTab: string;
}

// SIH 26015 GEOSPATIAL INTELLIGENCE DOMAIN ENTITIES

export type GeoImageVerificationStatus =
  | 'VERIFIED'
  | 'GPS_MISMATCH'
  | 'OUTSIDE_PARCEL'
  | 'DUPLICATE'
  | 'MISSING_COORDINATES'
  | 'PENDING';

export interface GeoImage {
  id: string;
  projectId: string;
  projectName: string;
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  lat: number;
  lng: number;
  timestamp: string;
  fieldOfficerId: string;
  fieldOfficerName: string;
  taskId: string;
  taskTitle: string;
  imageUrl: string;
  thumbnailUrl?: string;
  caption: string;
  observationType?: string;
  photoHash?: string;
  workflowStage?: string;
  verificationStatus: GeoImageVerificationStatus;
  gpsAccuracyMeters: number;
  distanceFromParcelCenterMeters: number;
  flagReason?: string;
  exifData?: {
    deviceModel?: string;
    azimuthHeadingDegrees?: number;
    altitudeMeters?: number;
  };
}

export interface SatelliteLayer {
  id: string;
  name: string;
  acquisitionDate: string;
  resolution: string;
  sensor: string;
  provider: string;
  isDemo: boolean;
  cloudCoverPct: number;
  adapterSource: string;
  tileUrlPattern?: string;
  description: string;
}

export type ThematicLayerCategory =
  | 'Land Use'
  | 'Vegetation'
  | 'Water Bodies'
  | 'Drainage'
  | 'Land Degradation'
  | 'Infrastructure'
  | 'Forest/Environmental'
  | 'Agricultural'
  | 'Built-up'
  | 'Roads'
  | 'Railways';

export type ThematicLayerStatus =
  | 'OFFICIAL'
  | 'PUBLIC_REFERENCE'
  | 'AUTHORIZED'
  | 'DEMO'
  | 'UNAVAILABLE';

export interface ThematicLayer {
  id: string;
  name: string;
  category: ThematicLayerCategory;
  color: string;
  description: string;
  featuresCount: number;
  riskImpact: string;
  isActive: boolean;
  source?: string;
  date?: string;
  resolution?: string;
  coverage?: string;
  status?: ThematicLayerStatus;
}

export type SpatialObservationType =
  | 'VEGETATION_LOSS'
  | 'WATERBODY_SHRINKAGE'
  | 'BUILTUP_EXPANSION'
  | 'ENCROACHMENT'
  | 'SILTATION';

export interface SpatialObservation {
  id: string;
  projectId: string;
  projectName: string;
  parcelId?: string;
  ulpin?: string;
  surveyNo?: string;
  observationType: SpatialObservationType;
  detectedDate: string;
  observationDate?: string;
  sourceDate?: string;
  layerVersion?: string;
  remoteSensingStatus?: 'DEMO_REMOTE_SENSING' | 'OFFICIAL_SENSOR';
  periodBefore: string; // e.g. "2022"
  periodAfter: string;  // e.g. "2026"
  changeExtentPct: number;
  confidencePct: number;
  impactDescription: string;
  recommendedAction: string;
}

export type EnvironmentalConstraintType =
  | 'WATER_BODY_INTERSECTION'
  | 'PROTECTED_FOREST_BUFFER'
  | 'ECO_SENSITIVE_ZONE'
  | 'COASTAL_REGULATION'
  | 'WETLAND_BUFFER';

export type EnvironmentalConstraintStatus =
  | 'ACTIVE_CONFLICT'
  | 'UNDER_REVIEW'
  | 'CLEARANCE_OBTAINED'
  | 'REALIGNMENT_RECOMMENDED';

export interface EnvironmentalConstraint {
  id: string;
  projectId: string;
  projectName: string;
  district: string;
  constraintType: EnvironmentalConstraintType;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  affectedParcelsCount: number;
  affectedParcelIds: string[];
  affectedUlpins: string[];
  overlapAreaAcres: number;
  status: EnvironmentalConstraintStatus;
  recommendedAction: string;
  mitigationNotes: string;
  clearanceAgency: string;
  detectedDate: string;
}

// SIH 26019 POLICY & RESEARCH INTELLIGENCE DOMAIN ENTITIES

export type PolicyTopic =
  | 'COMPENSATION_DELAYS'
  | 'TITLE_DISPUTES'
  | 'DIGITIZATION_IMPACT'
  | 'R_AND_R_SETTLEMENT'
  | 'ENVIRONMENTAL_GOVERNANCE'
  | 'LARR_ACT_COMPLIANCE'
  | 'BENEFICIARY_TRANSPARENCY';

export type PolicyDocType =
  | 'RESEARCH_PAPER'
  | 'POLICY_BRIEF'
  | 'CASE_STUDY'
  | 'LEGAL_ANALYSIS'
  | 'GOVERNMENT_REPORT'
  | 'DATASET'
  | 'GIS_RESOURCE';

export interface PolicyResearchItem {
  id: string;
  title: string;
  authors: string[];
  institution: string;
  year: number;
  state?: string;
  district?: string;
  topic: PolicyTopic;
  documentType: PolicyDocType;
  tags: string[];
  abstractSnippet: string;
  fullTextUrl?: string;
  accessLevel: 'PUBLIC' | 'RESTRICTED_OFFICER' | 'CENTRAL_MINISTRY_ONLY';
  relatedProjectIds: string[];
  citationCount: number;
  downloadsCount: number;
  keyTakeaway: string;
}

export interface PolicySimulationInput {
  compProcessingTimeReductionPct: number; // 0-50%
  automatedDocVerificationPct: number;    // 0-100%
  disputeResolutionCapacityIncreasePct: number; // 0-100%
  rrApprovalSpeedIncreasePct: number;     // 0-100%
}

export interface PolicySimulationResult {
  baseProcessingDays: number;
  simulatedProcessingDays: number;
  daysSaved: number;
  baseProjectDelayDays: number;
  simulatedProjectDelayDays: number;
  delayDaysReduced: number;
  backlogParcelsCleared: number;
  affectedFamiliesBenefited: number;
  interestSavingsCr: number;
  disclaimer: string;
}

export interface ResearchProjectNote {
  id: string;
  timestamp: string;
  author: string;
  content: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  objective: string;
  datasetName: string;
  leadResearcher: string;
  institution: string;
  status: 'PROPOSED' | 'ACTIVE_STUDY' | 'PEER_REVIEW' | 'PUBLISHED';
  findingsSummary: string;
  createdDate: string;
  linkedState?: string;
  notesCount: number;
  notes?: ResearchProjectNote[];
}

export interface InnovationChallenge {
  id: string;
  title: string;
  type: 'RESEARCH_GRANT' | 'PILOT_PROJECT' | 'HACKATHON' | 'KNOWLEDGE_COMPETITION';
  organization: string;
  prizeAmount: string;
  deadline: string;
  status: 'OPEN' | 'UNDER_EVALUATION' | 'AWARDED';
  description: string;
  submissionsCount: number;
  topicTag: string;
}


