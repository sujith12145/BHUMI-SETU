import { ExtractedLandRecord, ConfidenceCategory } from '../types/landRecordTypes';

export interface FieldConfidenceInputs {
  ocrConfidence: number;         // 0.0 - 1.0
  patternConfidence: number;     // 0.0 - 1.0
  masterDataMatch: number;       // 0.0 - 1.0 (e.g. 1.0 = exact match in LGD / Meebhoomi)
  validationPassed: boolean;     // whether field validation rule passed
  fieldLabel?: string;
}

export interface FieldConfidenceResult {
  confidence: number;            // 0 - 100
  confidenceDecimal: number;     // 0.0 - 1.0
  category: ConfidenceCategory;  // HIGH | MEDIUM | LOW | VERY_LOW
  explanation: string;
}

export interface DocumentConfidenceResult {
  scorePct: number;
  category: ConfidenceCategory;
  explanation: string;
}

export class ConfidenceService {
  /**
   * Deterministic 4-tier confidence calculation per field
   * 90–100 = HIGH
   * 70–89 = MEDIUM
   * 40–69 = LOW
   * <40 = VERY_LOW
   */
  public calculateDeterministicFieldConfidence(inputs: FieldConfidenceInputs): FieldConfidenceResult {
    const ocrWeight = 0.35;
    const patternWeight = 0.35;
    const masterWeight = 0.30;

    const baseScore =
      inputs.ocrConfidence * ocrWeight +
      inputs.patternConfidence * patternWeight +
      inputs.masterDataMatch * masterWeight;

    // Validation penalty: -15% if validation failed
    const penalty = inputs.validationPassed ? 0 : 0.15;
    const rawScore = Math.max(0, Math.min(1.0, baseScore - penalty));
    const scorePct = Math.round(rawScore * 100);

    const category = this.getCategoryFromScore(scorePct);

    const ocrPct = Math.round(inputs.ocrConfidence * 100);
    const patternPct = Math.round(inputs.patternConfidence * 100);
    const masterPct = Math.round(inputs.masterDataMatch * 100);
    const valText = inputs.validationPassed ? 'validation passed' : 'validation failed';
    const label = inputs.fieldLabel || 'village';

    const explanation = `${scorePct}% because: OCR ${ocrPct}%, pattern match ${patternPct}%, ${label} master-data match ${masterPct}%, ${valText}`;

    return {
      confidence: scorePct,
      confidenceDecimal: rawScore,
      category,
      explanation,
    };
  }

  /**
   * Unified deterministic confidence calculator conforming to SIH Part 8
   */
  public calculateDeterministicConfidence(inputs: {
    ocrConfidence: number;
    patternMatchConfidence?: number;
    patternConfidence?: number;
    masterDataMatchConfidence?: number;
    masterDataMatch?: number;
    validationResultPassed?: boolean;
    validationPassed?: boolean;
    fieldLabel?: string;
  }): { score: number; confidence: number; category: ConfidenceCategory; explanation: string } {
    const res = this.calculateDeterministicFieldConfidence({
      ocrConfidence: inputs.ocrConfidence,
      patternConfidence: inputs.patternMatchConfidence ?? inputs.patternConfidence ?? 0.8,
      masterDataMatch: inputs.masterDataMatchConfidence ?? inputs.masterDataMatch ?? 1.0,
      validationPassed: inputs.validationResultPassed ?? inputs.validationPassed ?? true,
      fieldLabel: inputs.fieldLabel || 'village',
    });
    return {
      score: res.confidence,
      confidence: res.confidence,
      category: res.category,
      explanation: res.explanation,
    };
  }

  /**
   * Returns human-readable deterministic explanation string
   */
  public explainConfidence(result: { explanation: string } | FieldConfidenceResult): string {
    return result.explanation;
  }

  /**
   * Calculates overall document extraction confidence weighted by field importance
   */
  public calculateOverallConfidence(record: ExtractedLandRecord): DocumentConfidenceResult {
    const weights = [
      { field: record.surveyNumber, weight: 0.20, label: 'Survey' },
      { field: record.ownerName, weight: 0.20, label: 'Owner' },
      { field: record.area, weight: 0.20, label: 'Area' },
      { field: record.khataNumber, weight: 0.15, label: 'Khata' },
      { field: record.village, weight: 0.15, label: 'Village' },
      { field: record.documentDate, weight: 0.10, label: 'Date' },
    ];

    const weightedScore = weights.reduce((acc, w) => {
      const fieldConf = w.field?.confidence !== undefined ? w.field.confidence : 0.5;
      return acc + fieldConf * w.weight;
    }, 0);

    const scorePct = Math.min(100, Math.max(0, Math.round(weightedScore * 100)));
    const category = this.getCategoryFromScore(scorePct);

    const topWeighted = weights.slice(0, 3).map((w) => `${w.label} ${Math.round((w.field?.confidence || 0.5) * 100)}%`).join(', ');
    const explanation = `Document composite confidence ${scorePct}% (${category}) derived deterministically from key field tokens (${topWeighted}).`;

    return { scorePct, category, explanation };
  }

  /**
   * Evaluates category based on strict SIH Part 8 thresholds
   */
  public getCategoryFromScore(score: number): ConfidenceCategory {
    if (score >= 90) return 'HIGH';
    if (score >= 70) return 'MEDIUM';
    if (score >= 40) return 'LOW';
    return 'VERY_LOW';
  }
}

export const confidenceService = new ConfidenceService();
export default confidenceService;
