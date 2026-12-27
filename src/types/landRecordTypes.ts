export type DocumentFileType = 'PDF' | 'JPG' | 'JPEG' | 'PNG' | 'TIFF';

export type DocumentProcessingStatus =
  | 'UPLOADED'
  | 'PROCESSING'
  | 'EXTRACTED'
  | 'VALIDATION_REQUIRED'
  | 'VERIFIED'
  | 'REJECTED'
  | 'FAILED';

export type DocumentSource =
  | 'SATELLITE_OCR'
  | 'DIGILOCKER'
  | 'MANUAL_UPLOAD'
  | 'STATE_BHULEKH'
  | 'DISTRICT_REGISTRY';

export type ConfidenceCategory = 'HIGH' | 'MEDIUM' | 'LOW' | 'VERY_LOW';

export interface BoundingBox {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  width: number;
  height: number;
  page: number;
  label?: string;
}

export interface ExtractedField<T = string> {
  key: string;
  label: string;
  value: T;
  extractedValue?: T;
  normalizedValue?: any;
  confidence: number; // 0.0 - 1.0 (e.g. 0.94 = 94%)
  confidenceCategory: ConfidenceCategory;
  confidenceExplanation?: string;
  source: string;
  sourceText?: string;
  page?: number;
  extractionMethod?: string;
  extractorVersion?: string;
  boundingBox?: BoundingBox;
  verificationStatus: 'UNVERIFIED' | 'VERIFIED' | 'CORRECTED';
  previousValue?: T;
  correctedValue?: T;
  correctedBy?: string;
  correctedAt?: string;
  correctionReason?: string;
}

export interface ExtractedLandRecord {
  id: string;
  documentId: string;
  ownerName: ExtractedField<string>;
  coOwners: ExtractedField<string[]>;
  surveyNumber: ExtractedField<string>;
  khasraNumber: ExtractedField<string>;
  khataNumber: ExtractedField<string>;
  pattaNumber?: ExtractedField<string>;
  plotNumber: ExtractedField<string>;
  area: ExtractedField<number>;
  areaUnit: ExtractedField<'ACRE' | 'HECTARE' | 'SQ_METERS' | 'GUNTHA' | 'BIGHA'>;
  village: ExtractedField<string>;
  tehsil: ExtractedField<string>;
  district: ExtractedField<string>;
  state: ExtractedField<string>;
  landClassification: ExtractedField<string>;
  landUse?: ExtractedField<string>;
  ownershipType: ExtractedField<string>;
  registrationNumber: ExtractedField<string>;
  registrationDate?: ExtractedField<string>;
  mutationNumber: ExtractedField<string>;
  mutationDate?: ExtractedField<string>;
  mutationStatus?: ExtractedField<string>;
  encumbranceStatus?: ExtractedField<string>;
  documentDate: ExtractedField<string>;
  normalizedAreaAcres: number;
  overallConfidence: number;
  overallConfidenceCategory: ConfidenceCategory;
  confidenceExplanation?: string;
  extractedAt: string;
  ocrProvider: string;
  ocrVersion: string;
  modelVersion: string;
}

export interface LandRecordDocument {
  id: string;
  title: string;
  fileType: DocumentFileType;
  fileSizeBytes: number;
  fileSizeFormatted: string;
  uploadTime: string;
  uploadedBy: string;
  status: DocumentProcessingStatus;
  source: DocumentSource;
  storagePath: string;
  documentLanguage: string;
  detectedLanguage: string;
  ocrLanguage: string;
  processingLocale: string;
  extractedRecordId?: string;
  previewUrl?: string;
}

export interface ValidationIssue {
  id: string;
  ruleId?: string;
  field: string;
  issueType:
    | 'REQUIRED_MISSING'
    | 'FORMAT_INVALID'
    | 'AREA_MISMATCH'
    | 'GEO_MISMATCH'
    | 'DUPLICATE_FOUND'
    | 'PARCEL_MISMATCH'
    | 'SURVEY_MISMATCH'
    | 'OWNERSHIP_MISMATCH'
    | 'OWNERSHIP_SHARE_INVALID'
    | 'HIERARCHY_MISMATCH'
    | 'LOW_OCR_CONFIDENCE'
    | 'DATE_OUT_OF_SEQUENCE';
  severity: 'ERROR' | 'WARNING';
  status?: 'PASS' | 'FAIL' | 'WARNING';
  message: string;
  expected?: string;
  actual?: string;
  expectedValue?: string;
  foundValue?: string;
  documentId?: string;
  parcelId?: string;
}

export interface ValidationResult {
  recordId: string;
  documentId: string;
  status: 'VALID' | 'WARNING' | 'ERROR';
  issues: ValidationIssue[];
  validatedAt: string;
}

export interface FieldConflict {
  fieldKey: string;
  fieldLabel: string;
  documentValue: string;
  landRecordValue: string;
  gisValue: string;
  projectValue: string;
  status: 'MATCH' | 'CONFLICT' | 'MISSING';
}

export interface VerificationTask {
  id: string;
  recordId: string;
  documentId: string;
  documentTitle: string;
  confidenceScore: number;
  confidenceCategory: ConfidenceCategory;
  errorCount: number;
  warningCount: number;
  jurisdiction: string;
  assignedOfficer: string;
  ageDays: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CORRECTED';
  createdDate: string;
}

