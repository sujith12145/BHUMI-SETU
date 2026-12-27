import {
  LandRecordDocument,
  ExtractedLandRecord,
  ValidationResult,
  VerificationTask,
  VerificationCorrection,
  DuplicateCandidate,
  FieldConflict,
  GISParcelMatch,
  LandRecordCandidate,
  LandRecordCandidateStatus,
  VerifiedLandRecord,
  FourWayReconciliationResult,
  StateTransitionLog,
} from '../types/landRecordTypes';
import { ocrService } from './ocrService';
import { documentExtractionService } from './documentExtractionService';
import { landRecordValidationService } from './landRecordValidationService';
import { confidenceService } from './confidenceService';
import { auditService } from './auditService';
import { normalizationEngine } from './landRecords/normalizationEngine';
import { reconciliationEngine } from './landRecords/reconciliationEngine';
import {
  LANDSCAN_DOCUMENTS,
  LANDSCAN_EXTRACTIONS,
  LANDSCAN_VERIFICATION_TASKS,
  LANDSCAN_VALIDATIONS,
} from '../data/seedData/landScanDataset';

// Seed Initial Sample Documents & Tasks for SIH Demo
const INITIAL_DOCUMENTS: LandRecordDocument[] = [
  {
    id: 'DOC-GNT-1242A',
    title: 'Guntur_Tadikonda_Survey_124_2A_RoR_Deed.pdf',
    fileType: 'PDF',
    fileSizeBytes: 2480192,
    fileSizeFormatted: '2.36 MB',
    uploadTime: '08 Sep 2026, 04:12 IST',
    uploadedBy: 'LAO Guntur Division',
    status: 'VALIDATION_REQUIRED',
    source: 'DIGILOCKER',
    storagePath: 's3://bhumi-setu-vault/documents/2026/guntur/DOC-GNT-1242A.pdf',
    documentLanguage: 'English + Telugu',
    detectedLanguage: 'English (84%), Telugu (16%)',
    ocrLanguage: 'en+te',
    processingLocale: 'te-IN',
    extractedRecordId: 'EXTRACT-DOC-GNT-1242A',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf',
  },
  {
    id: 'DOC-GNT-1481',
    title: 'Mangalagiri_Sector_148_1_Title_Khatian.jpg',
    fileType: 'JPG',
    fileSizeBytes: 1840291,
    fileSizeFormatted: '1.75 MB',
    uploadTime: '07 Sep 2026, 18:30 IST',
    uploadedBy: 'Revenue Inspector Mangalagiri',
    status: 'VERIFIED',
    source: 'MANUAL_UPLOAD',
    storagePath: 's3://bhumi-setu-vault/documents/2026/guntur/DOC-GNT-1481.jpg',
    documentLanguage: 'English',
    detectedLanguage: 'English (98%)',
    ocrLanguage: 'en',
    processingLocale: 'en-IN',
    extractedRecordId: 'EXTRACT-DOC-GNT-1481',
  },
];

export class LandRecordPipelineService {
  private documents: Map<string, LandRecordDocument> = new Map();
  private extractions: Map<string, ExtractedLandRecord> = new Map();
  private validations: Map<string, ValidationResult> = new Map();
  private verificationTasks: Map<string, VerificationTask> = new Map();
  private corrections: VerificationCorrection[] = [];
  private duplicateCandidates: DuplicateCandidate[] = [];
  private candidates: Map<string, LandRecordCandidate> = new Map();
  private verifiedRecords: Map<string, VerifiedLandRecord> = new Map();

  constructor() {
    INITIAL_DOCUMENTS.forEach((doc) => this.documents.set(doc.id, doc));
    LANDSCAN_DOCUMENTS.forEach((doc) => {
      if (!this.documents.has(doc.id)) {
        this.documents.set(doc.id, doc);
      }
    });
    LANDSCAN_EXTRACTIONS.forEach((ext) => this.extractions.set(ext.id, ext));
    LANDSCAN_VERIFICATION_TASKS.forEach((task) => this.verificationTasks.set(task.id, task));
    LANDSCAN_VALIDATIONS.forEach((val) => this.validations.set(val.recordId, val));

    this.seedDemoExtractions();
  }

