/**
 * BHUMI-SETU — LRMS (Land Records Management System) Mock API Adapter
 */

import { BaseGovAdapter } from './baseAdapter';
import { AdapterStatus, AdapterResponse, LRMSOwnerResponse } from './adapterTypes';

export class LRMSAdapter extends BaseGovAdapter {
  readonly adapterId = 'lrms-adapter';
  readonly name = 'LRMS Land Records Portal';
  readonly systemCode = 'LRMS-DEMO';
  readonly endpointUrl = '/api/adapters/lrms/owner';
  readonly defaultStatus: AdapterStatus = 'ONLINE';
  readonly sourceUrl = 'https://lrms.ap.gov.in/api/v2/parcel/owner';
  readonly sourceVersion = 'v2.4.1-STAGING';

  /**
   * GET /api/adapters/lrms/owner?survey_no=128/2A&village=Thullur
   */
  public async getOwner(surveyNo: string = '128/2A', village: string = 'Thullur'): Promise<AdapterResponse<LRMSOwnerResponse>> {
    return this.executeRequest<LRMSOwnerResponse>(
      `${this.endpointUrl}?survey_no=${encodeURIComponent(surveyNo)}&village=${encodeURIComponent(village)}`,
      'GET',
      { survey_no: surveyNo, village },
      () => {
        return {
          survey_no: surveyNo,
          village: village,
          district: 'Guntur',
          owner_name: 'Koteswara Rao Naidu',
          joint_holders: ['Venkateswarlu Naidu (Brother)', 'Subbalakshmi Naidu (Sister)'],
          khata_no: 'KH-88219',
          area_extent: '1.85 Hectares (4.57 Acres)',
          land_category: 'Dry Agricultural (Patta Land)',
          encumbrance_status: 'CLEAR / NO MORTGAGE',
          mutation_history: [
            {
              mutation_no: 'MUT-2022-8819',
              date: '2022-04-14',
              type: 'Inheritance Partition',
              transferee: 'Koteswara Rao Naidu',
            },
            {
              mutation_no: 'MUT-2015-1102',
              date: '2015-09-20',
              type: 'Sale Deed Purchase',
              transferee: 'Late Ramachandra Naidu',
            },
          ],
        };
      },
      {
        survey_no: surveyNo,
        village: village,
        district: 'Guntur',
        owner_name: 'Koteswara Rao Naidu (Cached)',
        joint_holders: [],
        khata_no: 'KH-88219',
        area_extent: '1.85 Hectares',
        land_category: 'Dry Agricultural',
        encumbrance_status: 'UNKNOWN',
        mutation_history: [],
      }
    );
  }
}

export const lrmsAdapter = new LRMSAdapter();