export interface VerificationCorrection {
  id: string;
  taskId: string;
  field: string;
  originalValue: string;
  correctedValue: string;
  user: string;
  timestamp: string;
  reason: string;
}

export interface DuplicateCandidate {
  id: string;
  recordIdA: string;
  recordIdB: string;
  documentTitleA: string;
  documentTitleB: string;
  surveyNumber: string;
  village: string;
  matchingFields: string[];
  confidencePct: number;
  status: 'PENDING' | 'CONFIRMED_DUPLICATE' | 'NOT_DUPLICATE' | 'ESCALATED';
}

export interface GISParcelMatch {
  parcelId: string;
  ulpin: string;
  surveyNumber: string;
  village: string;
  areaAcres: number;
  matchConfidencePct: number;
  matchedField: string;
  lat: number;
  lng: number;
}

// =========================================================================
// BHUMI-SETU ADMINISTRATIVE STATE MACHINES & DOMAIN ENTITIES (SIH 26018 + 26016)
// =========================================================================

/**
 * 8-State Document Lifecycle (Physical / Digital Artifact State)
 */
export type DocumentStatus =
  | 'UPLOADED'
  | 'PREPROCESSED'
  | 'OCR_EXTRACTED'
  | 'OCR_FAILED'
  | 'CLASSIFIED'
  | 'REJECTED'
  | 'ARCHIVED'
  | 'DELETED';

/**
 * 11-State Land Record Candidate Lifecycle (Administrative Legal State)
 */
export type LandRecordCandidateStatus =
  | 'CANDIDATE_CREATED'
  | 'NORMALIZED'
  | 'RECONCILING'
  | 'MATCHED_ROR'
  | 'CONFLICT_DETECTED'
  | 'PENDING_FIELD_INSPECTION'
  | 'UNDER_OFFICER_REVIEW'
  | 'VERIFIED'
  | 'PROMOTED_TO_OFFICIAL_RECORD'
  | 'ESCALATED_TO_COLLECTOR'
  | 'REJECTED';

export interface StateTransitionLog {
  fromState: string;
  toState: string;
  actor: string;
  actorRole: string;
  timestamp: string;
  reason: string;
  hashChainedLogId: string;
  auditHash?: string;
}

export interface FourWayComparisonField {
  fieldKey: 'surveyNumber' | 'area' | 'ownerName' | 'khataNumber' | 'landClassification';
  fieldLabel: string;
  documentValue: string;
  rorRegistryValue: string;
  gisCadastralValue: string;
  projectTwinValue: string;
  matchStatus: 'EXACT_MATCH' | 'ACCEPTABLE_TOLERANCE' | 'CONFLICT' | 'MISSING';
  discrepancyPct?: number;
  notes?: string;
}

export interface AreaDiscrepancyAnalysis {
  documentAcres: number;
  rorAcres: number;
  gisAcres: number;
  projectTwinAcres: number;
  maxVariancePct: number;
  toleranceThresholdPct: number; // Standard 5.0%
  statutoryThresholdPct: number; // Mandatory inspection 10.0%
  exceedsStatutoryThreshold: boolean;
  varianceAcres: number;
  narrative: string;
}

export interface FourWayReconciliationResult {
  candidateId: string;
  overallMatchScore: number; // 0-100%
  hasMajorConflict: boolean;
  statutoryInspectionMandatory: boolean;
  comparisons: FourWayComparisonField[];
  areaAnalysis: AreaDiscrepancyAnalysis;
  recommendedAction: 'APPROVE' | 'FIELD_INSPECTION_REQUIRED' | 'ESCALATE_COLLECTOR' | 'REJECT';
  evaluatedAt: string;
}

export interface LandRecordCandidate {
  id: string;
  documentId: string;
  status: LandRecordCandidateStatus;
  rawExtraction: ExtractedLandRecord;
  normalizedData: {
    surveyNumber: string;
    originalSurveyNumber: string;
    areaAcres: number;
    originalArea: number;
    originalUnit: string;
    ownerName: string;
    originalOwnerName: string;
    coOwners: string[];
    village: string;
    tehsil: string;
    district: string;
    state: string;
    stateJurisdiction: string;
  };
  reconciliationResult?: FourWayReconciliationResult;
  lifecycleHistory: StateTransitionLog[];
  confidenceScore: number;
  createdAt: string;
  updatedAt: string;
  assignedOfficer: string;
  makerNotes?: string;
  checkerNotes?: string;
  fieldInspectionRequired: boolean;
  fieldInspectionTicketId?: string;
  escalatedToCollector: boolean;
  escalationMemo?: string;
  officialRecordId?: string;
  ulpin?: string;
}

export interface VerifiedLandRecord {
  id: string;
  candidateId: string;
  documentId: string;
  ulpin: string;
  surveyNumber: string;
  areaAcres: number;
  primaryOwner: string;
  coOwners: string[];
  village: string;
  tehsil: string;
  district: string;
  state: string;
  landClassification: string;
  verifiedByOfficer: string;
  promotedAt: string;
  blockchainTxHash?: string;
  immutableAuditBlockId: string;
  reconciliationSummary: {
    docArea: number;
    rorArea: number;
    gisArea: number;
    twinArea: number;
    areaDiscrepancyPct: number;
    status: 'RECONCILED' | 'VERIFIED_WITH_VARIANCE';
  };
}
