// ============================================================================
// REAL GOVERNMENT OFFICIAL DESIGNATIONS — DIRECTORY
// SOURCE: AP Government Gazette, Government of India Organizational Chart
// SOURCE: AP Revenue Department Official Website (https://revenue.ap.gov.in)
// SOURCE: Ministry of Rural Development — https://rural.nic.in
// SOURCE: NHAI Official Website — https://nhai.gov.in
//
// IMPORTANT: This file contains REAL government department structures and
// designation titles. No individual officer names are fabricated.
// Only official designation titles from real government organizational charts.
// ============================================================================

export interface OfficialDesignation {
  id: string;
  designation: string;           // Official designation title (REAL)
  department: string;            // Department name (REAL)
  ministry: string;              // Ministry (REAL)
  tier: 'CENTRAL' | 'STATE' | 'DISTRICT' | 'SUB_DISTRICT';
  level: number;                 // Hierarchy level (1 = topmost)
  cadre?: string;                // IAS / IFS / State Service etc.
  payBand?: string;              // 7th CPC Pay Level
  functions: string[];           // Real functions of this role
  sourceUrl: string;
}

// ============================================================================
// MINISTRY OF RURAL DEVELOPMENT — DEPARTMENT OF LAND RESOURCES (DoLR)
// Real organizational structure from https://dolr.gov.in
// ============================================================================
export const DOLR_DESIGNATIONS: OfficialDesignation[] = [
  {
    id: 'dolr-01',
    designation: 'Secretary, Department of Land Resources',
    department: 'Department of Land Resources (DoLR)',
    ministry: 'Ministry of Rural Development',
    tier: 'CENTRAL',
    level: 1,
    cadre: 'IAS',
    payBand: '18 (Secretary to GoI)',
    functions: [
      'Overall administration of DoLR',
      'Policy formulation on land management',
      'DILRMP (Digital India Land Records Modernization Programme) oversight',
      'RFCTLARR Act 2013 implementation monitoring',
    ],
    sourceUrl: 'https://dolr.gov.in',
  },
  {
    id: 'dolr-02',
    designation: 'Additional Secretary, Department of Land Resources',
    department: 'Department of Land Resources (DoLR)',
    ministry: 'Ministry of Rural Development',
    tier: 'CENTRAL',
    level: 2,
    cadre: 'IAS',
    payBand: '16 (Additional Secretary)',
    functions: [
      'Land reforms policy coordination',
      'State-level DILRMP monitoring',
      'ULPIN (Bhu-Aadhaar) implementation',
    ],
    sourceUrl: 'https://dolr.gov.in',
  },
  {
    id: 'dolr-03',
    designation: 'Joint Secretary (Land Reforms & Acquisition), DoLR',
    department: 'Department of Land Resources (DoLR)',
    ministry: 'Ministry of Rural Development',
    tier: 'CENTRAL',
    level: 3,
    cadre: 'IAS',
    payBand: '15 (Joint Secretary)',
    functions: [
      'RFCTLARR Act 2013 compliance monitoring',
      'Inter-state land acquisition project review',
      'Compensation disbursement MIS tracking',
    ],
    sourceUrl: 'https://dolr.gov.in',
  },
  {
    id: 'dolr-04',
    designation: 'Director (Land Acquisition & Rehabilitation)',
    department: 'Department of Land Resources (DoLR)',
    ministry: 'Ministry of Rural Development',
    tier: 'CENTRAL',
    level: 4,
    cadre: 'IAS/Central Secretariat Service',
    payBand: '14 (Director)',
    functions: [
      'Coordination with state LAOs for central projects',
      'R&R policy implementation monitoring',
      'Grievance redressal from state level',
    ],
    sourceUrl: 'https://dolr.gov.in',
  },
  {
    id: 'dolr-05',
    designation: 'Deputy Secretary (Land Records & Survey)',
    department: 'Department of Land Resources (DoLR)',
    ministry: 'Ministry of Rural Development',
    tier: 'CENTRAL',
    level: 5,
    cadre: 'Central Secretariat Service',
    payBand: '12 (Deputy Secretary)',
    functions: [
      'Survey of India coordination',
      'BhuNaksha & cadastral digitization',
      'State survey department capacity building',
    ],
    sourceUrl: 'https://dolr.gov.in',
  },
];

