// BHUMI-SETU Feature Store Service (IndexedDB / Memory Persistence)

export type EntityType = 'project' | 'parcel' | 'district';

export interface FeatureRecord {
  id: string;
  feature_name: string;
  feature_value: number | string | boolean;
  entity_type: EntityType;
  entity_id: string;
  calculated_at: string;
  version: string; // e.g. 'v2.0-SIH'
}

const DB_NAME = 'BhumiSetuFeatureStoreDB';
const DB_VERSION = 1;
const STORE_NAME = 'features';

class FeatureStoreService {
  private db: IDBDatabase | null = null;
  private memoryStore: FeatureRecord[] = [];

  constructor() {
    this.initDB();
    this.seedDefaultFeatures();
  }

  private initDB(): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        console.warn('[FEATURE STORE] IndexedDB not available, using in-memory store.');
        resolve();
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (e: any) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('entity_id', 'entity_id', { unique: false });
          store.createIndex('entity_type', 'entity_type', { unique: false });
        }
      };

      request.onsuccess = (e: any) => {
        this.db = e.target.result;
        console.log('[FEATURE STORE] IndexedDB initialized.');
        resolve();
      };

      request.onerror = () => {
        console.warn('[FEATURE STORE] IndexedDB open failed.');
        resolve();
      };
    });
  }

  private seedDefaultFeatures(): void {
    const timestamp = new Date().toISOString();
    const seeded: FeatureRecord[] = [
      // Project NH-48 Features
      { id: 'f-p-01', feature_name: 'project_type', feature_value: 'Highway', entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-p-02', feature_name: 'total_area_acres', feature_value: 1248, entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-p-03', feature_name: 'objection_count', feature_value: 18, entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-p-04', feature_name: 'active_litigation_count', feature_value: 6, entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-p-05', feature_name: 'compensation_pending_pct', feature_value: 72, entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-p-06', feature_name: 'rr_completion_pct', feature_value: 62, entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-p-07', feature_name: 'document_gaps_count', feature_value: 14, entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-p-08', feature_name: 'sla_breaches_count', feature_value: 8, entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-p-09', feature_name: 'unverified_parcels_pct', feature_value: 38, entity_type: 'project', entity_id: 'proj-nh48', calculated_at: timestamp, version: 'v2.0' },

      // Parcel p-10293 Features
      { id: 'f-pcl-01', feature_name: 'ownership_clarity_score', feature_value: 45, entity_type: 'parcel', entity_id: 'p-10293', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-pcl-02', feature_name: 'boundary_confidence_pct', feature_value: 60, entity_type: 'parcel', entity_id: 'p-10293', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-pcl-03', feature_name: 'litigation_status', feature_value: 'STAY_ORDER', entity_type: 'parcel', entity_id: 'p-10293', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-pcl-04', feature_name: 'encumbrance_count', feature_value: 2, entity_type: 'parcel', entity_id: 'p-10293', calculated_at: timestamp, version: 'v2.0' },

      // District Guntur Features
      { id: 'f-dst-01', feature_name: 'avg_processing_time_days', feature_value: 48.5, entity_type: 'district', entity_id: 'guntur', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-dst-02', feature_name: 'compensation_disbursement_rate_pct', feature_value: 64.2, entity_type: 'district', entity_id: 'guntur', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-dst-03', feature_name: 'rr_completion_rate_pct', feature_value: 58.0, entity_type: 'district', entity_id: 'guntur', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-dst-04', feature_name: 'grievance_resolution_rate_pct', feature_value: 61.5, entity_type: 'district', entity_id: 'guntur', calculated_at: timestamp, version: 'v2.0' },
      { id: 'f-dst-05', feature_name: 'sla_compliance_rate_pct', feature_value: 68.4, entity_type: 'district', entity_id: 'guntur', calculated_at: timestamp, version: 'v2.0' },
    ];

    this.memoryStore = seeded;
  }

  public async saveFeature(record: Omit<FeatureRecord, 'id' | 'calculated_at'>): Promise<FeatureRecord> {
    const fullRecord: FeatureRecord = {
      ...record,
      id: `f-rec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      calculated_at: new Date().toISOString(),
    };

    this.memoryStore.unshift(fullRecord);

    if (this.db) {
      try {
        const tx = this.db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(fullRecord);
      } catch (err) {
        console.warn('[FEATURE STORE] IndexedDB save feature error:', err);
      }
    }

    return fullRecord;
  }

  public getFeaturesForEntity(entityType: EntityType, entityId: string): FeatureRecord[] {
    return this.memoryStore.filter(
      (r) => r.entity_type === entityType && (r.entity_id.toLowerCase() === entityId.toLowerCase() || entityId === 'ALL')
    );
  }

  public getAllFeatures(): FeatureRecord[] {
    return this.memoryStore;
  }
}

export const featureStoreService = new FeatureStoreService();
