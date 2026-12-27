/**
 * BHUMI-SETU — PWA IndexedDB Offline Store Service
 * Stores pending submissions, cached parcels, cached projects, photo blobs, and form drafts.
 */

export interface CachedParcel {
  id: string;
  surveyNo: string;
  ulpin: string;
  village: string;
  district: string;
  ownerName: string;
  extentAcres: number;
  landCategory: string;
  geometryGeoJson: any;
  cachedAt: string;
}

export interface CachedProject {
  id: string;
  name: string;
  state: string;
  district: string;
  totalParcels: number;
  stage: string;
  cachedAt: string;
}

export interface OfflinePhotoRecord {
  id: string;
  parcelId: string;
  blobDataUrl: string;
  gpsLat: number;
  gpsLng: number;
  timestamp: string;
  watermarkText: string;
}

const DB_NAME = 'BhumiSetuFieldDB';
const DB_VERSION = 2;

class PwaOfflineStore {
  private dbPromise: Promise<IDBDatabase | null>;

  constructor() {
    this.dbPromise = this.initDB();
  }

  private initDB(): Promise<IDBDatabase | null> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        console.warn('[PWA STORE] IndexedDB not available in this environment.');
        resolve(null);
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (e: any) => {
        const db = e.target.result;
        const stores = [
          'pending_submissions',
          'cached_parcels',
          'cached_projects',
          'offline_photos',
          'form_drafts',
        ];
        stores.forEach((s) => {
          if (!db.objectStoreNames.contains(s)) {
            db.createObjectStore(s, { keyPath: 'id' });
          }
        });
      };

      request.onsuccess = (e: any) => {
        resolve(e.target.result);
      };

      request.onerror = () => {
        console.warn('[PWA STORE] Failed to open IndexedDB.');
        resolve(null);
      };
    });
  }

  /**
   * Cache Parcel Details locally
   */
  public async cacheParcel(parcel: CachedParcel): Promise<void> {
    const db = await this.dbPromise;
    if (!db) return;
    try {
      const tx = db.transaction('cached_parcels', 'readwrite');
      tx.objectStore('cached_parcels').put(parcel);
    } catch (err) {
      console.warn('[PWA STORE] Error caching parcel:', err);
    }
  }

  /**
   * Get cached parcel by ID
   */
  public async getCachedParcel(id: string): Promise<CachedParcel | null> {
    const db = await this.dbPromise;
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('cached_parcels', 'readonly');
        const req = tx.objectStore('cached_parcels').get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  /**
   * Save photo blob locally
   */
  public async savePhotoRecord(photo: OfflinePhotoRecord): Promise<void> {
    const db = await this.dbPromise;
    if (!db) return;
    try {
      const tx = db.transaction('offline_photos', 'readwrite');
      tx.objectStore('offline_photos').put(photo);
    } catch (err) {
      console.warn('[PWA STORE] Error saving photo record:', err);
    }
  }

  /**
   * Save form draft locally to prevent data loss when browser closes
   */
  public async saveFormDraft(formId: string, draftData: any): Promise<void> {
    const db = await this.dbPromise;
    if (!db) return;
    try {
      const tx = db.transaction('form_drafts', 'readwrite');
      tx.objectStore('form_drafts').put({
        id: formId,
        data: draftData,
        savedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('[PWA STORE] Error saving form draft:', err);
    }
  }
}

export const pwaOfflineStore = new PwaOfflineStore();
