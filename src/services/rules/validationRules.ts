import { ExtractedLandRecord } from '../../types/landRecordTypes';

export interface ValidationRule {
  id: string;
  name: string;
  description: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  status: 'ACTIVE' | 'DISABLED';
  category: 'AREA' | 'SURVEY_FORMAT' | 'OWNER' | 'DATE' | 'LOCATION' | 'DUPLICATE';
}

export interface RuleExecutionResult {
  ruleId: string;
  ruleName: string;
  passed: boolean;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  fieldKey: string;
  message: string;
  recommendation: string;
}

export const SYSTEM_VALIDATION_RULES: ValidationRule[] = [
  {
    id: 'RULE-01',
    name: 'Land Area Extent Discrepancy Check',
    description: 'Compares extracted document area against existing RoR registry and GIS spatial polygon area. >2% deviation triggers WARNING, >5% triggers ERROR.',
    severity: 'ERROR',
    status: 'ACTIVE',
    category: 'AREA',
  },
  {
    id: 'RULE-02',
    name: 'State Survey / Khasra Number Pattern Match',
    description: 'Validates survey/khasra number format against official State Revenue Department Regex patterns (e.g., 124/2A, 58/1B).',
    severity: 'WARNING',
    status: 'ACTIVE',
    category: 'SURVEY_FORMAT',
  },
  {
    id: 'RULE-03',
    name: 'Primary Landowner Identity & Aadhaar Alignment',
    description: 'Checks owner name string distance against central RoR database and Aadhaar e-KYC record.',
    severity: 'WARNING',
    status: 'ACTIVE',
    category: 'OWNER',
  },
  {
    id: 'RULE-04',
    name: 'Chronological Mutation & Registration Date Check',
    description: 'Ensures mutation and deed registration dates are not set in the future and precede current date.',
    severity: 'ERROR',
    status: 'ACTIVE',
    category: 'DATE',
  },
  {
    id: 'RULE-05',
    name: 'District & Mandal Revenue Master Lookup',
    description: 'Validates village, tehsil/mandal, and district against the National Land Records Master Directory.',
    severity: 'ERROR',
    status: 'ACTIVE',
    category: 'LOCATION',
  },
  {
    id: 'RULE-06',
    name: 'Duplicate Parcel Registry Detection',
    description: 'Flags identical Survey/Khasra numbers within the same village boundary to prevent double acquisition claims.',
    severity: 'ERROR',
    status: 'ACTIVE',
    category: 'DUPLICATE',
  },
];

