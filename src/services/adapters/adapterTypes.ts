/**
 * BHUMI-SETU — Government API Integration Adapter Types & Interfaces
 */

export type AdapterStatus = 'ONLINE' | 'SIMULATED' | 'SANDBOX' | 'UNAVAILABLE' | 'RESTRICTED';

export interface DataProvenance {
  source_name: string;
  source_url: string;
  retrieved_at: string;
  source_version: string;
  data_as_of: string;
  is_mock: boolean;
}

export interface AdapterHealth {
  adapterId: string;
  name: string;
  systemCode: string;
  status: AdapterStatus;
  lastCallTimestamp: string | null;
  successRate: number; // percentage e.g. 98
  avgLatencyMs: number;
  totalCalls: number;
  healthDetails: string;
  endpointUrl: string;
}

export interface AdapterCallLog {
  id: string;
  adapterId: string;
  adapterName: string;
  endpoint: string;
  requestMethod: 'GET' | 'POST';
  requestParams: Record<string, any>;
  responseStatus: number;
  latencyMs: number;
  timestamp: string;
  isSuccess: boolean;
  errorDetails?: string;
}

export interface AdapterResponse<T = any> {
  success: boolean;
  status: number;
  data: T | null;
  provenance: DataProvenance;
  latencyMs: number;
  endpoint: string;
  timestamp: string;
  error?: string;
}

// ----------------------------------------------------
// Specialized Adapter Data Transfer Objects (DTOs)
// ----------------------------------------------------

export interface LRMSOwnerResponse {
  survey_no: string;
  village: string;
  district: string;
  owner_name: string;
  joint_holders: string[];
  khata_no: string;
  area_extent: string;
  land_category: string;
  encumbrance_status: string;
  mutation_history: Array<{
    mutation_no: string;
    date: string;
    type: string;
    transferee: string;
  }>;
}

export interface DILRMPULPINResponse {
  parcel_id: string;
  ulpin: string; // 14-digit alphanumeric Bhu-Aadhaar
  geo_referenced: boolean;
  gis_centroid: { lat: number; lng: number };
  cadastral_linkage: boolean;
  lgd_village_code: number;
  verification_date: string;
}

export interface CadastralParcelResponse {
  survey_no: string;
  village: string;
  map_sheet_no: string;
  area_sqm: number;
  area_hectares: number;
  boundary_coordinates: Array<[number, number]>;
  geometry: {
    type: 'Polygon';
    coordinates: Array<Array<[number, number]>>;
  };
}

export interface TreasuryPaymentResponse {
  comp_id: string;
  award_id: string;
  beneficiary_name: string;
  bank_account_masked: string;
  ifsc_code: string;
  amount_inr: number;
  payment_status: 'SUCCESS' | 'PROCESSING' | 'FAILED' | 'SANCTIONED';
  txn_id: string;
  utr_no: string;
  disbursement_date: string;
  pfms_ref_no: string;
}

export interface CourtCaseResponse {
  parcel_id: string;
  survey_no: string;
  has_active_litigation: boolean;
  case_number: string | null;
  court_name: string | null;
  case_type: string | null;
  petitioner: string | null;
  respondent: string | null;
  stay_order_active: boolean;
  status: 'PENDING' | 'DISPOSED' | 'STAY_GRANTED' | 'NO_CASE';
  next_hearing_date: string | null;
  legal_opinion_ref: string | null;
}

export interface AadhaarVerifyRequest {
  aadhaar_number: string; // 12-digit
  otp?: string;
  purpose: string;
}

export interface AadhaarVerifyResponse {
  verified: boolean;
  aadhaar_ref_token: string;
  name: string;
  gender: 'M' | 'F' | 'O';
  dob_masked: string;
  state: string;
  mobile_linked_masked: string;
  kyc_timestamp: string;
}

export interface SMSSendRequest {
  recipient_phone: string;
  template_id: string;
  message_text: string;
  language: 'EN' | 'TE' | 'MR' | 'KN' | 'HI';
}

export interface SMSSendResponse {
  sent: boolean;
  message_id: string;
  gateway_response: string;
  dispatch_time: string;
  sms_credits_remaining: number;
}
