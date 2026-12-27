const fs = require('fs');
const path = require('path');

const rawData = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'datasets', 'landscan_digitization_dataset.json'), 'utf8'));

const tsLines = [];

tsLines.push(`// ============================================================================
// LANDSCAN AI: STANDARDIZED SEED DATASET (SIH INTELLIGENT LAND RECORD DIGITIZATION)
// 60 Real-world records across AP, MH, and KA covering RoR, 7/12, RTC Pahani, Mutations
// Generated from data/datasets/landscan_digitization_dataset.json
// ============================================================================

import {
  LandRecordDocument,
  ExtractedLandRecord,
  VerificationTask,
  ValidationResult,
  BoundingBox
} from '../../types/landRecordTypes';
`);

// Documents
tsLines.push(`export const LANDSCAN_DOCUMENTS: LandRecordDocument[] = [`);
rawData.documents.forEach((doc) => {
  const fileType = doc.document_type === 'RoR' ? 'PDF' : 'JPG';
  const processingStatus = doc.status === 'verified_auto' || doc.status === 'verified'
    ? 'VERIFIED'
    : doc.status === 'needs_review'
    ? 'VALIDATION_REQUIRED'
    : doc.status === 'rejected'
    ? 'FAILED'
    : 'PROCESSING';

  tsLines.push(`  {
    id: ${JSON.stringify(doc.id)},
    title: ${JSON.stringify(doc.file_title)},
    fileType: ${JSON.stringify(fileType)},
    fileSizeBytes: ${doc.file_size_bytes},
    fileSizeFormatted: '${(doc.file_size_bytes / 1048576).toFixed(2)} MB',
    uploadTime: ${JSON.stringify(doc.uploaded_at)},
    uploadedBy: ${JSON.stringify(doc.uploaded_by)},
    status: ${JSON.stringify(processingStatus)},
    source: 'STATE_BHULEKH',
    storagePath: ${JSON.stringify(doc.file_path)},
    documentLanguage: ${JSON.stringify(doc.language_name)},
    detectedLanguage: ${JSON.stringify(doc.language_name + ' (94%)')},
    ocrLanguage: ${JSON.stringify(doc.language_hint + '+en')},
    processingLocale: ${JSON.stringify(doc.language_hint + '-IN')},
    extractedRecordId: 'EXTRACT-${doc.id}',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },`);
});
tsLines.push(`];\n`);

// Extractions
tsLines.push(`export const LANDSCAN_EXTRACTIONS: ExtractedLandRecord[] = [`);
rawData.extractions.forEach((ext, idx) => {
  const doc = rawData.documents[idx];
  const confItems = rawData.field_confidence.filter(f => f.extraction_id === ext.id);
  const avgConf = confItems.reduce((acc, curr) => acc + curr.confidence_score, 0) / (confItems.length || 1);
  const confCat = avgConf >= 0.85 ? 'HIGH' : avgConf >= 0.60 ? 'MEDIUM' : 'LOW';

  const getFieldConf = (name) => {
    const item = confItems.find(f => f.field_name === name);
    return item ? item.confidence_score : 0.92;
  };

  const areaUnit = ext.plot_area_unit.toUpperCase() === 'HECTARE' ? 'HECTARE' : ext.plot_area_unit.toUpperCase() === 'GUNTA' ? 'GUNTHA' : 'ACRE';

  tsLines.push(`  {
    id: ${JSON.stringify(ext.id)},
    documentId: ${JSON.stringify(ext.document_id)},
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: ${JSON.stringify(ext.owner_name)},
      confidence: ${getFieldConf('owner_name')},
      confidenceCategory: ${getFieldConf('owner_name') >= 0.85 ? "'HIGH'" : "'MEDIUM'"},
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: ${doc.status === 'verified' ? "'CORRECTED'" : doc.status === 'verified_auto' ? "'VERIFIED'" : "'UNVERIFIED'"}
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ${JSON.stringify(ext.co_owners || [])},
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: ${JSON.stringify(ext.survey_number)},
      confidence: ${getFieldConf('survey_number')},
      confidenceCategory: ${getFieldConf('survey_number') >= 0.85 ? "'HIGH'" : "'MEDIUM'"},
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: ${JSON.stringify(ext.khasra_number)},
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: ${JSON.stringify(ext.khata_number)},
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: ${JSON.stringify(ext.survey_number.split('/')[1] || '1')},
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: ${ext.plot_area_value},
      confidence: ${getFieldConf('plot_area_value')},
      confidenceCategory: ${getFieldConf('plot_area_value') >= 0.85 ? "'HIGH'" : "'MEDIUM'"},
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: ${doc.status === 'verified' ? "'CORRECTED'" : "'VERIFIED'"}
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: '${areaUnit}',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: ${JSON.stringify(ext.village)},
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: ${JSON.stringify(ext.tehsil)},
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: ${JSON.stringify(ext.district)},
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: ${JSON.stringify(ext.state)},
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: ${JSON.stringify(ext.land_classification)},
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: ${JSON.stringify(ext.mutation_records[0]?.mutation_no || 'MUT-2024-001')},
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: ${JSON.stringify(ext.registration_info?.deed_number || 'REG-2022-101')},
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: ${ext.normalized_area_acres},
    overallConfidence: ${Number(avgConf.toFixed(2))},
    overallConfidenceCategory: '${confCat}',
    extractedAt: ${JSON.stringify(ext.created_at)},
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },`);
});
tsLines.push(`];\n`);

