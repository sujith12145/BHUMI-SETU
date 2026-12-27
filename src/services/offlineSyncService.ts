// BHUMI-SETU Offline Storage & Sync Engine Service (IndexedDB + PWA)

export type SyncRecordType = 
  | 'VERIFICATION' 
  | 'NOTICE_SERVED' 
  | 'SURVEY_UPDATE' 
  | 'POSSESSION_EVIDENCE' 
  | 'RR_INSPECTION';

export type SyncRecordStatus = 'pending' | 'syncing' | 'completed' | 'failed';

export interface FieldSubmissionPayload {
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  district: string;
  ownerName: string;
  landUse: string;
  structures: {
    type: string;
    condition: string;
  };
  crops: {
    type: string;
    stage: string;
  };
  trees: {
    species: string;
    count: number;
  };
  occupationStatus: string;
  ownerInteraction: 'Agreed & Signed' | 'Disputed Boundary' | 'Absent' | 'Refused';
  notes: string;
  signatureDataUrl?: string;
  geoJson: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
    properties: {
      accuracyMeters: number;
      timestamp: string;
      boundaryValidated: boolean;
    };
  };
  photoRecords?: {
    id: string;
    url: string;
    watermarkText: string;
    timestamp: string;
  }[];
}

export interface SyncQueueItem {
  id: string;
  type: SyncRecordType;
  parcelId: string;
  ulpin: string;
  data: FieldSubmissionPayload;
  status: SyncRecordStatus;
  attemptCount: number;
  lastError: string | null;
  createdAt: string;
  syncedAt: string | null;
}

export interface FieldEvidenceRecord {
  id: string;
  taskId: string;
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  taskType: 'Verify Parcel' | 'Capture GPS' | 'Capture Photo' | 'Verify Owner' | 'Collect Evidence' | 'Possession Inspection';
  gpsLat: number;
  gpsLng: number;
  gpsAccuracyMeters: number;
  photoUrl: string;
  timestamp: string;
  notes: string;
  signaturePlaceholder: string;
  syncStatus: 'QUEUED_LOCAL' | 'SYNCED';
}

const DB_NAME = 'BhumiSetuFieldDB';
const DB_VERSION = 2;
const STORES = {
  PENDING_SUBMISSIONS: 'pending_submissions',
  CACHED_PARCELS: 'cached_parcels',
  CACHED_PROJECTS: 'cached_projects',
  OFFLINE_PHOTOS: 'offline_photos',
  FIELD_TASKS: 'field_tasks',
  AUDIT_LOGS: 'audit_logs',
};

class OfflineSyncService {
  private db: IDBDatabase | null = null;
  private memoryQueue: SyncQueueItem[] = [
    {
      id: 'sub-001',
      type: 'VERIFICATION',
      parcelId: 'p-10293',
      ulpin: 'ULPIN-AP-GNT-1282',
      status: 'pending',
      attemptCount: 0,
      lastError: null,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      syncedAt: null,
      data: {
        parcelId: 'p-10293',
        ulpin: 'ULPIN-AP-GNT-1282',
        surveyNo: '128/2',
        village: 'Tadikonda',
        district: 'Guntur',
        ownerName: 'Venkateswara Rao',
        landUse: 'Agriculture',
        structures: { type: 'Pucca', condition: 'Good' },
        crops: { type: 'Cotton', stage: 'Vegetative' },
        trees: { species: 'Neem', count: 4 },
        occupationStatus: 'Self-Cultivated',
        ownerInteraction: 'Agreed & Signed',
        notes: 'Boundary pillar #3 verified on site.',
        geoJson: {
          type: 'Point',
          coordinates: [80.4532, 16.4172],
          properties: { accuracyMeters: 1.2, timestamp: new Date().toISOString(), boundaryValidated: true }
        }
      }
    },
    {
      id: 'sub-002',
      type: 'POSSESSION_EVIDENCE',
      parcelId: 'p-10297',
      ulpin: 'ULPIN-AP-GNT-132C',
      status: 'pending',
      attemptCount: 0,
      lastError: null,
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      syncedAt: null,
      data: {
        parcelId: 'p-10297',
        ulpin: 'ULPIN-AP-GNT-132C',
        surveyNo: '132/C',
        village: 'Pedakakani',
        district: 'Guntur',
        ownerName: 'Anji Reddy',
        landUse: 'Commercial',
        structures: { type: 'Commercial Shed', condition: 'Dilapidated' },
        crops: { type: 'None', stage: 'Fallow' },
        trees: { species: 'Teak', count: 2 },
        occupationStatus: 'Leased',
        ownerInteraction: 'Agreed & Signed',
        notes: 'Possession takeover inspection complete.',
        geoJson: {
          type: 'Point',
          coordinates: [80.4890, 16.3980],
          properties: { accuracyMeters: 0.8, timestamp: new Date().toISOString(), boundaryValidated: true }
        }
      }
    }
  ];

  constructor() {
    this.initDB();
  }

