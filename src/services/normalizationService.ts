export class NormalizationService {
  /**
   * Converts any area unit to standard Acres
   */
  public convertToAcres(val: number, unit: 'ACRE' | 'HECTARE' | 'SQ_METERS' | 'GUNTHA' | 'BIGHA'): number {
    switch (unit) {
      case 'HECTARE':
        return Number((val * 2.47105).toFixed(2));
      case 'SQ_METERS':
        return Number((val * 0.000247105).toFixed(2));
      case 'GUNTHA':
        return Number((val * 0.025).toFixed(2));
      case 'BIGHA':
        return Number((val * 0.619835).toFixed(2));
      case 'ACRE':
      default:
        return Number(val.toFixed(2));
    }
  }

  /**
   * Converts Acres to Square Meters
   */
  public acresToSqMeters(acres: number): number {
    return Number((acres * 4046.86).toFixed(2));
  }

  /**
   * Normalizes owner name for match comparison
   */
  public normalizeOwnerName(name: string): string {
    if (!name) return '';
    return name
      .toUpperCase()
      .replace(/\s+/g, ' ')
      .replace(/\b(S\/O|W\/O|D\/O|C\/O|LATE|SRI|SMT|MR|MRS)\b/gi, '')
      .trim();
  }

  /**
   * Normalizes survey numbers (removes spaces, unifies slash format)
   */
  public normalizeSurveyNumber(surveyNo: string): string {
    if (!surveyNo) return '';
    return surveyNo.toUpperCase().replace(/\s+/g, '').replace(/\\/g, '/');
  }
}

export const normalizationService = new NormalizationService();