// Verification Tasks
tsLines.push(`export const LANDSCAN_VERIFICATION_TASKS: VerificationTask[] = [`);
rawData.review_tasks.forEach((t) => {
  tsLines.push(`  {
    id: ${JSON.stringify(t.id)},
    recordId: ${JSON.stringify(t.extraction_id)},
    documentId: ${JSON.stringify(t.document_id)},
    documentTitle: ${JSON.stringify(t.document_id + ' Title Verification Dossier')},
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: t.priority === 'HIGH' ? 1 : 0,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: ${JSON.stringify(t.assigned_to_name)},
    ageDays: 2,
    priority: ${JSON.stringify(t.priority)},
    status: ${t.status === 'completed' ? "'ACCEPTED'" : "'PENDING'"},
    createdDate: '2026-09-10'
  },`);
});
tsLines.push(`];\n`);

// Validations
tsLines.push(`export const LANDSCAN_VALIDATIONS: ValidationResult[] = [`);
const uniqueExtIds = [...new Set(rawData.validations.map(v => v.extraction_id))];
uniqueExtIds.forEach((eid) => {
  const rules = rawData.validations.filter(v => v.extraction_id === eid);
  const hasFail = rules.some(r => !r.passed);
  const ext = rawData.extractions.find(e => e.id === eid);

  tsLines.push(`  {
    recordId: ${JSON.stringify(eid)},
    documentId: ${JSON.stringify(ext ? ext.document_id : '')},
    status: ${hasFail ? "'WARNING'" : "'VALID'"},
    validatedAt: ${JSON.stringify(rules[0]?.validated_at || new Date().toISOString())},
    issues: [
${rules.filter(r => !r.passed).map(r => `      {
        id: 'ISSUE-' + ${JSON.stringify(r.id)},
        field: ${JSON.stringify(r.rule_id)},
        issueType: ${r.rule_id === 'AREA_TOLERANCE_CHECK' ? "'AREA_MISMATCH'" : r.rule_id === 'DUPLICATE_SURVEY' ? "'DUPLICATE_FOUND'" : "'FORMAT_INVALID'"},
        severity: 'WARNING',
        message: ${JSON.stringify(r.message)}
      }`).join(',\n')}
    ]
  },`);
});
tsLines.push(`];\n`);

fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'seedData', 'landScanDataset.ts'), tsLines.join('\n'));
console.log('src/data/seedData/landScanDataset.ts successfully written!');
