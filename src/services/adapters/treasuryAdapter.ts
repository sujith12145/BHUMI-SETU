/**
 * BHUMI-SETU — Treasury & PFMS (Public Financial Management System) Mock API Adapter
 * Tracks DBT direct compensation payment status, bank UTRs, and treasury disbursement records.
 */

import { BaseGovAdapter } from './baseAdapter';
import { AdapterStatus, AdapterResponse, TreasuryPaymentResponse } from './adapterTypes';

export class TreasuryAdapter extends BaseGovAdapter {
  readonly adapterId = 'treasury-adapter';
  readonly name = 'PFMS Treasury Portal';
  readonly systemCode = 'PFMS-DEMO';
  readonly endpointUrl = '/api/adapters/treasury/payment';
  readonly defaultStatus: AdapterStatus = 'SIMULATED';
  readonly sourceUrl = 'https://pfms.nic.in/api/v1/dbt/disbursement/status';
  readonly sourceVersion = 'v1.9.0-CENTRAL';

  /**
   * GET /api/adapters/treasury/payment?comp_id=COMP-001
   */
  public async getPaymentStatus(compId: string = 'COMP-001'): Promise<AdapterResponse<TreasuryPaymentResponse>> {
    return this.executeRequest<TreasuryPaymentResponse>(
      `${this.endpointUrl}?comp_id=${encodeURIComponent(compId)}`,
      'GET',
      { comp_id: compId },
      () => {
        return {
          comp_id: compId,
          award_id: 'AWD-2025-NH48-091',
          beneficiary_name: 'Koteswara Rao Naidu',
          bank_account_masked: 'XXXX-XXXX-4819',
          ifsc_code: 'SBIN0001092',
          amount_inr: 4250000,
          payment_status: 'SUCCESS',
          txn_id: 'TXN-PFMS-20260901-88912',
          utr_no: 'UTR-SBI-20262450192837',
          disbursement_date: '2026-09-01T14:22:10Z',
          pfms_ref_no: 'PFMS-AP-GNT-2026-10293',
        };
      },
      {
        comp_id: compId,
        award_id: 'AWD-000',
        beneficiary_name: 'Beneficiary (Cached)',
        bank_account_masked: 'XXXX-XXXX-0000',
        ifsc_code: 'SBIN0000000',
        amount_inr: 0,
        payment_status: 'SANCTIONED',
        txn_id: 'PENDING',
        utr_no: 'PENDING',
        disbursement_date: '2026-01-01T00:00:00Z',
        pfms_ref_no: 'PFMS-PENDING',
      }
    );
  }
}

export const treasuryAdapter = new TreasuryAdapter();