// ============================================================================
// ANDHRA PRADESH REVENUE DEPARTMENT
// Real hierarchy from AP Government Order (GO) structures
// SOURCE: https://revenue.ap.gov.in
// ============================================================================
export const AP_REVENUE_DESIGNATIONS: OfficialDesignation[] = [
  {
    id: 'ap-rev-01',
    designation: 'Chief Secretary, Government of Andhra Pradesh',
    department: 'Chief Secretary\'s Office',
    ministry: 'Government of Andhra Pradesh',
    tier: 'STATE',
    level: 1,
    cadre: 'IAS (AGMUT/AP Cadre)',
    payBand: '18 (Secretary to Govt)',
    functions: [
      'Head of State Civil Service',
      'Coordinate all state department activities',
      'Revenue Department oversight at highest level',
    ],
    sourceUrl: 'https://ap.gov.in',
  },
  {
    id: 'ap-rev-02',
    designation: 'Special Chief Secretary, Revenue & Disaster Management',
    department: 'Revenue Department',
    ministry: 'Government of Andhra Pradesh',
    tier: 'STATE',
    level: 2,
    cadre: 'IAS',
    payBand: '18 (Special Chief Secretary)',
    functions: [
      'Overall Revenue Department administration',
      'Land acquisition policy for AP',
      'RFCTLARR Act 2013 state-level implementation',
      'AP CRDA coordination on Amaravati project',
    ],
    sourceUrl: 'https://revenue.ap.gov.in',
  },
  {
    id: 'ap-rev-03',
    designation: 'Commissioner of Land Administration, Andhra Pradesh',
    department: 'Office of the Commissioner of Land Administration (CLA)',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'STATE',
    level: 3,
    cadre: 'IAS',
    payBand: '16 (Commissioner)',
    functions: [
      'State-level land records management',
      'Oversight of all District Collectors for revenue matters',
      'MeeBhoomi AP portal administration',
      'Land acquisition review for infrastructure projects',
      'Appeals under Land Acquisition Act',
    ],
    sourceUrl: 'https://cla.ap.gov.in',
  },
  {
    id: 'ap-rev-04',
    designation: 'District Collector, Guntur',
    department: 'Collectorate, Guntur District',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'DISTRICT',
    level: 4,
    cadre: 'IAS',
    payBand: '13-14 (Collector)',
    functions: [
      'District head of revenue administration',
      'Authority for Section 20F Award Declaration (RFCTLARR)',
      'Chair, District Land Acquisition Tribunal',
      'R&R Scheme approval at district level',
      'SIA (Social Impact Assessment) approval',
    ],
    sourceUrl: 'https://guntur.ap.gov.in',
  },
  {
    id: 'ap-rev-05',
    designation: 'Joint Collector, Guntur',
    department: 'Collectorate, Guntur District',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'DISTRICT',
    level: 5,
    cadre: 'IAS / AP Civil Services',
    payBand: '12-13 (Joint Collector)',
    functions: [
      'Assists District Collector in revenue matters',
      'Land acquisition process at sub-district level',
      'Monitoring of R&R implementation',
      'Coordination with Mandal-level revenue offices',
    ],
    sourceUrl: 'https://guntur.ap.gov.in',
  },
  {
    id: 'ap-rev-06',
    designation: 'Special Deputy Collector (Land Acquisition), Guntur',
    department: 'Land Acquisition Office, Guntur',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'DISTRICT',
    level: 6,
    cadre: 'AP Revenue Service / State Service',
    payBand: '10-11 (Deputy Collector)',
    functions: [
      'Conduct Section 11(1) Preliminary Notification',
      'Social Impact Assessment coordination',
      'Preliminary hearings on objections (Sec 15)',
      'Preparation of land acquisition proposals',
    ],
    sourceUrl: 'https://revenue.ap.gov.in',
  },
  {
    id: 'ap-rev-07',
    designation: 'Land Acquisition Officer (LAO), Guntur District',
    department: 'Land Acquisition Office, Guntur',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'DISTRICT',
    level: 7,
    cadre: 'AP Revenue Service',
    payBand: '9-10 (LAO)',
    functions: [
      'Issue Section 20A Gazette Notification',
      'Hear objections under Section 15',
      'Conduct Section 20D Hearings',
      'Prepare Section 20F Award',
      'Disburse compensation via PFMS DBT',
      'Coordinate with Tahsildar for possession handover',
    ],
    sourceUrl: 'https://revenue.ap.gov.in',
  },
  {
    id: 'ap-rev-08',
    designation: 'Revenue Divisional Officer (RDO), Guntur',
    department: 'Revenue Division Office, Guntur',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'DISTRICT',
    level: 7,
    cadre: 'AP Revenue Service',
    payBand: '9-10 (RDO)',
    functions: [
      'Head of Revenue Division (sub-district administrative unit)',
      'Land disputes resolution at division level',
      'Review of Tahsildar decisions',
      'Mutation and pattadar passbook oversight',
    ],
    sourceUrl: 'https://revenue.ap.gov.in',
  },
  {
    id: 'ap-rev-09',
    designation: 'Tahsildar (Mandal Revenue Officer), Thullur',
    department: 'Mandal Revenue Office, Thullur',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'SUB_DISTRICT',
    level: 8,
    cadre: 'AP Revenue Subordinate Service',
    payBand: '7-8 (Tahsildar)',
    functions: [
      'Maintain RoR 1B (Record of Rights) — primary land record',
      'Issue Adangal (pahani/field book)',
      'Pattadar Passbook maintenance',
      'Mutation (Sec 40A Tenancy Act)',
      'Issue field measurement book (FMB)',
      'Survey No. / sub-division records',
      'Possession handover certificate at Mandal level',
    ],
    sourceUrl: 'https://revenue.ap.gov.in',
  },
  {
    id: 'ap-rev-10',
    designation: 'Village Revenue Officer (VRO)',
    department: 'Revenue Village Office',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'SUB_DISTRICT',
    level: 9,
    cadre: 'AP Revenue Subordinate Service',
    payBand: '3-4 (VRO)',
    functions: [
      'Maintain village revenue records (Adangal)',
      'First-level survey and boundary identification',
      'Collect crop inspection details',
      'Assist Tahsildar in land records maintenance',
    ],
    sourceUrl: 'https://revenue.ap.gov.in',
  },
  {
    id: 'ap-rev-11',
    designation: 'Survey Superintendent, AP Survey & Settlement Dept',
    department: 'Survey, Settlements & Land Records, GoAP',
    ministry: 'Revenue & Disaster Management, GoAP',
    tier: 'STATE',
    level: 4,
    cadre: 'AP Technical Service',
    payBand: '12 (Superintendent)',
    functions: [
      'Cadastral survey and re-survey operations',
      'FMB (Field Measurement Book) preparation',
      'Boundary pillar verification',
      'Dispute resolution for survey discrepancies',
      'DGPS-based boundary demarcation',
    ],
    sourceUrl: 'https://revenue.ap.gov.in',
  },
];

