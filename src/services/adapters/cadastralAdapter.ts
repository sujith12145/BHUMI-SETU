/**
 * BHUMI-SETU — BhuNaksha Cadastral GIS Mock API Adapter
 * Delivers parcel boundaries, GeoJSON geometry, and cadastral map sheet numbers.
 */

import { BaseGovAdapter } from './baseAdapter';
import { AdapterStatus, AdapterResponse, CadastralParcelResponse } from './adapterTypes';

export class CadastralAdapter extends BaseGovAdapter {
  readonly adapterId = 'cadastral-adapter';
  readonly name = 'BhuNaksha Cadastral Portal';
  readonly systemCode = 'BhuNaksha-DEMO';
  readonly endpointUrl = '/api/adapters/cadastral/parcel';
  readonly defaultStatus: AdapterStatus = 'ONLINE';
  readonly sourceUrl = 'https://bhunaksha.ap.gov.in/api/v2/cadastral/geometry';
  readonly sourceVersion = 'v4.0.2-AP';

  /**
   * GET /api/adapters/cadastral/parcel?survey_no=128/2A
   */
  public async getParcelGeometry(surveyNo: string = '128/2A', village: string = 'Thullur'): Promise<AdapterResponse<CadastralParcelResponse>> {
    return this.executeRequest<CadastralParcelResponse>(
      `${this.endpointUrl}?survey_no=${encodeURIComponent(surveyNo)}`,
      'GET',
      { survey_no: surveyNo, village },
      () => {
        const coords: Array<[number, number]> = [
          [80.4361, 16.3061],
          [80.4372, 16.3063],
          [80.4375, 16.3072],
          [80.4363, 16.3071],
          [80.4361, 16.3061],
        ];

        return {
          survey_no: surveyNo,
          village,
          map_sheet_no: 'AP-GNT-THL-SHEET-04',
          area_sqm: 18500,
          area_hectares: 1.85,
          boundary_coordinates: coords,
          geometry: {
            type: 'Polygon',
            coordinates: [coords],
          },
        };
      },
      {
        survey_no: surveyNo,
        village,
        map_sheet_no: 'AP-GNT-THL-SHEET-01',
        area_sqm: 10000,
        area_hectares: 1.0,
        boundary_coordinates: [],
        geometry: {
          type: 'Polygon',
          coordinates: [[]],
        },
      }
    );
  }
}

export const cadastralAdapter = new CadastralAdapter();
