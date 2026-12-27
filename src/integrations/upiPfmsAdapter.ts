export interface PfmsDisbursementRecord {
  transactionId: string;
  pfmsBatchNo: string;
  beneficiaryName: string;
  maskedAadhaar: string;
  amountLakhs: number;
  bankAccountMasked: string;
  ifscCode: string;
  status: 'CREDITED' | 'PROCESSING' | 'TREASURY_PENDING' | 'REJECTED';
  creditedAt?: string;
}

export class UpiPfmsAdapter {
  public providerName = 'PFMS Direct Benefit Transfer (DBT) Gateway Adapter';
  public statusLabel = 'SANDBOX / MOCK GATEWAY';
  public isProductionLive = false;

  public async getDisbursementStatus(caseId: string): Promise<PfmsDisbursementRecord> {
    return {
      transactionId: `TXN-PFMS-${Date.now().toString().slice(-6)}`,
      pfmsBatchNo: 'PFMS-2026-AP-GNT-9182',
      beneficiaryName: 'Venkateswara Rao S/o Satyanarayana',
      maskedAadhaar: 'XXXX-XXXX-9012',
      amountLakhs: 42.20,
      bankAccountMasked: 'XXXX-XXXX-4819',
      ifscCode: 'SBIN0001842',
      status: 'CREDITED',
      creditedAt: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST',
    };
  }
}

export const upiPfmsAdapter = new UpiPfmsAdapter();
