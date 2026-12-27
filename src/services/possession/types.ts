// BHUMI-SETU Possession Pre-Condition Workflow Data Types & DB Schemas
// Enforces RFCTLARR Act 2013 Section 38 Possession Pre-Condition Compliance

export type PreConditionRuleId =
  | 'COMPENSATION_PAID'
  | 'R_R_COMPLETED'
  | 'LEGAL_CLEARANCE'
  | 'DOCUMENT_COMPLETENESS'
  | 'ENCUMBRANCE_RESOLVED';

export interface PreConditionRuleResult {
  ruleId: PreConditionRuleId;
  ruleName: string;
  passed: boolean;
  blockingReason?: string;
  evidence: any[];
  checkedAt: string;
}

export interface PossessionBlocker {
  id: string;
  ruleId: PreConditionRuleId;
  description: string;
  entityRef?: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
}

export interface PossessionGateResponse {
  allowed: boolean;
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  status: 'BLOCKED' | 'READY_FOR_POSSESSION' | 'POSSESSION_TAKEN' | 'OVERRIDDEN';
  preConditions: PreConditionRuleResult[];
  blockers: PossessionBlocker[];
  message: string;
  nextActions: {
    id: string;
    label: string;
    actionType: 'ASSIGN_RR_OFFICER' | 'RESEND_NOTICE' | 'VIEW_FAMILY_DETAILS' | 'RESOLVE_COMPENSATION' | 'DISMISS_OBJECTION' | 'RESOLVE_ENCUMBRANCE';
    targetEntityId?: string;
  }[];
  checkedAt: string;
}

// Database Schema Representation: possession_preconditions
export interface PossessionPreConditionDBRecord {
  id: string; // UUID
  parcel_id: string; // UUID REFERENCES parcels(id)
  rule_id: PreConditionRuleId; // VARCHAR(50)
  passed: boolean;
  blocking_reason?: string; // TEXT
  evidence: any; // JSONB
  checked_at: string; // TIMESTAMP
}

// Database Schema Representation: possession_records
export interface PossessionDBRecord {
  id: string; // UUID
  parcel_id: string; // UUID REFERENCES parcels(id)
  possession_date: string; // TIMESTAMP
  possession_type: 'FULL' | 'PARTIAL'; // VARCHAR(20)
  officer_id: string; // UUID REFERENCES users(id)
  officer_name: string;
  gps_lat: number;
  gps_lng: number;
  photos: string[]; // JSONB (min 3 geotagged photos)
  witness_name: string; // VARCHAR(200)
  witness_signature: string; // TEXT (base64 or digital token)
  beneficiary_ack: boolean;
  physical_obstruction_notes?: string;
  handover_to: string; // VARCHAR(200)
  certificate_url: string; // TEXT
  status: 'BLOCKED' | 'READY' | 'TAKEN' | 'DISPUTED'; // VARCHAR(30)
  created_at: string;
  updated_at: string;
}
