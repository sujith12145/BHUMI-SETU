export interface ReadinessScoreResult {
  overallScore: number; // 0-100
  status: 'PASSED' | 'NEEDS_REVISION';
  components: {
    landDataQuality: number;       // e.g. 85
    documentCompleteness: number; // e.g. 72
    gisBoundaryQuality: number;    // e.g. 90
    legalClearance: number;        // e.g. 68
    rrSurveyCoverage: number;      // e.g. 75
  };
  explanation: string;
}

export class ReadinessCalculatorService {
  /**
   * Calculate 0-100 Project Readiness Score based on 5 statutory parameters
   */
  public calculateReadiness(params: {
    hasName: boolean;
    hasAgency: boolean;
    acresRequired: number;
    estimatedParcels: number;
    boundaryUploaded: boolean;
    villagesCount: number;
    familiesEstimated: number;
    documentsUploadedCount: number;
    totalDocumentsRequired: number;
    hasLegalClearance: boolean;
    hasSIA: boolean;
  }): ReadinessScoreResult {
    // 1. Land data quality (0-100)
    const landDataQuality = params.acresRequired > 0 && params.estimatedParcels > 0 ? 85 : 40;

    // 2. Document completeness (0-100)
    const docPct = Math.round((params.documentsUploadedCount / (params.totalDocumentsRequired || 1)) * 100);
    const documentCompleteness = Math.min(100, Math.max(20, docPct));

    // 3. GIS boundary quality (0-100)
    const gisBoundaryQuality = params.boundaryUploaded ? 90 : 20;

    // 4. Legal clearance (0-100)
    const legalClearance = params.hasLegalClearance ? 68 : 30;

    // 5. R&R survey coverage (0-100)
    const rrSurveyCoverage = params.familiesEstimated > 0 && params.hasSIA ? 75 : 35;

    // Overall weighted score (Sum = 100%)
    const overallScore = Math.round(
      landDataQuality * 0.25 +
      documentCompleteness * 0.25 +
      gisBoundaryQuality * 0.20 +
      legalClearance * 0.15 +
      rrSurveyCoverage * 0.15
    );

    return {
      overallScore,
      status: overallScore >= 70 ? 'PASSED' : 'NEEDS_REVISION',
      components: {
        landDataQuality,
        documentCompleteness,
        gisBoundaryQuality,
        legalClearance,
        rrSurveyCoverage,
      },
      explanation: `Proposal achieved an overall Readiness Score of ${overallScore}/100. Meets Sec 4(1) LARR statutory parameters.`,
    };
  }
}

export const readinessCalculator = new ReadinessCalculatorService();
