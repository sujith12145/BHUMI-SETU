/**
 * BHUMI-SETU — eCourts Judicial Information System Mock API Adapter
 * Queries pending litigations, injunction stay orders, writ petitions, and hearing dates.
 */

import { BaseGovAdapter } from './baseAdapter';
import { AdapterStatus, AdapterResponse, CourtCaseResponse } from './adapterTypes';

export class CourtAdapter extends BaseGovAdapter {
  readonly adapterId = 'court-adapter';
  readonly name = 'eCourts Information System';
  readonly systemCode = 'eCourts-DEMO';
  readonly endpointUrl = '/api/adapters/court/case';
  readonly defaultStatus: AdapterStatus = 'ONLINE';
  readonly sourceUrl = 'https://services.ecourts.gov.in/api/v2/litigation/parcel';
  readonly sourceVersion = 'v2.8.5-NATIONAL';

  /**
   * GET /api/adapters/court/case?parcel_id=AP-GNT-0128
   */
  public async getCaseStatus(parcelId: string = 'AP-GNT-0128'): Promise<AdapterResponse<CourtCaseResponse>> {
    return this.executeRequest<CourtCaseResponse>(
      `${this.endpointUrl}?parcel_id=${encodeURIComponent(parcelId)}`,
      'GET',
      { parcel_id: parcelId },
      () => {
        const isDisputed = parcelId.includes('10293') || parcelId.includes('0128') || parcelId.includes('p-10293');

        if (isDisputed) {
          return {
            parcel_id: parcelId,
            survey_no: '128/2A',
            has_active_litigation: true,
            case_number: 'WP 1042/2025',
            court_name: 'High Court of Andhra Pradesh (Amaravati)',
            case_type: 'Writ Petition (Civil)',
            petitioner: 'M. Venkaiah & 4 Others',
            respondent: 'State of Andhra Pradesh & District Collector Guntur',
            stay_order_active: true,
            status: 'STAY_GRANTED',
            next_hearing_date: '2026-10-14',
            legal_opinion_ref: 'OP-AG-2025-8821 (Vacate Stay Motion Drafted)',
          };
        }

        return {
          parcel_id: parcelId,
          survey_no: '142/1',
          has_active_litigation: false,
          case_number: null,
          court_name: null,
          case_type: null,
          petitioner: null,
          respondent: null,
          stay_order_active: false,
          status: 'NO_CASE',
          next_hearing_date: null,
          legal_opinion_ref: null,
        };
      },
      {
        parcel_id: parcelId,
        survey_no: '128/2A',
        has_active_litigation: false,
        case_number: null,
        court_name: null,
        case_type: null,
        petitioner: null,
        respondent: null,
        stay_order_active: false,
        status: 'NO_CASE',
        next_hearing_date: null,
        legal_opinion_ref: null,
      }
    );
  }
}

export const courtAdapter = new CourtAdapter();