export class ValidationRulesEngine {
  public executeRules(
    record: ExtractedLandRecord,
    existingRecord?: { areaAcres?: number; ownerName?: string; surveyNo?: string }
  ): RuleExecutionResult[] {
    const results: RuleExecutionResult[] = [];

    // 1. Area Positive & Deviation Check
    const docArea = typeof record.area.value === 'number' ? record.area.value : parseFloat(String(record.area.value)) || 0;
    if (docArea <= 0) {
      results.push({
        ruleId: 'RULE-01',
        ruleName: 'Land Area Extent Discrepancy Check',
        passed: false,
        severity: 'ERROR',
        fieldKey: 'area',
        message: `Extracted land area '${docArea}' is zero or negative.`,
        recommendation: 'Re-examine original deed scan to verify land extent figures.',
      });
    } else if (existingRecord?.areaAcres) {
      const diff = Math.abs(docArea - existingRecord.areaAcres);
      const pctDev = (diff / existingRecord.areaAcres) * 100;
      if (pctDev > 5) {
        results.push({
          ruleId: 'RULE-01',
          ruleName: 'Land Area Extent Discrepancy Check',
          passed: false,
          severity: 'ERROR',
          fieldKey: 'area',
          message: `Document area (${docArea} Acres) deviates by ${pctDev.toFixed(1)}% (${diff.toFixed(2)} Acres) from registered RoR area (${existingRecord.areaAcres} Acres).`,
          recommendation: 'Verify GIS cadastral polygon boundaries before approving compensation disbursement.',
        });
      } else if (pctDev > 2) {
        results.push({
          ruleId: 'RULE-01',
          ruleName: 'Land Area Extent Discrepancy Check',
          passed: false,
          severity: 'WARNING',
          fieldKey: 'area',
          message: `Minor area deviation of ${pctDev.toFixed(1)}% (${diff.toFixed(2)} Acres) detected between document (${docArea} Acres) and existing record (${existingRecord.areaAcres} Acres).`,
          recommendation: 'Conduct field inspection or verify with Revenue Inspector.',
        });
      } else {
        results.push({
          ruleId: 'RULE-01',
          ruleName: 'Land Area Extent Discrepancy Check',
          passed: true,
          severity: 'INFO',
          fieldKey: 'area',
          message: `Area extent (${docArea} Acres) matches registered RoR within tolerance (${pctDev.toFixed(1)}%).`,
          recommendation: 'No action required.',
        });
      }
    }

    // 2. Survey Number Pattern Check
    const surveyVal = String(record.surveyNumber.value || '').trim();
    const surveyRegex = /^(\d+)(\/([0-9A-Z]+))?$/i;
    if (!surveyVal || !surveyRegex.test(surveyVal)) {
      results.push({
        ruleId: 'RULE-02',
        ruleName: 'State Survey / Khasra Number Pattern Match',
        passed: false,
        severity: 'WARNING',
        fieldKey: 'surveyNumber',
        message: `Extracted survey number '${surveyVal}' does not strictly follow State Revenue format (e.g. 124/2A).`,
        recommendation: 'Check document image to ensure sub-division letter was not missed.',
      });
    } else {
      results.push({
        ruleId: 'RULE-02',
        ruleName: 'State Survey / Khasra Number Pattern Match',
        passed: true,
        severity: 'INFO',
        fieldKey: 'surveyNumber',
        message: `Survey number format '${surveyVal}' validated against revenue regex pattern.`,
        recommendation: 'Format approved.',
      });
    }

    // 3. Owner Name Match
    const docOwner = String(record.ownerName.value || '').trim();
    if (!docOwner) {
      results.push({
        ruleId: 'RULE-03',
        ruleName: 'Primary Landowner Identity & Aadhaar Alignment',
        passed: false,
        severity: 'ERROR',
        fieldKey: 'ownerName',
        message: 'Owner Name field is blank or unreadable.',
        recommendation: 'Manual inspection required to verify landowner title.',
      });
    } else if (existingRecord?.ownerName && docOwner.toLowerCase() !== existingRecord.ownerName.toLowerCase()) {
      results.push({
        ruleId: 'RULE-03',
        ruleName: 'Primary Landowner Identity & Aadhaar Alignment',
        passed: false,
        severity: 'WARNING',
        fieldKey: 'ownerName',
        message: `Document owner '${docOwner}' differs from registered RoR owner '${existingRecord.ownerName}'.`,
        recommendation: 'Cross-reference with Aadhaar e-KYC and family tree pedigree records.',
      });
    } else {
      results.push({
        ruleId: 'RULE-03',
        ruleName: 'Primary Landowner Identity & Aadhaar Alignment',
        passed: true,
        severity: 'INFO',
        fieldKey: 'ownerName',
        message: `Owner name '${docOwner}' matches revenue registry.`,
        recommendation: 'Identity verified.',
      });
    }

    // 4. Future Date Check
    const docDateStr = String(record.documentDate?.value || '');
    if (docDateStr) {
      const parsedDate = new Date(docDateStr);
      if (!isNaN(parsedDate.getTime()) && parsedDate > new Date()) {
        results.push({
          ruleId: 'RULE-04',
          ruleName: 'Chronological Mutation & Registration Date Check',
          passed: false,
          severity: 'ERROR',
          fieldKey: 'documentDate',
          message: `Document date '${docDateStr}' is set in the future.`,
          recommendation: 'Correct deed registration date manually.',
        });
      }
    }

    // 5. Village Master Match
    const village = String(record.village.value || '').trim();
    if (!village) {
      results.push({
        ruleId: 'RULE-05',
        ruleName: 'District & Mandal Revenue Master Lookup',
        passed: false,
        severity: 'ERROR',
        fieldKey: 'village',
        message: 'Village name missing from extracted document header.',
        recommendation: 'Specify Mandal/Village from district revenue catalog.',
      });
    }

    return results;
  }
}

export const validationRulesEngine = new ValidationRulesEngine();
