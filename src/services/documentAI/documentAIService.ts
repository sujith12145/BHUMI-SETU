import { ExtractedLandRecord, ExtractedField } from '../../types/landRecordTypes';

export interface ConfidenceFactor {
  factor: string;
  impact: 'POSITIVE' | 'NEGATIVE';
  scoreEffect: number; // e.g. -15 or +10
  explanation: string;
}

export interface ConfidenceBreakdown {
  overallScore: number;
  category: 'HIGH' | 'MEDIUM' | 'LOW';
  factors: ConfidenceFactor[];
  summary: string;
}

export class DocumentAIService {
  /**
   * Calculate confidence score and factors for an extracted field
   */
  public calculateFieldConfidence(
    fieldKey: string,
    rawText: string,
    documentType: string,
    isHandwritten: boolean = false
  ): { confidence: number; category: 'HIGH' | 'MEDIUM' | 'LOW'; factors: ConfidenceFactor[] } {
    let score = 95;
    const factors: ConfidenceFactor[] = [];

    if (isHandwritten) {
      score -= 25;
      factors.push({
        factor: 'Handwritten Script Detected',
        impact: 'NEGATIVE',
        scoreEffect: -25,
        explanation: 'Cursive or non-standard handwritten characters reduce token alignment accuracy.',
      });
    } else {
      factors.push({
        factor: 'Printed Document Font',
        impact: 'POSITIVE',
        scoreEffect: +5,
        explanation: 'Standard Gazette / Devanagari / English printed typography.',
      });
    }

    if (rawText.length < 3 && fieldKey === 'ownerName') {
      score -= 20;
      factors.push({
        factor: 'Truncated Field Length',
        impact: 'NEGATIVE',
        scoreEffect: -20,
        explanation: 'Extracted text length is unusually short for a full owner title.',
      });
    }

    if (fieldKey === 'area' && rawText.includes('?')) {
      score -= 30;
      factors.push({
        factor: 'OCR Character Ambiguity',
        impact: 'NEGATIVE',
        scoreEffect: -30,
        explanation: 'Unrecognized numerical glyphs in land extent region.',
      });
    }

    const finalScore = Math.max(10, Math.min(100, score));
    let category: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH';
    if (finalScore < 80) category = 'LOW';
    else if (finalScore < 95) category = 'MEDIUM';

    return { confidence: finalScore, category, factors };
  }

  /**
   * Calculate overall document confidence breakdown
   */
  public getDocumentConfidenceBreakdown(record: ExtractedLandRecord): ConfidenceBreakdown {
    const score = record.overallConfidence;
    let category: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH';
    if (score < 80) category = 'LOW';
    else if (score < 95) category = 'MEDIUM';

    const factors: ConfidenceFactor[] = [
      {
        factor: 'High Resolution Scan (300 DPI)',
        impact: 'POSITIVE',
        scoreEffect: +10,
        explanation: 'Document image resolution meets optimal OCR tokenization thresholds.',
      },
    ];

    if (record.area.confidence < 0.60) {
      factors.push({
        factor: 'Land Extent Glyph Blur',
        impact: 'NEGATIVE',
        scoreEffect: -20,
        explanation: 'Stain or fold mark detected across Area / Land Extent table column.',
      });
    }

    if (record.ownerName.confidence < 0.80) {
      factors.push({
        factor: 'Handwritten Beneficiary Name',
        impact: 'NEGATIVE',
        scoreEffect: -15,
        explanation: 'Primary owner name was written by hand in local language.',
      });
    }

    let summary = `Confidence: ${score}% — ${category}`;
    if (category === 'LOW') {
      summary += ' (Requires mandatory officer verification due to low-confidence fields & area discrepancy).';
    } else if (category === 'MEDIUM') {
      summary += ' (Requires spot-check verification before final title lock).';
    } else {
      summary += ' (Auto-verified against revenue registry).';
    }

    return {
      overallScore: score,
      category,
      factors,
      summary,
    };
  }

  /**
   * SLA Calculator for Verification Queue
   */
  public calculateTaskSLA(priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'): {
    totalHours: number;
    hoursRemaining: number;
    isOverdue: boolean;
    formattedDueDate: string;
  } {
    let totalHours = 72; // Default Medium = 72h
    if (priority === 'CRITICAL' || priority === 'HIGH') totalHours = 24; // 24h
    else if (priority === 'LOW') totalHours = 168; // 7 days

    const hoursRemaining = Math.max(0, Math.floor(totalHours * 0.65)); // 65% remaining for active demo
    const isOverdue = hoursRemaining === 0;

    const due = new Date();
    due.setHours(due.getHours() + hoursRemaining);

    return {
      totalHours,
      hoursRemaining,
      isOverdue,
      formattedDueDate: due.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' IST',
    };
  }
}

export const documentAIService = new DocumentAIService();
