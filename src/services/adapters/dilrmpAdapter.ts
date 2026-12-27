/**
 * BHUMI-SETU — DILRMP (Digital India Land Records Modernization Programme) Mock API Adapter
 * Handles Bhu-Aadhaar 14-digit ULPIN lookup and GIS linkage verification.
 */

import { BaseGovAdapter } from './baseAdapter';
import { AdapterStatus, AdapterResponse, DILRMPULPINResponse } from './adapterTypes';

export class DILRMPAdapter extends BaseGovAdapter {
  readonly adapterId = 'dilrmp-adapter';
  readonly name = 'DILRMP Bhu-Aadhaar Portal';
  readonly systemCode = 'DILRMP-DEMO';
  readonly endpointUrl = '/api/adapters/dilrmp/ulpin';
  readonly defaultStatus: AdapterStatus = 'ONLINE';
  readonly sourceUrl = 'https://dilrmp.gov.in/api/v1/ulpin/verify';
  readonly sourceVersion = 'v3.1.0-NATIONAL';

  /**
   * GET /api/adapters/dilrmp/ulpin?parcel_id=AP-GNT-0128
   */
  public async getULPIN(parcelId: string = 'AP-GNT-0128'): Promise<AdapterResponse<DILRMPULPINResponse>> {
    return this.executeRequest<DILRMPULPINResponse>(
      `${this.endpointUrl}?parcel_id=${encodeURIComponent(parcelId)}`,
      'GET',
      { parcel_id: parcelId },
      () => {
        return {
          parcel_id: parcelId,
          ulpin: '14-AP-GNT-9823-1102', // 14-digit Bhu-Aadhaar
          geo_referenced: true,
          gis_centroid: { lat: 16.3067, lng: 80.4365 },
          cadastral_linkage: true,
          lgd_village_code: 589201,
          verification_date: '2026-08-15T09:30:00Z',
        };
      },
      {
        parcel_id: parcelId,
        ulpin: '14-AP-GNT-0000-0000',
        geo_referenced: false,
        gis_centroid: { lat: 16.3, lng: 80.4 },
        cadastral_linkage: false,
        lgd_village_code: 589201,
        verification_date: '2026-01-01T00:00:00Z',
      }
    );
  }
}

export const dilrmpAdapter = new DILRMPAdapter();
