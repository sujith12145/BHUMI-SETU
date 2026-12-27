// ============================================================================
// SYNTHETIC ML TRAINING DATASET GENERATOR (SECTION 8 & 7 SPECIFICATION)
// Generates 500 historical land acquisition project records for ML model training.
// Features: project_type, area_hectares, num_parcels, compensation_pct, rr_pct,
//           legal_disputes, missing_docs, delayed, delay_days
// ============================================================================

export interface HistoricalMlProjectRecord {
  project_id: string;
  project_name: string;
  project_type: 'highway' | 'railway' | 'irrigation' | 'solar' | 'industrial' | 'aviation';
  state: string;
  area_hectares: number;
  num_parcels: number;
  compensation_pct: number;
  rr_pct: number;
  legal_disputes: number;
  missing_docs: number;
  delayed: number; // 0 or 1
  delay_days: number;
  data_source_provenance: string;
}

const STATES = ['Andhra Pradesh', 'Maharashtra', 'Karnataka', 'Uttar Pradesh', 'Gujarat', 'Tamil Nadu', 'Rajasthan', 'West Bengal', 'Telangana', 'Odisha'];
const PROJECT_TYPES: Array<'highway' | 'railway' | 'irrigation' | 'solar' | 'industrial' | 'aviation'> = ['highway', 'railway', 'irrigation', 'solar', 'industrial', 'aviation'];

// Seeded pseudorandom number generator for 100% reproducible dataset generation
function pseudoRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export function generateHistoricalMlDataset(count: number = 500): HistoricalMlProjectRecord[] {
  const records: HistoricalMlProjectRecord[] = [];

  for (let i = 1; i <= count; i++) {
    const seed = i * 1337;
    const typeIdx = Math.floor(pseudoRandom(seed + 1) * PROJECT_TYPES.length);
    const stateIdx = Math.floor(pseudoRandom(seed + 2) * STATES.length);
    
    const type = PROJECT_TYPES[typeIdx];
    const state = STATES[stateIdx];

    const areaHectares = Math.round(15 + pseudoRandom(seed + 3) * 485); // 15 to 500 ha
    const numParcels = Math.round(areaHectares * (1.8 + pseudoRandom(seed + 4) * 2.5)); // ~30 to 2000 parcels
    
    const compensationPct = Math.round(40 + pseudoRandom(seed + 5) * 58); // 40% to 98%
    const rrPct = Math.round(30 + pseudoRandom(seed + 6) * 65); // 30% to 95%
    const legalDisputes = Math.floor(pseudoRandom(seed + 7) * 12); // 0 to 11 cases
    const missingDocs = Math.floor(pseudoRandom(seed + 8) * 18); // 0 to 17 mismatches

    // Deterministic delay calculation formula
    const riskFactorScore = (100 - compensationPct) * 0.3 + (100 - rrPct) * 0.25 + legalDisputes * 4.5 + missingDocs * 2.8;
    const isDelayed = riskFactorScore > 35 ? 1 : 0;
    const delayDays = isDelayed ? Math.round(20 + riskFactorScore * 2.4 + pseudoRandom(seed + 9) * 40) : 0;

    records.push({
      project_id: `HIST-${String(i).padStart(4, '0')}`,
      project_name: `${state} ${type.charAt(0).toUpperCase() + type.slice(1)} Phase ${Math.floor(i / 50) + 1}`,
      project_type: type,
      state,
      area_hectares: areaHectares,
      num_parcels: numParcels,
      compensation_pct: compensationPct,
      rr_pct: rrPct,
      legal_disputes: legalDisputes,
      missing_docs: missingDocs,
      delayed: isDelayed,
      delay_days: delayDays,
      data_source_provenance: 'DoLR-National-Historical-Repository-Synthesized',
    });
  }

  return records;
}

export const HISTORICAL_ML_PROJECTS_500: HistoricalMlProjectRecord[] = generateHistoricalMlDataset(500);

export function exportMlDatasetToCsv(dataset: HistoricalMlProjectRecord[] = HISTORICAL_ML_PROJECTS_500): void {
  const headers = ['project_id', 'project_name', 'project_type', 'state', 'area_hectares', 'num_parcels', 'compensation_pct', 'rr_pct', 'legal_disputes', 'missing_docs', 'delayed', 'delay_days', 'data_source_provenance'];
  
  const csvRows = [
    headers.join(','),
    ...dataset.map(r => [
      r.project_id,
      `"${r.project_name}"`,
      r.project_type,
      `"${r.state}"`,
      r.area_hectares,
      r.num_parcels,
      r.compensation_pct,
      r.rr_pct,
      r.legal_disputes,
      r.missing_docs,
      r.delayed,
      r.delay_days,
      `"${r.data_source_provenance}"`,
    ].join(',')),
  ].join('\n');

  const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `bhumi-setu-ml-training-dataset-500-projects.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
