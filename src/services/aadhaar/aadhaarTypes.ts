export interface AadhaarValidationResult {
  isValid: boolean;
  cleanNumber: string;
  maskedNumber: string;
  error?: string;
  checksumPassed: boolean;
}

export interface OtpSession {
  aadhaarNumber: string;
  maskedNumber: string;
  generatedOtp: string;
  expiresAt: number; // timestamp in ms
  attemptsRemaining: number;
  isLocked: boolean;
}

export interface EKycRecord {
  aadhaarNumber: string;
  maskedAadhaar: string;
  name: string;
  dob: string;
  gender: 'M' | 'F' | 'OTHER';
  address: string;
  maskedAddress: string;
  photoThumbnailUrl: string;
  verifiedAt: string;
  pincode: string;
  state: string;
  district: string;
}

export interface ConsentRecord {
  id: string;
  maskedAadhaar: string;
  consentType: 'eKYC' | 'AUTHENTICATION' | 'VERIFICATION';
  purpose: string;
  givenBy: string;
  date: string;
  expiryDate: string;
  retentionPeriodDays: number;
  revocationStatus: 'ACTIVE' | 'REVOKED';
  revokedAt?: string;
}

export interface AadhaarMetrics {
  apiEndpoint: string;
  mode: 'SIMULATION' | 'PRODUCTION';
  otpDeliveryMode: string;
  ekycStatus: string;
  biometricStatus: string;
  consentRecordsCount: number;
  totalAuthAttempts: number;
  successRatePct: number;
  lockedAccountsCount: number;
}

export interface BiometricDeviceStatus {
  deviceType: 'FINGERPRINT' | 'IRIS' | 'FACE_AUTH' | 'RD_SERVICE';
  providerName: string;
  status: 'ARCHITECTURE_READY' | 'CONNECTED' | 'DISCONNECTED';
  isArchitectureReady: boolean;
  notes: string;
}
