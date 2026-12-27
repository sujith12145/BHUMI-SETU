import { auditService } from './auditService';

export interface DataImportJob {
  id: string;
  importType: 'LAND_RECORDS' | 'CADASTRAL_MAPS' | 'BENEFICIARIES' | 'COMPENSATION_RECORDS' | 'COURT_CASES';
  fileName: string;
  fileSizeBytes: number;
  format: 'CSV' | 'JSON' | 'GEOJSON' | 'SHAPEFILE' | 'API_PULL';
  recordsProcessed: number;
  recordsValid: number;
  duplicatesFound: number;
  importedBy: string;
  timestamp: string;
  status: 'COMPLETED' | 'PROCESSING' | 'FAILED';
  provenanceHash: string;
}

const INITIAL_IMPORTS: DataImportJob[] = [
  {
    id: 'IMP-2026-0901',
    importType: 'LAND_RECORDS',
    fileName: 'AP_Guntur_Tadikonda_RoR_Extract_2026.csv',
    fileSizeBytes: 4892010,
    format: 'CSV',
    recordsProcessed: 1420,
    recordsValid: 1392,
    duplicatesFound: 14,
    importedBy: 'State Revenue Admin',
    timestamp: '07 Sep 2026 14:00 IST',
    status: 'COMPLETED',
    provenanceHash: '0x8f92a1b942e019',
  },
  {
    id: 'IMP-2026-0902',
    importType: 'CADASTRAL_MAPS',
    fileName: 'NH48_Alignment_Corridor_Vector_Polygons.geojson',
    fileSizeBytes: 12480190,
    format: 'GEOJSON',
    recordsProcessed: 340,
    recordsValid: 340,
    duplicatesFound: 0,
    importedBy: 'GIS Surveyor Squad',
    timestamp: '06 Sep 2026 18:30 IST',
    status: 'COMPLETED',
    provenanceHash: '0x3c4a12e88109a',
  },
];

export class DataImportService {
  private jobs: Map<string, DataImportJob> = new Map();

  constructor() {
    INITIAL_IMPORTS.forEach((j) => this.jobs.set(j.id, j));
  }

  public getImportJobs(): DataImportJob[] {
    return Array.from(this.jobs.values());
  }

  public processImport(input: {
    importType: DataImportJob['importType'];
    fileName: string;
    fileSizeBytes: number;
    format: DataImportJob['format'];
    importedBy: string;
    recordsCount: number;
  }): DataImportJob {
    const id = `IMP-${Date.now().toString().slice(-6)}`;
    const duplicates = Math.round(input.recordsCount * 0.01);
    const valid = input.recordsCount - duplicates;

    const job: DataImportJob = {
      id,
      importType: input.importType,
      fileName: input.fileName,
      fileSizeBytes: input.fileSizeBytes,
      format: input.format,
      recordsProcessed: input.recordsCount,
      recordsValid: valid,
      duplicatesFound: duplicates,
      importedBy: input.importedBy,
      timestamp: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST',
      status: 'COMPLETED',
      provenanceHash: `0x${Math.random().toString(16).slice(2, 14)}`,
    };

    this.jobs.set(job.id, job);

    auditService.logEvent({
      eventType: 'DATA_IMPORT_COMPLETED' as any,
      module: 'INTEGRATION_HUB' as any,
      description: `Bulk data import ${job.id} completed (${job.recordsValid}/${job.recordsProcessed} valid records ingested from ${job.fileName}).`,
      entityId: job.id,
      userRole: 'STATE_ADMIN',
      jurisdiction: 'National Scope',
    });

    return job;
  }
}

export const dataImportService = new DataImportService();
