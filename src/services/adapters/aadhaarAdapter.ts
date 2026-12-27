/**
 * BHUMI-SETU — UIDAI Aadhaar Sandbox Mock API Adapter
 * Simulates e-KYC landowner identity verification and OTP authentication.
 */

import { BaseGovAdapter } from './baseAdapter';
import { AdapterStatus, AdapterResponse, AadhaarVerifyRequest, AadhaarVerifyResponse } from './adapterTypes';

export class AadhaarAdapter extends BaseGovAdapter {
  readonly adapterId = 'aadhaar-adapter';
  readonly name = 'UIDAI Aadhaar Sandbox Portal';
  readonly systemCode = 'UIDAI-DEMO-SANDBOX';
  readonly endpointUrl = '/api/adapters/aadhaar/verify';
  readonly defaultStatus: AdapterStatus = 'SANDBOX';
  readonly sourceUrl = 'https://developer.uidai.gov.in/sandbox/v3/ekyc/verify';
  readonly sourceVersion = 'v3.0.1-SANDBOX';

  /**
   * POST /api/adapters/aadhaar/verify
   */
  public async verifyAadhaar(payload: AadhaarVerifyRequest): Promise<AdapterResponse<AadhaarVerifyResponse>> {
    const aadhaarNo = payload.aadhaar_number || '999988887777';

    return this.executeRequest<AadhaarVerifyResponse>(
      this.endpointUrl,
      'POST',
      { aadhaar_number: `XXXX-XXXX-${aadhaarNo.slice(-4)}`, purpose: payload.purpose || 'Landowner DBT Verification' },
      () => {
        const isValid = aadhaarNo.replace(/\s+/g, '').length === 12;

        if (!isValid) {
          throw new Error('Invalid Aadhaar format. Must be a valid 12-digit number.');
        }

        return {
          verified: true,
          aadhaar_ref_token: `TOKEN-UIDAI-${Date.now()}-882`,
          name: 'Koteswara Rao Naidu',
          gender: 'M',
          dob_masked: 'XX-XX-1974',
          state: 'Andhra Pradesh',
          mobile_linked_masked: '+91 9440X XXX19',
          kyc_timestamp: new Date().toISOString(),
        };
      },
      {
        verified: false,
        aadhaar_ref_token: 'TOKEN-FAILED',
        name: 'Unverified Landowner',
        gender: 'M',
        dob_masked: 'XX-XX-XXXX',
        state: 'Unknown',
        mobile_linked_masked: '+91 XXXXXXXXXX',
        kyc_timestamp: new Date().toISOString(),
      }
    );
  }
}

export const aadhaarAdapter = new AadhaarAdapter();