  private seedDemoExtractions() {
    const doc1 = this.documents.get('DOC-GNT-1242A');
    if (doc1) {
      const rec1: ExtractedLandRecord = {
        id: 'EXTRACT-DOC-GNT-1242A',
        documentId: doc1.id,
        ownerName: {
          key: 'ownerName',
          label: 'Owner Name',
          value: 'Ramesh Kumar S/o Satyanarayana',
          confidence: 0.71,
          confidenceCategory: 'MEDIUM',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 28, width: 76, height: 4, page: 1, label: 'Owner Name' },
          verificationStatus: 'UNVERIFIED',
        },
        coOwners: {
          key: 'coOwners',
          label: 'Co-Owners',
          value: ['Suresh Kumar', 'Lakshmi Devi'],
          confidence: 0.68,
          confidenceCategory: 'MEDIUM',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 34, width: 76, height: 4, page: 1, label: 'Co-Owners' },
          verificationStatus: 'UNVERIFIED',
        },
        surveyNumber: {
          key: 'surveyNumber',
          label: 'Survey Number',
          value: '124/2A',
          confidence: 0.94,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 20, width: 38, height: 4, page: 1, label: 'Survey Number' },
          verificationStatus: 'UNVERIFIED',
        },
        khasraNumber: {
          key: 'khasraNumber',
          label: 'Khasra Number',
          value: '124/2A',
          confidence: 0.94,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 20, width: 38, height: 4, page: 1, label: 'Khasra Number' },
          verificationStatus: 'UNVERIFIED',
        },
        khataNumber: {
          key: 'khataNumber',
          label: 'Khata Number',
          value: '812',
          confidence: 0.88,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 52, y: 20, width: 36, height: 4, page: 1, label: 'Khata Number' },
          verificationStatus: 'UNVERIFIED',
        },
        plotNumber: {
          key: 'plotNumber',
          label: 'Plot Number',
          value: 'Plot 2A',
          confidence: 0.85,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 20, width: 38, height: 4, page: 1, label: 'Plot' },
          verificationStatus: 'UNVERIFIED',
        },
        area: {
          key: 'area',
          label: 'Land Extent / Area',
          value: 2.35,
          confidence: 0.48,
          confidenceCategory: 'LOW',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 42, width: 42, height: 4, page: 1, label: 'Area' },
          verificationStatus: 'UNVERIFIED',
        },
        areaUnit: {
          key: 'areaUnit',
          label: 'Area Unit',
          value: 'ACRE',
          confidence: 0.95,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          verificationStatus: 'UNVERIFIED',
        },
        village: {
          key: 'village',
          label: 'Village',
          value: 'Tadikonda',
          confidence: 0.97,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 50, width: 76, height: 4, page: 1, label: 'Village' },
          verificationStatus: 'UNVERIFIED',
        },
        tehsil: {
          key: 'tehsil',
          label: 'Tehsil / Mandal',
          value: 'Guntur Rural',
          confidence: 0.92,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          verificationStatus: 'UNVERIFIED',
        },
        district: {
          key: 'district',
          label: 'District',
          value: 'Guntur',
          confidence: 0.95,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          verificationStatus: 'UNVERIFIED',
        },
        state: {
          key: 'state',
          label: 'State',
          value: 'Andhra Pradesh',
          confidence: 0.98,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          verificationStatus: 'UNVERIFIED',
        },
        landClassification: {
          key: 'landClassification',
          label: 'Land Classification',
          value: 'Jirayati Agricultural (Dry Land Class A)',
          confidence: 0.89,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 58, width: 65, height: 4, page: 1, label: 'Classification' },
          verificationStatus: 'UNVERIFIED',
        },
        ownershipType: {
          key: 'ownershipType',
          label: 'Ownership Type',
          value: 'Private Ryotwari Title',
          confidence: 0.91,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          verificationStatus: 'UNVERIFIED',
        },
        mutationNumber: {
          key: 'mutationNumber',
          label: 'Mutation Entry Number',
          value: 'MUT-2024-AP-GNT-9182',
          confidence: 0.92,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 66, width: 50, height: 4, page: 1, label: 'Mutation' },
          verificationStatus: 'UNVERIFIED',
        },
        registrationNumber: {
          key: 'registrationNumber',
          label: 'Registration Deed Number',
          value: 'REG-8819/2024',
          confidence: 0.86,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 74, width: 60, height: 4, page: 1, label: 'Registration' },
          verificationStatus: 'UNVERIFIED',
        },
        documentDate: {
          key: 'documentDate',
          label: 'Document Date',
          value: '14-Feb-2024',
          confidence: 0.95,
          confidenceCategory: 'HIGH',
          source: 'PADDLE_OCR_V3',
          boundingBox: { x: 12, y: 82, width: 40, height: 4, page: 1, label: 'Date' },
          verificationStatus: 'UNVERIFIED',
        },
        normalizedAreaAcres: 2.35,
        overallConfidence: 81,
        overallConfidenceCategory: 'MEDIUM',
        extractedAt: new Date().toISOString(),
        ocrProvider: 'BHUMI-SETU DOCUMENT AI — DEMONSTRATION MODEL',
        ocrVersion: 'v3.2.0-DEMO',
        modelVersion: 'v4.2-OCR-EXTRACTOR',
      };

      this.extractions.set(rec1.id, rec1);

      const val1 = landRecordValidationService.validateRecord(rec1, {
        surveyNo: '124/2A',
        areaAcres: 2.71,
        ownerName: 'Ramesh Kumar S/o Satyanarayana',
        village: 'Tadikonda',
      });
      this.validations.set(rec1.id, val1);

      const task1: VerificationTask = {
        id: 'TASK-GNT-1242A',
        recordId: rec1.id,
        documentId: doc1.id,
        documentTitle: doc1.title,
        confidenceScore: 81,
        confidenceCategory: 'MEDIUM',
        errorCount: 0,
        warningCount: 1,
        jurisdiction: 'Guntur District',
        assignedOfficer: 'LAO Guntur Sector',
        ageDays: 1,
        priority: 'HIGH',
        status: 'PENDING',
        createdDate: '08 Sep 2026',
      };
      this.verificationTasks.set(task1.id, task1);

      // Seed Candidate CAND-AP-GNT-1242A (Golden Demo Scenario)
      const normSurvey = normalizationEngine.normalizeSurveyNumber(String(rec1.surveyNumber.value), 'ANDHRA_PRADESH');
      const normArea = normalizationEngine.normalizeAreaToAcres(rec1.area.value, String(rec1.areaUnit.value), 'ANDHRA_PRADESH');
      const normOwner = normalizationEngine.normalizeOwnerName(String(rec1.ownerName.value));

      const candidate1: LandRecordCandidate = {
        id: 'CAND-AP-GNT-1242A',
        documentId: doc1.id,
        status: 'CONFLICT_DETECTED',
        rawExtraction: rec1,
        normalizedData: {
          surveyNumber: normSurvey.canonical,
          originalSurveyNumber: String(rec1.surveyNumber.value),
          areaAcres: normArea.canonicalAcres,
          originalArea: typeof rec1.area.value === 'number' ? rec1.area.value : 2.35,
          originalUnit: String(rec1.areaUnit.value),
          ownerName: normOwner.canonical,
          originalOwnerName: String(rec1.ownerName.value),
          coOwners: ['Suresh Kumar', 'Lakshmi Devi'],
          village: String(rec1.village.value),
          tehsil: String(rec1.tehsil.value),
          district: String(rec1.district.value),
          state: String(rec1.state.value),
          stateJurisdiction: 'ANDHRA_PRADESH',
        },
        confidenceScore: rec1.overallConfidence,
        createdAt: '2026-09-08T04:12:00.000Z',
        updatedAt: '2026-09-08T04:15:30.000Z',
        assignedOfficer: 'LAO Guntur Division',
        fieldInspectionRequired: true,
        fieldInspectionTicketId: 'INSPECT-AP-GNT-2026-091',
        escalatedToCollector: false,
        ulpin: 'AP-GNT-001245',
        lifecycleHistory: [
          {
            fromState: 'NONE',
            toState: 'CANDIDATE_CREATED',
            actor: 'System Ingestion Agent',
            actorRole: 'SYSTEM_DAEMON',
            timestamp: '2026-09-08T04:12:00.000Z',
            reason: 'Created administrative candidate from extracted deed DOC-GNT-1242A',
            hashChainedLogId: 'LOG-INIT-CAND-01',
            auditHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          },
          {
            fromState: 'CANDIDATE_CREATED',
            toState: 'NORMALIZED',
            actor: 'Revenue Normalization Engine',
            actorRole: 'SYSTEM_DAEMON',
            timestamp: '2026-09-08T04:12:15.000Z',
            reason: 'Standardized Survey 124/2A and canonical area 2.35 Acres',
            hashChainedLogId: 'LOG-NORM-CAND-01',
            auditHash: '8f4b23a9d18e547392a0e41712a78f149b934ca495991b7852b855127ae41e46',
          },
          {
            fromState: 'NORMALIZED',
            toState: 'CONFLICT_DETECTED',
            actor: '4-Way Cross-Source Reconciliation Engine',
            actorRole: 'SYSTEM_DAEMON',
            timestamp: '2026-09-08T04:15:30.000Z',
            reason: 'Area discrepancy 13.28% exceeds 10% statutory threshold (2.35 Ac doc vs 2.71 Ac GIS Cadastral). Statutory field inspection mandatory.',
            hashChainedLogId: 'LOG-RECON-CAND-01',
            auditHash: '3a7c81d29e4b1a8f9024c6731e8b249a5b914ca495991b7852b85527ae41e469',
          },
        ],
      };

      candidate1.reconciliationResult = reconciliationEngine.reconcileCandidate(candidate1);
      this.candidates.set(candidate1.id, candidate1);
    }

    // Seed Verified Record for DOC-GNT-1481
    const doc2 = this.documents.get('DOC-GNT-1481');
    if (doc2) {
      const vlr: VerifiedLandRecord = {
        id: 'VLR-AP-GNT-1481',
        candidateId: 'CAND-AP-GNT-1481',
        documentId: doc2.id,
        ulpin: 'AP-GNT-001481',
        surveyNumber: '148/1',
        areaAcres: 1.85,
        primaryOwner: 'K. Venkat Rao',
        coOwners: [],
        village: 'Mangalagiri',
        tehsil: 'Mangalagiri',
        district: 'Guntur',
        state: 'Andhra Pradesh',
        landClassification: 'Wet Cultivable',
        verifiedByOfficer: 'LAO Guntur Division',
        promotedAt: '07 Sep 2026, 18:45 IST',
        immutableAuditBlockId: 'LOG-VLR-PROMOTED-001481',
        reconciliationSummary: {
          docArea: 1.85,
          rorArea: 1.85,
          gisArea: 1.85,
          twinArea: 1.85,
          areaDiscrepancyPct: 0.0,
          status: 'RECONCILED',
        },
      };
      this.verifiedRecords.set(vlr.id, vlr);
    }

    // Seed duplicate candidate
    this.duplicateCandidates.push({
      id: 'DUP-01',
      recordIdA: 'EXTRACT-DOC-GNT-1242A',
      recordIdB: 'EXTRACT-DOC-GNT-1242A-PREV',
      documentTitleA: 'Guntur_Tadikonda_Survey_124_2A_RoR_Deed.pdf',
      documentTitleB: 'Guntur_Tadikonda_Survey_124_2A_Archive.pdf',
      surveyNumber: '124/2A',
      village: 'Tadikonda',
      matchingFields: ['Survey Number', 'Village', 'Khata Number', 'Owner Name'],
      confidencePct: 94,
      status: 'PENDING',
    });
  }

  public getAllDocuments(): LandRecordDocument[] {
    return Array.from(this.documents.values());
  }

  public getDocument(id: string): LandRecordDocument | undefined {
    return this.documents.get(id);
  }

  public getExtraction(recordId: string): ExtractedLandRecord | undefined {
    return this.extractions.get(recordId);
  }

  public getExtractionByDocId(docId: string): ExtractedLandRecord | undefined {
    return Array.from(this.extractions.values()).find((e) => e.documentId === docId);
  }

  public getValidation(recordId: string): ValidationResult | undefined {
    return this.validations.get(recordId);
  }

  public getVerificationQueue(): VerificationTask[] {
    return Array.from(this.verificationTasks.values());
  }

  public getDuplicateCandidates(): DuplicateCandidate[] {
    return this.duplicateCandidates;
  }

  public getAllCandidates(): LandRecordCandidate[] {
    return Array.from(this.candidates.values());
  }

  public getCandidate(id: string): LandRecordCandidate | undefined {
    return this.candidates.get(id);
  }

  public getCandidateByDocId(docId: string): LandRecordCandidate | undefined {
    return Array.from(this.candidates.values()).find((c) => c.documentId === docId);
  }

  public getVerifiedRecords(): VerifiedLandRecord[] {
    return Array.from(this.verifiedRecords.values());
  }

  public getVerifiedRecord(id: string): VerifiedLandRecord | undefined {
    return this.verifiedRecords.get(id);
  }

  /**
   * Upload & Ingest Document
   */
  public async uploadDocument(
    file: { name: string; size: number; type: string },
    source: LandRecordDocument['source'] = 'MANUAL_UPLOAD'
  ): Promise<LandRecordDocument> {
    const id = `DOC-${Date.now().toString().slice(-6)}`;
    const ext = file.name.split('.').pop()?.toUpperCase() as any || 'PDF';

    const newDoc: LandRecordDocument = {
      id,
      title: file.name,
      fileType: ext,
      fileSizeBytes: file.size,
      fileSizeFormatted: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      uploadTime: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST',
      uploadedBy: 'Authenticated Land Officer',
      status: 'UPLOADED',
      source,
      storagePath: `s3://bhumi-setu-vault/documents/${new Date().getFullYear()}/${id}.${ext.toLowerCase()}`,
      documentLanguage: 'English + Telugu',
      detectedLanguage: 'English (88%), Telugu (12%)',
      ocrLanguage: 'en+te',
      processingLocale: 'te-IN',
    };

    this.documents.set(newDoc.id, newDoc);

    auditService.logEvent({
      eventType: 'DOCUMENT_UPLOADED' as any,
      module: 'SMART_LAND_RECORDS' as any,
      description: `Document '${newDoc.title}' (${newDoc.fileSizeFormatted}) uploaded to object storage vault.`,
      entityId: newDoc.id,
      userRole: 'REVENUE_OFFICER',
      jurisdiction: 'Guntur District',
    });

    return newDoc;
  }

  /**
   * Run OCR & Extraction Pipeline
   */
  public async processPipeline(docId: string): Promise<{
    doc: LandRecordDocument;
    record: ExtractedLandRecord;
    validation: ValidationResult;
    candidate?: LandRecordCandidate;
  }> {
    const doc = this.documents.get(docId);
    if (!doc) throw new Error(`Document ${docId} not found`);

    doc.status = 'PROCESSING';
    this.documents.set(doc.id, doc);

    auditService.logEvent({
      eventType: 'OCR_STARTED' as any,
      module: 'SMART_LAND_RECORDS' as any,
      description: `OCR tokenization started on '${doc.title}'.`,
      entityId: doc.id,
      userRole: 'REVENUE_OFFICER',
      jurisdiction: 'Guntur District',
    });

    // 1. OCR Execution
    const rawOcr = await ocrService.processDocument(doc);

    auditService.logEvent({
      eventType: 'OCR_COMPLETED' as any,
      module: 'SMART_LAND_RECORDS' as any,
      description: `OCR character tokenization completed (${rawOcr.lines.length} bounding text blocks extracted).`,
      entityId: doc.id,
      userRole: 'REVENUE_OFFICER',
      jurisdiction: 'Guntur District',
    });

    // 2. Structured Field Extraction
    const record = documentExtractionService.extractFields(rawOcr);
    this.extractions.set(record.id, record);

    auditService.logEvent({
      eventType: 'EXTRACTION_COMPLETED' as any,
      module: 'SMART_LAND_RECORDS' as any,
      description: `Extracted 17 structured land record fields with overall confidence ${record.overallConfidence}%.`,
      entityId: record.id,
      userRole: 'REVENUE_OFFICER',
      jurisdiction: 'Guntur District',
    });

    // 3. Validation Rule Engine
    const validation = landRecordValidationService.validateRecord(record);
    this.validations.set(record.id, validation);

    auditService.logEvent({
      eventType: 'VALIDATION_COMPLETED' as any,
      module: 'SMART_LAND_RECORDS' as any,
      description: `Validation completed with status ${validation.status} (${validation.issues.length} warnings/errors).`,
      entityId: record.id,
      userRole: 'REVENUE_OFFICER',
      jurisdiction: 'Guntur District',
    });

    // Update Doc status
    doc.status = validation.status === 'ERROR' ? 'VALIDATION_REQUIRED' : 'EXTRACTED';
    doc.extractedRecordId = record.id;
    this.documents.set(doc.id, doc);

    // Create Verification Task
    const task: VerificationTask = {
      id: `TASK-${doc.id}`,
      recordId: record.id,
      documentId: doc.id,
      documentTitle: doc.title,
      confidenceScore: record.overallConfidence,
      confidenceCategory: record.overallConfidenceCategory,
      errorCount: validation.issues.filter((i) => i.severity === 'ERROR').length,
      warningCount: validation.issues.filter((i) => i.severity === 'WARNING').length,
      jurisdiction: 'Guntur District',
      assignedOfficer: 'LAO Guntur Division',
      ageDays: 0,
      priority: validation.status === 'ERROR' ? 'CRITICAL' : 'HIGH',
      status: 'PENDING',
      createdDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    this.verificationTasks.set(task.id, task);

    // 4. Decoupled Administrative Candidate Generation
    const normSurvey = normalizationEngine.normalizeSurveyNumber(String(record.surveyNumber.value), 'ANDHRA_PRADESH');
    const normArea = normalizationEngine.normalizeAreaToAcres(record.area.value, String(record.areaUnit.value), 'ANDHRA_PRADESH');
    const normOwner = normalizationEngine.normalizeOwnerName(String(record.ownerName.value));

    const candidate: LandRecordCandidate = {
      id: `CAND-${doc.id}`,
      documentId: doc.id,
      status: 'CANDIDATE_CREATED',
      rawExtraction: record,
      normalizedData: {
        surveyNumber: normSurvey.canonical,
        originalSurveyNumber: String(record.surveyNumber.value),
        areaAcres: normArea.canonicalAcres,
        originalArea: typeof record.area.value === 'number' ? record.area.value : 0,
        originalUnit: String(record.areaUnit.value),
        ownerName: normOwner.canonical,
        originalOwnerName: String(record.ownerName.value),
        coOwners: Array.isArray(record.coOwners.value) ? record.coOwners.value : [],
        village: String(record.village.value),
        tehsil: String(record.tehsil.value),
        district: String(record.district.value),
        state: String(record.state.value),
        stateJurisdiction: 'ANDHRA_PRADESH',
      },
      confidenceScore: record.overallConfidence,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      assignedOfficer: 'LAO Guntur Division',
      fieldInspectionRequired: false,
      escalatedToCollector: false,
      ulpin: `AP-GNT-${Math.floor(100000 + Math.random() * 900000)}`,
      lifecycleHistory: [],
    };

    // Transition: CANDIDATE_CREATED -> NORMALIZED
    const initLog = auditService.logEvent({
      actorName: 'Revenue Pipeline Engine',
      actorRole: 'SYSTEM_DAEMON',
      action: 'LAND_RECORD_CANDIDATE_CREATED',
      entityType: 'LandRecordCandidate',
      entityId: candidate.id,
      newValue: 'CANDIDATE_CREATED',
      reason: `Ingested candidate from extracted deed '${doc.title}'.`,
    });
    candidate.lifecycleHistory.push({
      fromState: 'NONE',
      toState: 'CANDIDATE_CREATED',
      actor: 'Revenue Pipeline Engine',
      actorRole: 'SYSTEM_DAEMON',
      timestamp: new Date().toISOString(),
      reason: `Ingested candidate from extracted deed '${doc.title}'.`,
      hashChainedLogId: initLog.id,
      auditHash: initLog.currentHash,
    });

    // 5. 4-Way Cross-Source Reconciliation
    const reconResult = reconciliationEngine.reconcileCandidate(candidate);
    candidate.reconciliationResult = reconResult;
    candidate.status = reconResult.hasMajorConflict ? 'CONFLICT_DETECTED' : 'MATCHED_ROR';
    candidate.fieldInspectionRequired = reconResult.statutoryInspectionMandatory;

    const reconLog = auditService.logEvent({
      actorName: '4-Way Reconciliation Engine',
      actorRole: 'SYSTEM_DAEMON',
      action: candidate.status === 'CONFLICT_DETECTED' ? 'RECONCILIATION_CONFLICT_FLAGGED' : 'RECONCILIATION_MATCHED',
      entityType: 'LandRecordCandidate',
      entityId: candidate.id,
      oldValue: 'NORMALIZED',
      newValue: candidate.status,
      reason: reconResult.areaAnalysis.narrative,
    });
    candidate.lifecycleHistory.push({
      fromState: 'NORMALIZED',
      toState: candidate.status,
      actor: '4-Way Reconciliation Engine',
      actorRole: 'SYSTEM_DAEMON',
      timestamp: new Date().toISOString(),
      reason: reconResult.areaAnalysis.narrative,
      hashChainedLogId: reconLog.id,
      auditHash: reconLog.currentHash,
    });

    this.candidates.set(candidate.id, candidate);

    return { doc, record, validation, candidate };
  }

  /**
   * Field Correction by Authorized Officer (Chained with SHA-256 Audit Trail)
   */
  public correctField(
    taskId: string,
    fieldKey: keyof ExtractedLandRecord,
    newValue: string,
    reason: string,
    userName: string
  ) {
    const task = this.verificationTasks.get(taskId);
    if (!task) return;

    const record = this.extractions.get(task.recordId);
    if (!record) return;

    const targetField = record[fieldKey] as any;
    if (targetField && typeof targetField === 'object' && 'value' in targetField) {
      const origVal = String(targetField.value);
      targetField.value = newValue;
      targetField.verificationStatus = 'CORRECTED';

      // Record correction log
      const corr: VerificationCorrection = {
        id: `CORR-${Date.now()}`,
        taskId,
        field: fieldKey,
        originalValue: origVal,
        correctedValue: newValue,
        user: userName,
        timestamp: new Date().toISOString(),
        reason,
      };
      this.corrections.push(corr);

      // Re-run validation
      const updatedVal = landRecordValidationService.validateRecord(record);
      this.validations.set(record.id, updatedVal);

      // Audit Log with SHA-256 hash chaining
      const auditLog = auditService.logEvent({
        actorName: userName,
        actorRole: 'REVENUE_OFFICER',
        action: 'LAND_RECORD_FIELD_CORRECTED',
        entityType: 'LandRecordCandidate',
        entityId: record.id,
        oldValue: origVal,
        newValue: newValue,
        reason: `Field '${fieldKey}' manually corrected. Reason: ${reason}`,
      });

      // Update candidate if present
      const candidate = this.getCandidateByDocId(task.documentId);
      if (candidate) {
        if (fieldKey === 'surveyNumber') candidate.normalizedData.surveyNumber = newValue;
        if (fieldKey === 'ownerName') candidate.normalizedData.ownerName = newValue;
        if (fieldKey === 'area') {
          const numArea = parseFloat(newValue) || candidate.normalizedData.areaAcres;
          candidate.normalizedData.areaAcres = numArea;
        }
        candidate.updatedAt = new Date().toISOString();
        candidate.reconciliationResult = reconciliationEngine.reconcileCandidate(candidate);
        candidate.lifecycleHistory.push({
          fromState: candidate.status,
          toState: candidate.status,
          actor: userName,
          actorRole: 'REVENUE_OFFICER',
          timestamp: new Date().toISOString(),
          reason: `Field '${fieldKey}' updated to '${newValue}'. Reason: ${reason}`,
          hashChainedLogId: auditLog.id,
          auditHash: auditLog.currentHash,
        });
      }
    }
  }

  /**
   * Statutory Officer Action: Request Mandatory Physical Field Inspection
   */
  public requestFieldInspection(
    candidateId: string,
    reason: string,
    priority: 'HIGH' | 'CRITICAL' = 'CRITICAL',
    officerName = 'LAO Guntur Division'
  ): { candidate: LandRecordCandidate; ticketId: string } {
    const candidate = this.candidates.get(candidateId);
    if (!candidate) throw new Error(`Candidate ${candidateId} not found`);

    const ticketId = `INSPECT-AP-GNT-${Date.now().toString().slice(-4)}`;
    const prevStatus = candidate.status;
    candidate.status = 'PENDING_FIELD_INSPECTION';
    candidate.fieldInspectionRequired = true;
    candidate.fieldInspectionTicketId = ticketId;
    candidate.updatedAt = new Date().toISOString();

    const auditLog = auditService.logEvent({
      actorName: officerName,
      actorRole: 'REVENUE_OFFICER',
      action: 'STATUTORY_FIELD_INSPECTION_ORDERED',
      entityType: 'LandRecordCandidate',
      entityId: candidate.id,
      oldValue: prevStatus,
      newValue: 'PENDING_FIELD_INSPECTION',
      reason: `Statutory DGPS ground survey dispatched (Ticket: ${ticketId}). Reason: ${reason}`,
    });

    candidate.lifecycleHistory.push({
      fromState: prevStatus,
      toState: 'PENDING_FIELD_INSPECTION',
      actor: officerName,
      actorRole: 'REVENUE_OFFICER',
      timestamp: new Date().toISOString(),
      reason: `Field survey ticket ${ticketId} issued. Reason: ${reason}`,
      hashChainedLogId: auditLog.id,
      auditHash: auditLog.currentHash,
    });

    this.candidates.set(candidate.id, candidate);
    return { candidate, ticketId };
  }

  /**
   * Statutory Officer Action: Escalate Complex Conflict to District Collector
   */
  public escalateToCollector(
    candidateId: string,
    escalationMemo: string,
    officerName = 'LAO Guntur Division'
  ): LandRecordCandidate {
    const candidate = this.candidates.get(candidateId);
    if (!candidate) throw new Error(`Candidate ${candidateId} not found`);

    const prevStatus = candidate.status;
    candidate.status = 'ESCALATED_TO_COLLECTOR';
    candidate.escalatedToCollector = true;
    candidate.escalationMemo = escalationMemo;
    candidate.updatedAt = new Date().toISOString();

    const auditLog = auditService.logEvent({
      actorName: officerName,
      actorRole: 'REVENUE_OFFICER',
      action: 'ESCALATION_TO_DISTRICT_COLLECTOR',
      entityType: 'LandRecordCandidate',
      entityId: candidate.id,
      oldValue: prevStatus,
      newValue: 'ESCALATED_TO_COLLECTOR',
      reason: `Escalated to District Collector bench: ${escalationMemo}`,
    });

    candidate.lifecycleHistory.push({
      fromState: prevStatus,
      toState: 'ESCALATED_TO_COLLECTOR',
      actor: officerName,
      actorRole: 'REVENUE_OFFICER',
      timestamp: new Date().toISOString(),
      reason: `Escalation Memo: ${escalationMemo}`,
      hashChainedLogId: auditLog.id,
      auditHash: auditLog.currentHash,
    });

    this.candidates.set(candidate.id, candidate);
    return candidate;
  }

  /**
   * Officer Verify & Promote to Official Government Land Record (Maker-Checker)
   */
  public verifyAndPromote(
    candidateId: string,
    officerNotes: string,
    officerName = 'LAO Guntur Division'
  ): { candidate: LandRecordCandidate; verifiedRecord: VerifiedLandRecord } {
    const candidate = this.candidates.get(candidateId);
    if (!candidate) throw new Error(`Candidate ${candidateId} not found`);

    const prevStatus = candidate.status;
    candidate.status = 'PROMOTED_TO_OFFICIAL_RECORD';
    candidate.checkerNotes = officerNotes;
    candidate.updatedAt = new Date().toISOString();

    const ulpin = candidate.ulpin || `AP-GNT-${Math.floor(100000 + Math.random() * 900000)}`;
    const verifiedRecordId = `VLR-${candidate.id.replace('CAND-', '')}`;
    candidate.officialRecordId = verifiedRecordId;

    const auditLog = auditService.logEvent({
      actorName: officerName,
      actorRole: 'REVENUE_OFFICER',
      action: 'LAND_RECORD_VERIFIED_AND_PROMOTED',
      entityType: 'LandRecordCandidate',
      entityId: candidate.id,
      oldValue: prevStatus,
      newValue: 'PROMOTED_TO_OFFICIAL_RECORD',
      reason: `Statutory verification completed. Promoted to Official Government Record (ULPIN: ${ulpin}). Notes: ${officerNotes}`,
    });

    candidate.lifecycleHistory.push({
      fromState: prevStatus,
      toState: 'PROMOTED_TO_OFFICIAL_RECORD',
      actor: officerName,
      actorRole: 'REVENUE_OFFICER',
      timestamp: new Date().toISOString(),
      reason: `Promoted to Official Land Record. Notes: ${officerNotes}`,
      hashChainedLogId: auditLog.id,
      auditHash: auditLog.currentHash,
    });

    // Create Verified Land Record
    const verifiedRecord: VerifiedLandRecord = {
      id: verifiedRecordId,
      candidateId: candidate.id,
      documentId: candidate.documentId,
      ulpin,
      surveyNumber: candidate.normalizedData.surveyNumber,
      areaAcres: candidate.normalizedData.areaAcres,
      primaryOwner: candidate.normalizedData.ownerName,
      coOwners: candidate.normalizedData.coOwners,
      village: candidate.normalizedData.village,
      tehsil: candidate.normalizedData.tehsil,
      district: candidate.normalizedData.district,
      state: candidate.normalizedData.state,
      landClassification: String(candidate.rawExtraction.landClassification.value || 'Jirayati Agricultural'),
      verifiedByOfficer: officerName,
      promotedAt: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST',
      immutableAuditBlockId: auditLog.id,
      reconciliationSummary: {
        docArea: candidate.normalizedData.areaAcres,
        rorArea: candidate.reconciliationResult?.areaAnalysis.rorAcres || candidate.normalizedData.areaAcres,
        gisArea: candidate.reconciliationResult?.areaAnalysis.gisAcres || candidate.normalizedData.areaAcres,
        twinArea: candidate.reconciliationResult?.areaAnalysis.projectTwinAcres || candidate.normalizedData.areaAcres,
        areaDiscrepancyPct: candidate.reconciliationResult?.areaAnalysis.maxVariancePct || 0,
        status: candidate.reconciliationResult?.hasMajorConflict ? 'VERIFIED_WITH_VARIANCE' : 'RECONCILED',
      },
    };

    this.verifiedRecords.set(verifiedRecord.id, verifiedRecord);
    this.candidates.set(candidate.id, candidate);

    // Update document status
    const doc = this.documents.get(candidate.documentId);
    if (doc) {
      doc.status = 'VERIFIED';
      this.documents.set(doc.id, doc);
    }

    return { candidate, verifiedRecord };
  }

  /**
   * Reject Invalid Document / Fraudulent Candidate
   */
  public rejectCandidate(
    candidateId: string,
    rejectionReason: string,
    officerName = 'LAO Guntur Division'
  ): LandRecordCandidate {
    const candidate = this.candidates.get(candidateId);
    if (!candidate) throw new Error(`Candidate ${candidateId} not found`);

    const prevStatus = candidate.status;
    candidate.status = 'REJECTED';
    candidate.updatedAt = new Date().toISOString();

    const auditLog = auditService.logEvent({
      actorName: officerName,
      actorRole: 'REVENUE_OFFICER',
      action: 'LAND_RECORD_CANDIDATE_REJECTED',
      entityType: 'LandRecordCandidate',
      entityId: candidate.id,
      oldValue: prevStatus,
      newValue: 'REJECTED',
      reason: `Candidate rejected by revenue officer: ${rejectionReason}`,
    });

    candidate.lifecycleHistory.push({
      fromState: prevStatus,
      toState: 'REJECTED',
      actor: officerName,
      actorRole: 'REVENUE_OFFICER',
      timestamp: new Date().toISOString(),
      reason: rejectionReason,
      hashChainedLogId: auditLog.id,
      auditHash: auditLog.currentHash,
    });

    const doc = this.documents.get(candidate.documentId);
    if (doc) {
      doc.status = 'REJECTED';
      this.documents.set(doc.id, doc);
    }

    this.candidates.set(candidate.id, candidate);
    return candidate;
  }

  /**
   * Officer Verify & Approve Record (Legacy Wrapper for verification tasks)
   */
  public verifyRecord(taskId: string, officerName: string) {
    const task = this.verificationTasks.get(taskId);
    if (!task) return;

    task.status = 'ACCEPTED';
    this.verificationTasks.set(task.id, task);

    const doc = this.documents.get(task.documentId);
    if (doc) {
      doc.status = 'VERIFIED';
      this.documents.set(doc.id, doc);
    }

    const candidate = this.getCandidateByDocId(task.documentId);
    if (candidate) {
      this.verifyAndPromote(candidate.id, 'Approved via officer verification queue', officerName);
    } else {
      auditService.logEvent({
        actorName: officerName,
        actorRole: 'REVENUE_OFFICER',
        action: 'LAND_RECORD_VERIFIED',
        entityType: 'ExtractedLandRecord',
        entityId: task.recordId,
        reason: `Land record '${task.documentTitle}' approved and verified by ${officerName}.`,
      });
    }
  }

  /**
   * Field Conflict Matrix Generator
   */
  public getConflicts(recordId: string): FieldConflict[] {
    const record = this.extractions.get(recordId);
    const docValArea = record ? `${record.area.value} Acres` : '2.35 Acres';
    const docValOwner = record ? record.ownerName.value : 'Ramesh Kumar S/o Satyanarayana';

    return [
      {
        fieldKey: 'surveyNumber',
        fieldLabel: 'Survey / Khasra Number',
        documentValue: '124/2A',
        landRecordValue: '124/2A',
        gisValue: '124/2A',
        projectValue: '124/2A',
        status: 'MATCH',
      },
      {
        fieldKey: 'area',
        fieldLabel: 'Land Extent / Area',
        documentValue: docValArea,
        landRecordValue: '2.71 Acres',
        gisValue: '2.71 Acres',
        projectValue: '2.71 Acres',
        status: 'CONFLICT',
      },
      {
        fieldKey: 'ownerName',
        fieldLabel: 'Primary Landowner',
        documentValue: docValOwner,
        landRecordValue: 'Ramesh Kumar & Co-sharers',
        gisValue: 'Ramesh Kumar',
        projectValue: 'Ramesh Kumar',
        status: 'MATCH',
      },
      {
        fieldKey: 'khataNumber',
        fieldLabel: 'Khata Number',
        documentValue: '812',
        landRecordValue: '812',
        gisValue: '812',
        projectValue: '812',
        status: 'MATCH',
      },
    ];
  }
}

export const landRecordPipelineService = new LandRecordPipelineService();