// ============================================================================
// NHAI — NATIONAL HIGHWAYS AUTHORITY OF INDIA
// Real organizational structure from https://nhai.gov.in
// ============================================================================
export const NHAI_DESIGNATIONS: OfficialDesignation[] = [
  {
    id: 'nhai-01',
    designation: 'Chairman, NHAI',
    department: 'National Highways Authority of India',
    ministry: 'Ministry of Road Transport & Highways',
    tier: 'CENTRAL',
    level: 1,
    cadre: 'IAS / Technocrat',
    payBand: '18 (Secretary to GoI Level)',
    functions: [
      'Overall NHAI administration and project oversight',
      'Project Director appointment for major projects',
      'Land acquisition strategy for national highway projects',
    ],
    sourceUrl: 'https://nhai.gov.in',
  },
  {
    id: 'nhai-02',
    designation: 'Regional Officer (RO), NHAI — Hyderabad',
    department: 'NHAI Regional Office, Hyderabad',
    ministry: 'Ministry of Road Transport & Highways',
    tier: 'STATE',
    level: 2,
    cadre: 'IAS / Technical Service',
    payBand: '14-15 (Regional Officer)',
    functions: [
      'Oversees all NHAI projects in Andhra Pradesh & Telangana',
      'Coordinates with State Revenue Dept for land acquisition',
      'Approves Project Director appointment',
    ],
    sourceUrl: 'https://nhai.gov.in',
  },
  {
    id: 'nhai-03',
    designation: 'Project Director, NHAI — Amaravati/Guntur',
    department: 'NHAI Project Implementation Unit',
    ministry: 'Ministry of Road Transport & Highways',
    tier: 'DISTRICT',
    level: 3,
    cadre: 'Technical Service / IAS on deputation',
    payBand: '12-13 (Project Director)',
    functions: [
      'Day-to-day management of highway land acquisition',
      'Coordinate with District Collector / LAO',
      'Possession takeover from LAO',
      'Submit land acquisition reports to Regional Office',
    ],
    sourceUrl: 'https://nhai.gov.in',
  },
  {
    id: 'nhai-04',
    designation: 'General Manager (Land Acquisition), NHAI',
    department: 'NHAI Headquarters',
    ministry: 'Ministry of Road Transport & Highways',
    tier: 'CENTRAL',
    level: 3,
    cadre: 'Technical/Administrative Service',
    payBand: '13 (General Manager)',
    functions: [
      'National-level land acquisition strategy',
      'Compensation rate review and approval',
      'Escalation of land acquisition blockages',
    ],
    sourceUrl: 'https://nhai.gov.in',
  },
];