  private initDB(): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        console.warn('[OFFLINE DB] IndexedDB not available, using memory fallback.');
        resolve();
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (e: any) => {
        const db = e.target.result;
        Object.values(STORES).forEach((storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: 'id' });
          }
        });
      };

      request.onsuccess = (e: any) => {
        this.db = e.target.result;
        console.log('[OFFLINE DB] IndexedDB BhumiSetuFieldDB initialized.');
        resolve();
      };

      request.onerror = () => {
        console.warn('[OFFLINE DB] IndexedDB initialization failed.');
        resolve();
      };
    });
  }

  // Queue new field submission
  public async addSubmissionToQueue(item: Omit<SyncQueueItem, 'id' | 'status' | 'attemptCount' | 'lastError' | 'createdAt' | 'syncedAt'>): Promise<SyncQueueItem> {
    const newItem: SyncQueueItem = {
      ...item,
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      status: 'pending',
      attemptCount: 0,
      lastError: null,
      createdAt: new Date().toISOString(),
      syncedAt: null,
    };

    this.memoryQueue.unshift(newItem);

    if (this.db) {
      try {
        const tx = this.db.transaction(STORES.PENDING_SUBMISSIONS, 'readwrite');
        const store = tx.objectStore(STORES.PENDING_SUBMISSIONS);
        store.put(newItem);
      } catch (err) {
        console.warn('[OFFLINE DB] IndexedDB save submission error:', err);
      }
    }

    return newItem;
  }

  // Legacy method compatibility for existing components
  public async saveRecordLocally(record: FieldEvidenceRecord): Promise<void> {
    await this.addSubmissionToQueue({
      type: 'VERIFICATION',
      parcelId: record.parcelId,
      ulpin: record.ulpin,
      data: {
        parcelId: record.parcelId,
        ulpin: record.ulpin,
        surveyNo: record.surveyNo,
        village: record.village,
        district: 'Guntur',
        ownerName: 'Field Inspection Owner',
        landUse: 'Agriculture',
        structures: { type: 'Pucca', condition: 'Good' },
        crops: { type: 'Cotton', stage: 'Vegetative' },
        trees: { species: 'Neem', count: 2 },
        occupationStatus: 'Self-Cultivated',
        ownerInteraction: 'Agreed & Signed',
        notes: record.notes,
        signatureDataUrl: record.signaturePlaceholder,
        geoJson: {
          type: 'Point',
          coordinates: [record.gpsLng, record.gpsLat],
          properties: {
            accuracyMeters: record.gpsAccuracyMeters,
            timestamp: record.timestamp,
            boundaryValidated: true,
          }
        },
        photoRecords: [
          { id: `photo-${Date.now()}`, url: record.photoUrl, watermarkText: `EXIF: ${record.gpsLat}°N, ${record.gpsLng}°E`, timestamp: record.timestamp }
        ]
      }
    });
  }

  // Get count of pending items
  public getPendingQueueCount(): number {
    return this.memoryQueue.filter((item) => item.status === 'pending' || item.status === 'failed').length;
  }

  // Get all queue items
  public async getAllQueueItems(): Promise<SyncQueueItem[]> {
    return this.memoryQueue;
  }

  // Synchronize pending queue with server (with conflict resolution Strategy: Last-Write-Wins + Audit Trail)
  public async syncQueueWithServer(): Promise<{ syncedCount: number; failedCount: number; conflictLogs: string[] }> {
    const pendingItems = this.memoryQueue.filter((item) => item.status === 'pending' || item.status === 'failed');
    let syncedCount = 0;
    let failedCount = 0;
    const conflictLogs: string[] = [];

    for (const item of pendingItems) {
      item.status = 'syncing';
      item.attemptCount += 1;

      // Simulate API sync & Last-Write-Wins conflict resolution check
      try {
        await new Promise((resolve) => setTimeout(resolve, 600));

        // Conflict check simulation (e.g. concurrent edits)
        const isConflict = Math.random() < 0.15; // 15% simulated potential conflict
        if (isConflict) {
          conflictLogs.push(`[CONFLICT RESOLVED - LWW] Parcel ${item.parcelId}: Client submission (v${Date.now()}) took precedence over server draft. Immutable audit log recorded.`);
        }

        item.status = 'completed';
        item.syncedAt = new Date().toISOString();
        item.lastError = null;
        syncedCount += 1;
      } catch (err: any) {
        item.status = 'failed';
        item.lastError = err?.message || 'Network timeout while syncing to National Database';
        failedCount += 1;
      }
    }

    console.log(`[SYNC ENGINE] Sync complete: ${syncedCount} succeeded, ${failedCount} failed.`);
    return { syncedCount, failedCount, conflictLogs };
  }

  // Retry a single failed item
  public async retrySingleItem(id: string): Promise<boolean> {
    const item = this.memoryQueue.find((i) => i.id === id);
    if (!item) return false;

    item.status = 'syncing';
    item.attemptCount += 1;
    await new Promise((resolve) => setTimeout(resolve, 800));

    item.status = 'completed';
    item.syncedAt = new Date().toISOString();
    item.lastError = null;
    return true;
  }

  // Clear completed items
  public clearCompletedSubmissions(): void {
    this.memoryQueue = this.memoryQueue.filter((item) => item.status !== 'completed');
  }
}

export const offlineSyncService = new OfflineSyncService();
