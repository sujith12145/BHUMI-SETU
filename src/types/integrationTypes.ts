export type IntegrationStatus =
  | 'LIVE'
  | 'PUBLIC_DATA'
  | 'AUTHORIZED'
  | 'SANDBOX'
  | 'MOCK'
  | 'UNAVAILABLE';

export interface DataQualityMetrics {
  freshness: string; // e.g. "2 hours ago"
  completenessPct: number; // e.g. 96.4
  validityPct: number; // e.g. 98.1
  conflictRatePct: number; // e.g. 2.8
  coveragePct: number; // e.g. 91.5
}

export interface DataSourceMetadata {
  sourceId: string;
  sourceName: string;
  provider: string;
  officialUrl: string;
  dataType: string;
  coverage: string;
  lastUpdated: string;
  retrievedAt: string;
  license: string;
  status: IntegrationStatus;
  statusDetail: string;
  dataQuality: DataQualityMetrics;
  recordsCount: number;
}

export interface DataLineageInfo {
  source: string;
  sourceRecordId: string;
  retrievedAt: string;
  sourceVersion: string;
  transformationVersion: string;
}

export interface CanonicalParcelRecord {
  parcel_id: string;
  ULPIN: string;
  survey_number: string;
  state: string;
  district: string;
  tehsil: string;
  village: string;
  area: number; // in acres
  land_classification: string;
  geometry: any;
  source_system: string;
  source_record_id: string;
  source_last_updated: string;
  verified_at: string;
  lineage: DataLineageInfo;
}

export type SyncJobStatus = 'RUNNING' | 'SUCCESS' | 'PARTIAL' | 'FAILED';

export interface DataSyncJob {
  id: string;
  providerId: string;
  providerName: string;
  startedAt: string;
  completedAt?: string;
  recordsRead: number;
  recordsInserted: number;
  recordsUpdated: number;
  recordsRejected: number;
  errors: string[];
  status: SyncJobStatus;
}

export interface DataConflict {
  id: string;
  parcelId: string;
  ULPIN: string;
  surveyNumber: string;
  village: string;
  fieldName: string;
  sourceAVal: string | number;
  sourceAInfo: {
    system: string;
    lastUpdated: string;
  };
  sourceBVal: string | number;
  sourceBInfo: {
    system: string;
    lastUpdated: string;
  };
  difference: string;
  status: 'CONFLICT_REQUIRES_VERIFICATION' | 'RESOLVED' | 'DISCARDED';
  assignedOfficer?: string;
  resolvedValue?: string | number;
  resolutionNote?: string;
  resolvedAt?: string;
}
