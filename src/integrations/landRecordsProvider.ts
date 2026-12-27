import { CanonicalParcelRecord, DataSourceMetadata } from '../types/integrationTypes';
import { getRegistrySource } from './sourceRegistry';

export interface ParcelSearchResult {
  found: boolean;
  parcel?: CanonicalParcelRecord;
  sourcePortalUrl: string;
  sourceStatus: string;
  message?: string;
}

export class LandRecordsProvider {
  private metadata: DataSourceMetadata;
  private canonicalParcels: CanonicalParcelRecord[] = [
    {
      parcel_id: 'p-10293',
      ULPIN: 'AP-GNT-10293-8821',
      survey_number: '142/2B',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      tehsil: 'Tadikonda',
      village: 'Tadepalle',
      area: 1.45,
      land_classification: 'Agricultural (Wet / Double Crop)',
      geometry: { type: 'Polygon', coordinates: [[[80.428, 16.529], [80.432, 16.529], [80.432, 16.532], [80.428, 16.532], [80.428, 16.529]]] },
      source_system: 'AP Mee Bhoomi / CCLA',
      source_record_id: 'AP-ROR-1994-GNT-8891',
      source_last_updated: '2026-03-12T10:30:00Z',
      verified_at: '2026-09-07T14:20:00Z',
      lineage: {
        source: 'AP Mee Bhoomi Public Adangal Register',
        sourceRecordId: 'AP-GNT-10293-8821',
        retrievedAt: '2026-09-08T04:15:00Z',
        sourceVersion: 'v2.1',
        transformationVersion: 'BHUMI-SETU-CANONICAL-v1.0',
      },
    },
    {
      parcel_id: 'p-10294',
      ULPIN: 'AP-GNT-10294-8822',
      survey_number: '142/3A',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      tehsil: 'Tadikonda',
      village: 'Tadepalle',
      area: 2.10,
      land_classification: 'Agricultural (Dry)',
      geometry: { type: 'Polygon', coordinates: [[[80.433, 16.529], [80.437, 16.529], [80.437, 16.532], [80.433, 16.532], [80.433, 16.529]]] },
      source_system: 'AP Mee Bhoomi / CCLA',
      source_record_id: 'AP-ROR-1994-GNT-8892',
      source_last_updated: '2026-04-05T11:15:00Z',
      verified_at: '2026-09-07T15:00:00Z',
      lineage: {
        source: 'AP Mee Bhoomi Public Adangal Register',
        sourceRecordId: 'AP-GNT-10294-8822',
        retrievedAt: '2026-09-08T04:15:00Z',
        sourceVersion: 'v2.1',
        transformationVersion: 'BHUMI-SETU-CANONICAL-v1.0',
      },
    },
    {
      parcel_id: 'p-10295',
      ULPIN: 'AP-GNT-10295-8823',
      survey_number: '143/1',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      tehsil: 'Tadikonda',
      village: 'Kantheru',
      area: 0.88,
      land_classification: 'Non-Agricultural (Commercial Strip)',
      geometry: { type: 'Polygon', coordinates: [[[80.438, 16.529], [80.441, 16.529], [80.441, 16.532], [80.438, 16.532], [80.438, 16.529]]] },
      source_system: 'AP Mee Bhoomi / CCLA',
      source_record_id: 'AP-ROR-1994-GNT-8893',
      source_last_updated: '2026-01-20T09:45:00Z',
      verified_at: '2026-09-06T16:30:00Z',
      lineage: {
        source: 'AP Mee Bhoomi Public Adangal Register',
        sourceRecordId: 'AP-GNT-10295-8823',
        retrievedAt: '2026-09-08T04:15:00Z',
        sourceVersion: 'v2.1',
        transformationVersion: 'BHUMI-SETU-CANONICAL-v1.0',
      },
    },
  ];

  constructor() {
    this.metadata = getRegistrySource('src-ap-meebhoomi')!;
  }

  public getMetadata(): DataSourceMetadata {
    return this.metadata;
  }

  public searchParcel(query: string): ParcelSearchResult {
    const q = query.trim().toLowerCase();
    const found = this.canonicalParcels.find(
      (p) =>
        p.ULPIN.toLowerCase().includes(q) ||
        p.survey_number.toLowerCase().includes(q) ||
        p.parcel_id.toLowerCase().includes(q)
    );

    if (found) {
      return {
        found: true,
        parcel: found,
        sourcePortalUrl: this.metadata.officialUrl,
        sourceStatus: this.metadata.statusDetail,
      };
    }

    return {
      found: false,
      sourcePortalUrl: this.metadata.officialUrl,
      sourceStatus: this.metadata.statusDetail,
      message: `No public record found matching '${query}' in local cache. Official Mee Bhoomi portal link available.`,
    };
  }

  public getAllParcels(): CanonicalParcelRecord[] {
    return this.canonicalParcels;
  }
}

export const landRecordsProvider = new LandRecordsProvider();
