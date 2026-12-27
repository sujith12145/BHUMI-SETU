import { DocumentItem } from '../types';

export interface ExtractedDocumentFields {
  surveyNo?: string;
  ulpin?: string;
  ownerName?: string;
  areaAcres?: number;
  village?: string;
  awardAmountLakhs?: number;
  date?: string;
}

export interface FieldDiff {
  field: keyof ExtractedDocumentFields;
  label: string;
  extractedValue: string;
  dbValue: string;
  hasMismatch: boolean;
  difference?: string;
}

export interface DocumentDiffResult {
  documentId: string;
  confidenceScore: number;
  status: 'VERIFIED' | 'MISMATCH_FLAGGED' | 'REQUIRES_VERIFICATION';
  extractedFields: ExtractedDocumentFields;
  dbFields: ExtractedDocumentFields;
  fieldDiffs: FieldDiff[];
  engineName: string;
  isSimulated: boolean;
}

export interface IOCRExtractor {
  extractAndCompare(doc: DocumentItem): Promise<DocumentDiffResult>;
}

/**
 * Service Abstraction Engine for Document OCR & Land Record Comparison.
 * This class abstracts PaddleOCR / Tesseract or Cloud Vision API implementations.
 * Currently backed by SimulatedOCRExtractor for prototype demonstration.
 */
export class DocumentOCRService implements IOCRExtractor {
  private engineName = 'PaddleOCR v3.2 [SANDBOX / SIMULATED ENGINE]';

  public async extractAndCompare(doc: DocumentItem): Promise<DocumentDiffResult> {
    console.log(`[SANDBOX OCR ENGINE] Running OCR Extraction on Document: ${doc.title} (${doc.id})`);

    // Simulated field extraction and comparison logic
    const extractedFields: ExtractedDocumentFields = {
      surveyNo: doc.extractedSurveyNo || '128/2',
      ulpin: 'ULPIN-AP-GNT-1282',
      ownerName: 'Venkateswara Rao S/o Rama Rao',
      areaAcres: doc.extractedArea ? parseFloat(doc.extractedArea) : 5.18,
      village: 'Tadikonda',
      awardAmountLakhs: 42.20,
      date: doc.uploadDate || '2026-02-14',
    };

    const dbFields: ExtractedDocumentFields = {
      surveyNo: '128/2',
      ulpin: 'ULPIN-AP-GNT-1282',
      ownerName: 'Venkateswara Rao & Co-sharers',
      areaAcres: doc.dbArea ? parseFloat(doc.dbArea) : 4.82,
      village: 'Tadikonda',
      awardAmountLakhs: 42.20,
      date: '2026-02-14',
    };

    const areaDiff = (extractedFields.areaAcres || 0) - (dbFields.areaAcres || 0);

    const fieldDiffs: FieldDiff[] = [
      {
        field: 'surveyNo',
        label: 'Survey Number',
        extractedValue: extractedFields.surveyNo || '',
        dbValue: dbFields.surveyNo || '',
        hasMismatch: extractedFields.surveyNo !== dbFields.surveyNo,
      },
      {
        field: 'ulpin',
        label: 'ULPIN',
        extractedValue: extractedFields.ulpin || '',
        dbValue: dbFields.ulpin || '',
        hasMismatch: extractedFields.ulpin !== dbFields.ulpin,
      },
      {
        field: 'ownerName',
        label: 'Owner Name',
        extractedValue: extractedFields.ownerName || '',
        dbValue: dbFields.ownerName || '',
        hasMismatch: extractedFields.ownerName !== dbFields.ownerName,
        difference: extractedFields.ownerName !== dbFields.ownerName ? 'Deed lists sole owner; Revenue DB lists co-sharers' : undefined,
      },
      {
        field: 'areaAcres',
        label: 'Land Area (Acres)',
        extractedValue: `${extractedFields.areaAcres} Acres`,
        dbValue: `${dbFields.areaAcres} Acres`,
        hasMismatch: Math.abs(areaDiff) > 0.01,
        difference: areaDiff > 0 ? `+${areaDiff.toFixed(2)} Acres` : `${areaDiff.toFixed(2)} Acres`,
      },
      {
        field: 'village',
        label: 'Village',
        extractedValue: extractedFields.village || '',
        dbValue: dbFields.village || '',
        hasMismatch: extractedFields.village !== dbFields.village,
      },
      {
        field: 'awardAmountLakhs',
        label: 'Award Amount',
        extractedValue: `₹${extractedFields.awardAmountLakhs} Lakhs`,
        dbValue: `₹${dbFields.awardAmountLakhs} Lakhs`,
        hasMismatch: extractedFields.awardAmountLakhs !== dbFields.awardAmountLakhs,
      },
      {
        field: 'date',
        label: 'Record Date',
        extractedValue: extractedFields.date || '',
        dbValue: dbFields.date || '',
        hasMismatch: extractedFields.date !== dbFields.date,
      },
    ];

    const hasAnyMismatch = fieldDiffs.some(f => f.hasMismatch);

    return {
      documentId: doc.id,
      confidenceScore: doc.confidenceScore || 97,
      status: hasAnyMismatch ? 'REQUIRES_VERIFICATION' : 'VERIFIED',
      extractedFields,
      dbFields,
      fieldDiffs,
      engineName: this.engineName,
      isSimulated: true,
    };
  }
}

export const documentOCRService = new DocumentOCRService();
