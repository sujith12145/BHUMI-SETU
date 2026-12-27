/**
 * BHUMI-SETU MULTI-JURISDICTION NORMALIZATION ENGINE
 * Standardizes non-uniform state revenue nomenclature, regional area units,
 * and land-owner identity strings into unified administrative canonical structures.
 */

export interface NormalizedSurveyResult {
  raw: string;
  canonical: string;
  stateJurisdiction: string;
  subdivisionCode?: string;
  confidence: number;
}

export interface NormalizedAreaResult {
  rawArea: number;
  rawUnit: string;
  canonicalAcres: number;
  canonicalHectares: number;
  canonicalSquareMeters: number;
  conversionFactorApplied: number;
  isStandardized: boolean;
}

export interface NormalizedNameResult {
  raw: string;
  canonical: string;
  primaryName: string;
  guardianName?: string;
  relationType?: 'SON_OF' | 'WIFE_OF' | 'DAUGHTER_OF' | 'CARE_OF' | 'UNKNOWN';
  coOwners: string[];
}

export class NormalizationEngine {
  /**
   * Normalizes survey numbers across various Indian revenue administration conventions
   */
  public normalizeSurveyNumber(rawInput: string, stateJurisdiction = 'ANDHRA_PRADESH'): NormalizedSurveyResult {
    if (!rawInput || typeof rawInput !== 'string') {
      return { raw: '', canonical: 'N/A', stateJurisdiction, confidence: 0 };
    }

    let cleaned = rawInput.trim();

    // Strip common prefix indicators
    cleaned = cleaned
      .replace(/^(survey\s*no\.?|sy\.?\s*no\.?|survey\s*number|khasra\s*no\.?|gat\s*no\.?|plot\s*no\.?)\s*/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    const state = (stateJurisdiction || 'ANDHRA_PRADESH').toUpperCase();

    if (state.includes('ANDHRA') || state.includes('TELANGANA') || state.includes('AP') || state.includes('TS')) {
      // AP / TS format: e.g. "124/2-A", "124 - 2 A", "124/2A" -> canonical "124/2A"
      cleaned = cleaned
        .replace(/[\s-]+/g, '/')
        .replace(/\/+/g, '/')
        .replace(/\/([a-zA-Z])$/i, '$1') // e.g. "124/2/A" -> "124/2A"
        .toUpperCase();
      
      // Match pattern like 124/2A or 124/2
      const match = cleaned.match(/^(\d+)(?:\/(\d+))?([a-zA-Z]+)?$/);
      if (match) {
        const main = match[1];
        const sub = match[2] ? `/${match[2]}` : '';
        const subSub = match[3] ? match[3].toUpperCase() : '';
        return {
          raw: rawInput,
          canonical: `${main}${sub}${subSub}`,
          stateJurisdiction: 'ANDHRA_PRADESH',
          subdivisionCode: subSub || undefined,
          confidence: 0.98,
        };
      }
    } else if (state.includes('KARNATAKA') || state.includes('KA')) {
      // Karnataka Bhoomi format: "45/1*B", "45-1-B" -> "45/1B"
      cleaned = cleaned.replace(/[*#]/g, '').replace(/[\s-]+/g, '/').toUpperCase();
      return {
        raw: rawInput,
        canonical: cleaned,
        stateJurisdiction: 'KARNATAKA',
        confidence: 0.95,
      };
    } else if (state.includes('MAHARASHTRA') || state.includes('MH')) {
      // Maharashtra Mahabhulekh Gat format: "Gat 102/3" -> "GAT-102/3"
      cleaned = cleaned.replace(/^(gat|g\.?no\.?)\s*/i, '').replace(/[\s-]+/g, '/').trim();
      return {
        raw: rawInput,
        canonical: `GAT-${cleaned}`,
        stateJurisdiction: 'MAHARASHTRA',
        confidence: 0.95,
      };
    } else if (state.includes('UTTAR') || state.includes('UP') || state.includes('MADHYA') || state.includes('MP')) {
      // UP / MP Bhulekh Khasra format: "Khasra 512/1 ka" -> "KH-512/1-KA"
      cleaned = cleaned
        .replace(/^(kh\.?|khasra)\s*/i, '')
        .replace(/क/g, 'KA')
        .replace(/ख/g, 'KHA')
        .replace(/ग/g, 'GA')
        .replace(/घ/g, 'GHA')
        .replace(/[\s-]+/g, '-')
        .toUpperCase();
      return {
        raw: rawInput,
        canonical: `KH-${cleaned}`,
        stateJurisdiction: 'UTTAR_PRADESH',
        confidence: 0.94,
      };
    }

    // Standard fallback: keep uppercase, remove irregular characters
    const canonical = cleaned.replace(/[^\w\d\/-]/g, '').toUpperCase();
    return {
      raw: rawInput,
      canonical,
      stateJurisdiction,
      confidence: 0.90,
    };
  }

  /**
   * Converts varied regional land measurement units into standard canonical Acres.
   */
  public normalizeAreaToAcres(
    rawArea: number | string,
    rawUnit: string,
    stateJurisdiction = 'ANDHRA_PRADESH'
  ): NormalizedAreaResult {
    const areaNum = typeof rawArea === 'number' ? rawArea : parseFloat(String(rawArea)) || 0;
    const unitUpper = (rawUnit || 'ACRE').trim().toUpperCase();

    let conversionFactor = 1.0; // multiplier to reach Acres

    if (unitUpper.includes('ACRE')) {
      conversionFactor = 1.0;
    } else if (unitUpper.includes('GUNTHA') || unitUpper.includes('GUNTA') || unitUpper.includes('GUNTE')) {
      // 40 Gunthas = 1 Acre
      conversionFactor = 1 / 40;
    } else if (unitUpper.includes('CENT')) {
      // 100 Cents = 1 Acre (AP, Telangana, Tamil Nadu standard)
      conversionFactor = 1 / 100;
    } else if (unitUpper.includes('HECTARE') || unitUpper.includes('HA')) {
      // 1 Hectare = 2.4710538 Acres
      conversionFactor = 2.4710538;
    } else if (unitUpper.includes('BIGHA')) {
      const state = (stateJurisdiction || '').toUpperCase();
      if (state.includes('UTTAR') || state.includes('UP') || state.includes('MP')) {
        // Pucca Bigha ~ 0.625 Acres (2529.3 sqm)
        conversionFactor = 0.625;
      } else if (state.includes('BENGAL') || state.includes('ASSAM')) {
        // Bengal / Assam Bigha ~ 0.3306 Acres
        conversionFactor = 0.3306;
      } else {
        // Standard regional approximation
        conversionFactor = 0.40;
      }
    } else if (unitUpper.includes('SQ_METER') || unitUpper.includes('SQM') || unitUpper.includes('SQUARE METER')) {
      // 1 Acre = 4046.85642 Sqm
      conversionFactor = 1 / 4046.85642;
    } else if (unitUpper.includes('SQ_YARD') || unitUpper.includes('SQYD') || unitUpper.includes('GAJ')) {
      // 1 Acre = 4840 Sq Yards
      conversionFactor = 1 / 4840;
    }

    const canonicalAcres = parseFloat((areaNum * conversionFactor).toFixed(4));
    const canonicalHectares = parseFloat((canonicalAcres / 2.4710538).toFixed(4));
    const canonicalSquareMeters = parseFloat((canonicalAcres * 4046.85642).toFixed(2));

    return {
      rawArea: areaNum,
      rawUnit,
      canonicalAcres,
      canonicalHectares,
      canonicalSquareMeters,
      conversionFactorApplied: conversionFactor,
      isStandardized: true,
    };
  }

  /**
   * Normalizes landowner names, strips bureaucratic honorifics, and resolves legal lineage
   */
  public normalizeOwnerName(rawName: string): NormalizedNameResult {
    if (!rawName || typeof rawName !== 'string') {
      return { raw: '', canonical: 'N/A', primaryName: 'N/A', coOwners: [] };
    }

    let cleaned = rawName.trim();

    // Strip honorifics
    cleaned = cleaned.replace(/\b(Sri|Smt|Shri|Mr|Mrs|Ms|Dr|Late|Kumari|Thiru|Srimati)\.?\s+/gi, '');

    // Parse relation
    let relationType: NormalizedNameResult['relationType'] = 'UNKNOWN';
    let guardianName: string | undefined = undefined;
    let primary = cleaned;

    const relationRegex = /\b(s\/o|w\/o|d\/o|c\/o|son\s+of|wife\s+of|daughter\s+of|care\s+of)\b\s*(.*)$/i;
    const relMatch = cleaned.match(relationRegex);

    if (relMatch) {
      const relToken = relMatch[1].toLowerCase();
      if (relToken.startsWith('s')) relationType = 'SON_OF';
      else if (relToken.startsWith('w')) relationType = 'WIFE_OF';
      else if (relToken.startsWith('d')) relationType = 'DAUGHTER_OF';
      else if (relToken.startsWith('c')) relationType = 'CARE_OF';

      guardianName = relMatch[2]?.trim().replace(/\b(Sri|Smt|Shri|Mr|Mrs|Dr|Late)\.?\s+/gi, '');
      primary = cleaned.substring(0, relMatch.index).trim();
    }

    // Co-owners split if present (e.g. "Ramesh Kumar and Suresh Kumar")
    const coOwners: string[] = [];
    if (primary.includes('&') || primary.toLowerCase().includes(' and ')) {
      const parts = primary.split(/&|\band\b/i).map((p) => p.trim()).filter(Boolean);
      if (parts.length > 1) {
        primary = parts[0];
        coOwners.push(...parts.slice(1));
      }
    }

    const canonicalRelation =
      relationType === 'SON_OF'
        ? `S/o ${guardianName}`
        : relationType === 'WIFE_OF'
        ? `W/o ${guardianName}`
        : relationType === 'DAUGHTER_OF'
        ? `D/o ${guardianName}`
        : relationType === 'CARE_OF'
        ? `C/o ${guardianName}`
        : '';

    const canonical = guardianName ? `${primary} ${canonicalRelation}`.trim() : primary;

    return {
      raw: rawName,
      canonical,
      primaryName: primary,
      guardianName,
      relationType,
      coOwners,
    };
  }

  /**
   * Evaluates text similarity (Token Set / Levenshtein hybrid) for Indian name spelling variations
   */
  public calculateNameSimilarity(nameA: string, nameB: string): number {
    const normA = this.normalizeOwnerName(nameA).primaryName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normB = this.normalizeOwnerName(nameB).primaryName.toLowerCase().replace(/[^a-z0-9]/g, '');

    if (normA === normB) return 1.0;
    if (!normA || !normB) return 0;

    // Token set overlap
    const tokensA = new Set(normA.split(''));
    const tokensB = new Set(normB.split(''));
    let intersection = 0;
    tokensA.forEach((char) => {
      if (tokensB.has(char)) intersection++;
    });

    const union = new Set([...tokensA, ...tokensB]).size;
    const jaccard = union > 0 ? intersection / union : 0;

    // Levenshtein distance
    const matrix: number[][] = [];
    for (let i = 0; i <= normB.length; i++) matrix[i] = [i];
    for (let j = 0; j <= normA.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= normB.length; i++) {
      for (let j = 1; j <= normA.length; j++) {
        if (normB.charAt(i - 1) === normA.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
          );
        }
      }
    }

    const levDistance = matrix[normB.length][normA.length];
    const maxLen = Math.max(normA.length, normB.length);
    const levSimilarity = maxLen > 0 ? (maxLen - levDistance) / maxLen : 1;

    return parseFloat(((levSimilarity * 0.7) + (jaccard * 0.3)).toFixed(2));
  }
}

export const normalizationEngine = new NormalizationEngine();
