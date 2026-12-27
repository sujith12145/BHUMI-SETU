import { PARCELS_DATA } from '../data/mockData';

export interface CompensationCase {
  id: string;
  parcelId: string;
  surveyNo: string;
  ownerName: string;
  aadhaarMasked: string;
  assessedAmountLakhs: number;
  solatiumLakhs: number;
  totalAwardLakhs: number;
  disbursedLakhs: number;
  status: 'ASSESSED' | 'APPROVED' | 'SANCTIONED' | 'PAID' | 'PENDING_AUDIT';
  valuationAnomaly: boolean;
}

export const compensationRepository = {
  getCompensationCases: async (): Promise<CompensationCase[]> => {
    return PARCELS_DATA.map((p) => ({
      id: `comp-${p.id}`,
      parcelId: p.id,
      surveyNo: p.surveyNo,
      ownerName: p.owners[0]?.name || p.ownerName,
      aadhaarMasked: p.owners[0]?.aadhaarMasked || 'XXXX-XXXX-1928',
      assessedAmountLakhs: p.compensationAssessedLakhs / 2,
      solatiumLakhs: p.solatiumLakhs || p.compensationAssessedLakhs / 2,
      totalAwardLakhs: p.compensationAssessedLakhs,
      disbursedLakhs: p.compensationPaidLakhs,
      status: p.compensationPaidLakhs > 0 ? 'PAID' : p.valuationAnomaly ? 'PENDING_AUDIT' : 'SANCTIONED',
      valuationAnomaly: p.valuationAnomaly,
    }));
  },
};