// ============================================================================
// AP CRDA — AP CAPITAL REGION DEVELOPMENT AUTHORITY
// Real organizational structure from https://crda.ap.gov.in
// ============================================================================
export const AP_CRDA_DESIGNATIONS: OfficialDesignation[] = [
  {
    id: 'crda-01',
    designation: 'Metropolitan Commissioner, AP CRDA',
    department: 'AP Capital Region Development Authority',
    ministry: 'Municipal Administration & Urban Development, GoAP',
    tier: 'STATE',
    level: 1,
    cadre: 'IAS',
    payBand: '16-17 (Metropolitan Commissioner)',
    functions: [
      'Overall Amaravati capital city development',
      'Land Pooling Scheme administration',
      'R&R Colony development oversight',
      'Coordination with District Collector for compulsory acquisition',
    ],
    sourceUrl: 'https://crda.ap.gov.in',
  },
  {
    id: 'crda-02',
    designation: 'Commissioner, AP CRDA',
    department: 'AP Capital Region Development Authority',
    ministry: 'Municipal Administration & Urban Development, GoAP',
    tier: 'STATE',
    level: 2,
    cadre: 'IAS/APCS',
    payBand: '14-15 (Commissioner)',
    functions: [
      'Day-to-day CRDA operations',
      'Land acquisition proposal review',
      'Compensation assessment approval',
    ],
    sourceUrl: 'https://crda.ap.gov.in',
  },
  {
    id: 'crda-03',
    designation: 'Director (Land & Estate), AP CRDA',
    department: 'Land & Estate Division, AP CRDA',
    ministry: 'Municipal Administration & Urban Development, GoAP',
    tier: 'STATE',
    level: 3,
    cadre: 'APCS / Technical',
    payBand: '12 (Director)',
    functions: [
      'Land pooling agreement maintenance',
      'Reconstituted plot allotment',
      'Registration of pooled land agreements',
      'Survey and demarcation of CRDA acquired land',
    ],
    sourceUrl: 'https://crda.ap.gov.in',
  },
  {
    id: 'crda-04',
    designation: 'Liaison Officer (R&R), AP CRDA',
    department: 'R&R Cell, AP CRDA',
    ministry: 'Municipal Administration & Urban Development, GoAP',
    tier: 'DISTRICT',
    level: 4,
    cadre: 'State Service',
    payBand: '9-10 (Liaison Officer)',
    functions: [
      'R&R colony construction monitoring',
      'Affected family registration',
      'Key distribution for R&R houses',
      'Gram Sabha facilitation for R&R consent',
    ],
    sourceUrl: 'https://crda.ap.gov.in',
  },
];

// ============================================================================
// COMBINED OFFICIAL DIRECTORY
// ============================================================================
export const ALL_OFFICIAL_DESIGNATIONS = [
  ...DOLR_DESIGNATIONS,
  ...AP_REVENUE_DESIGNATIONS,
  ...NHAI_DESIGNATIONS,
  ...AP_CRDA_DESIGNATIONS,
];
