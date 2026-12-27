export interface DigiLockerDoc {
  uri: string;
  name: string;
  type: string;
  issuer: string;
  date: string;
  status: 'AUTHENTICATED' | 'VERIFIED' | 'PENDING';
}

export class DigiLockerAdapter {
  public providerName = 'MeitY DigiLocker OAuth2 Gateway API';
  public statusLabel = 'ARCHITECTURE READY / SANDBOX';
  public isProductionLive = false;

  public async fetchCitizenDocuments(maskedAadhaar: string): Promise<DigiLockerDoc[]> {
    console.log(`[DIGILOCKER GATEWAY] Fetching OAuth2 issued documents for ${maskedAadhaar}`);

    return [
      {
        uri: 'in.gov.ap.revenue.ror-1282',
        name: 'Form 1B Record of Rights (RoR) - Guntur Sector',
        type: 'Land Title Certificate',
        issuer: 'Chief Commissioner of Land Administration AP',
        date: '14-Feb-2024',
        status: 'AUTHENTICATED',
      },
      {
        uri: 'in.gov.uidai.aadhaar-9012',
        name: 'Aadhaar e-KYC Identity Deed',
        type: 'Identity Proof',
        issuer: 'Unique Identification Authority of India (UIDAI)',
        date: '10-Jan-2023',
        status: 'VERIFIED',
      },
    ];
  }
}

export const digiLockerAdapter = new DigiLockerAdapter();
