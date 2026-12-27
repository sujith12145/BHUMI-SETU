import { LandRecordDocument, BoundingBox } from '../types/landRecordTypes';

export interface OCRLineToken {
  text: string;
  confidence: number;
  boundingBox: BoundingBox;
}

export interface RawOCRResult {
  documentId: string;
  fullText: string;
  lines: OCRLineToken[];
  pageCount: number;
  providerName: string;
  providerVersion: string;
  isSimulated: boolean;
  processedAt: string;
}

export interface OCRProvider {
  providerName: string;
  providerVersion: string;
  isSimulated: boolean;
  processDocument(doc: LandRecordDocument): Promise<RawOCRResult>;
}

/**
 * Simulated OCR Engine Provider (Deterministic Hackathon Fixture)
 * Provides realistic bounding box coordinates and character tokens.
 */
export class SimulatedOCRProvider implements OCRProvider {
  providerName = 'BHUMI-SETU DOCUMENT AI — DEMONSTRATION MODEL (PaddleOCR Engine Adapter)';
  providerVersion = 'v3.2.0-DEMO';
  isSimulated = true;

  public async processDocument(doc: LandRecordDocument): Promise<RawOCRResult> {
    console.log(`[OCR ENGINE] Running OCR tokenization on ${doc.title} (${doc.id})`);

    const isGunturDeed = doc.title.toLowerCase().includes('guntur') || doc.title.toLowerCase().includes('nh48') || doc.id.includes('gnt');

    const lines: OCRLineToken[] = [
      {
        text: 'GOVERNMENT OF ANDHRA PRADESH - REVENUE DEPARTMENT',
        confidence: 0.98,
        boundingBox: { x: 10, y: 5, width: 80, height: 4, page: 1, label: 'Header' },
      },
      {
        text: isGunturDeed ? 'FORM 1B - RECORD OF RIGHTS (RoR) - TADIKONDA VILLAGE' : 'KHATIAN EXTRACT - LAND TITLE CERTIFICATE',
        confidence: 0.96,
        boundingBox: { x: 15, y: 11, width: 70, height: 5, page: 1, label: 'Title' },
      },
      {
        text: isGunturDeed ? 'Survey / Khasra Number: 124/2A' : 'Survey / Khasra Number: 148/1',
        confidence: 0.94,
        boundingBox: { x: 12, y: 20, width: 38, height: 4, page: 1, label: 'Survey Number' },
      },
      {
        text: isGunturDeed ? 'Khata Number: 812 / Pattadar Passbook: AP-GNT-812' : 'Khata Number: 402',
        confidence: 0.88,
        boundingBox: { x: 52, y: 20, width: 36, height: 4, page: 1, label: 'Khata Number' },
      },
      {
        text: isGunturDeed ? 'Landowner Name: Ramesh Kumar S/o Satyanarayana' : 'Landowner Name: Venkateswara Rao S/o Rama Rao',
        confidence: 0.71,
        boundingBox: { x: 12, y: 28, width: 76, height: 4, page: 1, label: 'Owner Name' },
      },
      {
        text: isGunturDeed ? 'Co-Owners: Suresh Kumar, Lakshmi Devi' : 'Co-Owners: Subba Rao',
        confidence: 0.68,
        boundingBox: { x: 12, y: 34, width: 76, height: 4, page: 1, label: 'Co-Owners' },
      },
      {
        text: isGunturDeed ? 'Total Extent / Area: 2.35 ACRES (Wet Agricultural)' : 'Total Extent / Area: 5.18 ACRES',
        confidence: 0.48,
        boundingBox: { x: 12, y: 42, width: 42, height: 4, page: 1, label: 'Area' },
      },
      {
        text: isGunturDeed ? 'Village: Tadikonda | Tehsil: Guntur Rural | District: Guntur' : 'Village: Mangalagiri | District: Guntur',
        confidence: 0.97,
        boundingBox: { x: 12, y: 50, width: 76, height: 4, page: 1, label: 'Village & District' },
      },
      {
        text: 'Land Classification: Jirayati Agricultural (Dry Land Class A)',
        confidence: 0.89,
        boundingBox: { x: 12, y: 58, width: 65, height: 4, page: 1, label: 'Land Classification' },
      },
      {
        text: isGunturDeed ? 'Mutation Entry No: MUT-2024-AP-GNT-9182' : 'Mutation Entry No: MUT-2022-AP-GNT-4412',
        confidence: 0.92,
        boundingBox: { x: 12, y: 66, width: 50, height: 4, page: 1, label: 'Mutation Number' },
      },
      {
        text: 'Registration Deed No: REG-8819/2024 (Sub-Registrar Guntur)',
        confidence: 0.86,
        boundingBox: { x: 12, y: 74, width: 60, height: 4, page: 1, label: 'Registration Number' },
      },
      {
        text: 'Document Issuance Date: 14-Feb-2024',
        confidence: 0.95,
        boundingBox: { x: 12, y: 82, width: 40, height: 4, page: 1, label: 'Document Date' },
      },
    ];

    const fullText = lines.map((l) => l.text).join('\n');

    return {
      documentId: doc.id,
      fullText,
      lines,
      pageCount: 1,
      providerName: this.providerName,
      providerVersion: this.providerVersion,
      isSimulated: true,
      processedAt: new Date().toISOString(),
    };
  }
}

/**
 * Production PaddleOCR / Tesseract HTTP Adapter Stub
 */
export class PaddleOCRAdapter implements OCRProvider {
  providerName = 'PaddleOCR v2.7 Native GPU Service Gateway';
  providerVersion = 'v2.7.0-PROD';
  isSimulated = false;

  private endpointUrl: string;

  constructor(endpointUrl: string = 'http://localhost:8000/api/ocr/process') {
    this.endpointUrl = endpointUrl;
  }

  public async processDocument(doc: LandRecordDocument): Promise<RawOCRResult> {
    try {
      const response = await fetch(this.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: doc.id, storagePath: doc.storagePath }),
      });
      if (!response.ok) throw new Error(`PaddleOCR endpoint returned HTTP ${response.status}`);
      return await response.json();
    } catch (err) {
      console.warn('[PaddleOCR Gateway] Real endpoint unreachable. Falling back to Simulated OCR Provider.');
      const fallback = new SimulatedOCRProvider();
      return fallback.processDocument(doc);
    }
  }
}

export const ocrService = new SimulatedOCRProvider();
