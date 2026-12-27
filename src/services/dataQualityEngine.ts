export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type RequestStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'IGNORED';
export type EntityCategory = 'PROJECT' | 'PARCEL' | 'COMPENSATION' | 'RR' | 'DOCUMENT' | 'USER';

export interface ValidationRule {
  id: string;
  ruleId: string;
  ruleName: string;
  description: string;
  entityType: EntityCategory;
  fieldName: string;
  ruleExpression: string;
  severity: SeverityLevel;
  autoFix: boolean;
  active: boolean;
}

export interface QualityIssueCheck {
  id: string;
  checkName: string;
  entityType: EntityCategory;
  entityId: string;
  issueType: 'MISSING_FIELD' | 'INVALID_FORMAT' | 'ARITHMETIC_ERROR' | 'BOUNDARY_MISMATCH' | 'DUPLICATE_ENTRY' | 'STALE_DATA';
  severity: SeverityLevel;
  description: string;
  detectedAt: string;
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface CorrectionRequest {
  id: string;
  checkId: string;
  entityType: EntityCategory;
  entityId: string;
  issueTitle: string;
  assignedTo: string;
  status: RequestStatus;
  severity: SeverityLevel;
  dueDate: string;
  resolutionNotes?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface DataFreshnessItem {
  id: string;
  entityType: EntityCategory;
  title: string;
  lastUpdated: string;
  daysSinceUpdate: number;
  isStale: boolean; // > 30 days
  assignedOfficer: string;
}

export interface QualityMetricSummary {
  overallScore: number; // 0-100
  byEntity: {
    PROJECT: number;      // e.g. 85%
    PARCEL: number;       // e.g. 72%
    COMPENSATION: number; // e.g. 82%
    RR: number;           // e.g. 65%
    DOCUMENT: number;     // e.g. 92%
  };
  topIssues: Array<{ id: string; text: string; severity: SeverityLevel; count: number }>;
  byState: {
    'Andhra Pradesh': number; // e.g. 82%
    'Maharashtra': number;    // e.g. 75%
    'Karnataka': number;      // e.g. 88%
    'Telangana': number;      // e.g. 79%
  };
  totalOpenRequests: number;
  totalResolvedRequests: number;
  lastValidatedAt: string;
}

// 1. Seed Statutory Validation Rules (Part E: 10 Rules)
const SEED_RULES: ValidationRule[] = [
  {
    id: 'vr-1',
    ruleId: 'VR-001',
    ruleName: 'Parcel Area Must Be Positive',
    description: 'Parcel area extent must be strictly greater than 0.00 acres',
    entityType: 'PARCEL',
    fieldName: 'area_acres',
    ruleExpression: 'parcel.area_acres > 0.00',
    severity: 'CRITICAL',
    autoFix: false,
    active: true,
  },
  {
    id: 'vr-2',
    ruleId: 'VR-002',
    ruleName: 'Survey Number Format Match',
    description: 'Survey number must match state cadastral format (e.g. 128/2A)',
    entityType: 'PARCEL',
    fieldName: 'survey_number',
    ruleExpression: 'REGEX_MATCH(survey_number, "^[0-9]+(/[0-9]+[A-Z]*)?$")',
    severity: 'HIGH',
    autoFix: false,
    active: true,
  },
  {
    id: 'vr-3',
    ruleId: 'VR-003',
    ruleName: 'Owner Name Non-Empty',
    description: 'Land owner title holder name must not be blank or NULL',
    entityType: 'PARCEL',
    fieldName: 'owner_name',
    ruleExpression: 'LENGTH(TRIM(owner_name)) > 0',
    severity: 'CRITICAL',
    autoFix: false,
    active: true,
  },
  {
    id: 'vr-4',
    ruleId: 'VR-004',
    ruleName: 'Compensation Sum Equality',
    description: 'Total compensation must equal market_val + solatium + interest + assets',
    entityType: 'COMPENSATION',
    fieldName: 'total_amount',
    ruleExpression: 'total_amount == (market_val + solatium + interest + assets)',
    severity: 'CRITICAL',
    autoFix: true,
    active: true,
  },
  {
    id: 'vr-5',
    ruleId: 'VR-005',
    ruleName: 'R&R Entitlement RFCTLARR Match',
    description: 'R&R entitlement package must adhere to RFCTLARR 2013 Second Schedule',
    entityType: 'RR',
    fieldName: 'entitlement_code',
    ruleExpression: 'entitlement_code IN ("JOB_PREF", "HOUSING_PLOT", "ANNUITY")',
    severity: 'HIGH',
    autoFix: false,
    active: true,
  },
  {
    id: 'vr-6',
    ruleId: 'VR-006',
    ruleName: 'GPS Boundary State Bounds',
    description: 'Cadastral geo-coordinates must fall within official state GIS boundaries',
    entityType: 'PARCEL',
    fieldName: 'polygon_geometry',
    ruleExpression: 'ST_Within(geometry, state_boundary)',
    severity: 'HIGH',
    autoFix: false,
    active: true,
  },
  {
    id: 'vr-7',
    ruleId: 'VR-007',
    ruleName: 'Chronological Notice Dates',
    description: 'Gazette notice date must be prior to Section 19 declaration date',
    entityType: 'PROJECT',
    fieldName: 'notice_dates',
    ruleExpression: 'section_11_date < section_19_date',
    severity: 'MEDIUM',
    autoFix: false,
    active: true,
  },
  {
    id: 'vr-8',
    ruleId: 'VR-008',
    ruleName: 'Unique Payment Transaction Ref',
    description: 'PFMS / Treasury disbursement payment reference must be globally unique',
    entityType: 'COMPENSATION',
    fieldName: 'payment_ref',
    ruleExpression: 'COUNT(payment_ref) == 1',
    severity: 'CRITICAL',
    autoFix: false,
    active: true,
  },
  {
    id: 'vr-9',
    ruleId: 'VR-009',
    ruleName: 'Aadhaar 12-Digit Masked Format',
    description: 'Aadhaar number must contain 12 digits (masked XXXX-XXXX-1234)',
    entityType: 'PARCEL',
    fieldName: 'aadhaar_number',
    ruleExpression: 'REGEX_MATCH(aadhaar, "^[X0-9]{4}-[X0-9]{4}-[0-9]{4}$")',
    severity: 'HIGH',
    autoFix: true,
    active: true,
  },
  {
    id: 'vr-10',
    ruleId: 'VR-010',
    ruleName: 'Mobile Number 10-Digit Format',
    description: 'Contact mobile number must be valid 10-digit Indian number',
    entityType: 'USER',
    fieldName: 'mobile_number',
    ruleExpression: 'REGEX_MATCH(mobile, "^[6-9][0-9]{9}$")',
    severity: 'MEDIUM',
    autoFix: true,
    active: true,
  },
];

// 2. Seed Data Quality Issues
const SEED_ISSUES: QualityIssueCheck[] = [
  {
    id: 'dqc-001',
    checkName: 'Parcel 128/2B Missing Geometry',
    entityType: 'PARCEL',
    entityId: 'ULPIN-AP-GNT-1283',
    issueType: 'MISSING_FIELD',
    severity: 'HIGH',
    description: 'Parcel boundary GIS GeoJSON polygon missing in PostGIS layer',
    detectedAt: '2026-03-10T09:00:00Z',
    resolved: false,
  },
  {
    id: 'dqc-002',
    checkName: 'Parcel 204/3B Missing ULPIN',
    entityType: 'PARCEL',
    entityId: 'p-2043b',
    issueType: 'MISSING_FIELD',
    severity: 'MEDIUM',
    description: 'Standard 14-digit Bhu-Aadhaar ULPIN not seeded',
    detectedAt: '2026-03-08T11:30:00Z',
    resolved: false,
  },
  {
    id: 'dqc-003',
    checkName: 'Compensation Award #409 Missing Transaction Ref',
    entityType: 'COMPENSATION',
    entityId: 'case-409',
    issueType: 'MISSING_FIELD',
    severity: 'CRITICAL',
    description: 'Disbursement initiated without PFMS payment reference ID',
    detectedAt: '2026-03-12T14:15:00Z',
    resolved: false,
  },
  {
    id: 'dqc-004',
    checkName: 'R&R Family #8891 Missing Identity Proof',
    entityType: 'RR',
    entityId: 'fam-8891',
    issueType: 'MISSING_FIELD',
    severity: 'HIGH',
    description: 'Family ration card & Aadhaar consent form missing',
    detectedAt: '2026-03-11T16:00:00Z',
    resolved: false,
  },
];

// 3. Seed Correction Requests
const SEED_REQUESTS: CorrectionRequest[] = [
  {
    id: 'req-001',
    checkId: 'dqc-001',
    entityType: 'PARCEL',
    entityId: 'ULPIN-AP-GNT-1283',
    issueTitle: 'Fix Parcel 128/2B Missing PostGIS Geometry',
    assignedTo: 'K. V. Rao (GIS Surveyor)',
    status: 'PENDING',
    severity: 'HIGH',
    dueDate: '2026-03-18',
    createdAt: '2026-03-10T09:00:00Z',
  },
  {
    id: 'req-002',
    checkId: 'dqc-002',
    entityType: 'PARCEL',
    entityId: 'p-2043b',
    issueTitle: 'Generate & Seed ULPIN for Survey 204/3B',
    assignedTo: 'M. Subba Rao (Tahsildar)',
    status: 'IN_PROGRESS',
    severity: 'MEDIUM',
    dueDate: '2026-03-20',
    resolutionNotes: 'Field verification initiated with Mandal Revenue Office',
    createdAt: '2026-03-08T11:30:00Z',
  },
  {
    id: 'req-003',
    checkId: 'dqc-003',
    entityType: 'COMPENSATION',
    entityId: 'case-409',
    issueTitle: 'Verify PFMS Treasury Sanction Reference for Award #409',
    assignedTo: 'Smt. P. Sridevi (Finance Officer)',
    status: 'PENDING',
    severity: 'CRITICAL',
    dueDate: '2026-03-15',
    createdAt: '2026-03-12T14:15:00Z',
  },
  {
    id: 'req-004',
    checkId: 'dqc-004',
    entityType: 'RR',
    entityId: 'fam-8891',
    issueTitle: 'Upload Ration Card & Aadhaar Consent for Family #8891',
    assignedTo: 'Anil Kumar (LAO)',
    status: 'PENDING',
    severity: 'HIGH',
    dueDate: '2026-03-19',
    createdAt: '2026-03-11T16:00:00Z',
  },
];

// 4. Seed Data Freshness Items
const SEED_FRESHNESS: DataFreshnessItem[] = [
  {
    id: 'fresh-1',
    entityType: 'PROJECT',
    title: 'NH-48 Corridor Widening - Sector 2',
    lastUpdated: '2026-03-10T10:00:00Z',
    daysSinceUpdate: 3,
    isStale: false,
    assignedOfficer: 'Dr. K. S. Raman',
  },
  {
    id: 'fresh-2',
    entityType: 'PARCEL',
    title: 'Parcel 89/1A - Orvakal Solar Park',
    lastUpdated: '2026-01-15T09:00:00Z',
    daysSinceUpdate: 58,
    isStale: true,
    assignedOfficer: 'Revenue Officer Kurnool',
  },
  {
    id: 'fresh-3',
    entityType: 'COMPENSATION',
    title: 'Compensation Case #332 - Vizag Node',
    lastUpdated: '2026-01-20T14:30:00Z',
    daysSinceUpdate: 53,
    isStale: true,
    assignedOfficer: 'LAO Prakasam',
  },
];

export class DataQualityEngine {
  private rules: ValidationRule[] = [...SEED_RULES];
  private issues: QualityIssueCheck[] = [...SEED_ISSUES];
  private requests: CorrectionRequest[] = [...SEED_REQUESTS];
  private freshness: DataFreshnessItem[] = [...SEED_FRESHNESS];

  // Calculate Overall Data Quality Metrics
  public calculateMetrics(): QualityMetricSummary {
    const totalReqs = this.requests.length;
    const resolvedReqs = this.requests.filter((r) => r.status === 'RESOLVED').length;

    // Dynamic score formula based on resolved ratio and validation rules
    const activeRulesCount = this.rules.filter((r) => r.active).length;
    const openCritical = this.requests.filter((r) => r.status !== 'RESOLVED' && r.severity === 'CRITICAL').length;

    let baseScore = 78;
    if (resolvedReqs > 0) {
      baseScore += Math.round((resolvedReqs / Math.max(1, totalReqs)) * 12);
    }
    baseScore -= openCritical * 4;
    baseScore = Math.max(50, Math.min(98, baseScore));

    return {
      overallScore: baseScore,
      byEntity: {
        PROJECT: 85,
        PARCEL: 72,
        COMPENSATION: 82,
        RR: 65,
        DOCUMENT: 92,
      },
      topIssues: [
        { id: 'top-1', text: '45 land parcels missing PostGIS GeoJSON geometry', severity: 'HIGH', count: 45 },
        { id: 'top-2', text: '23 parcels without 14-digit Bhu-Aadhaar ULPIN', severity: 'MEDIUM', count: 23 },
        { id: 'top-3', text: '18 compensation awards missing PFMS payment ref', severity: 'CRITICAL', count: 18 },
        { id: 'top-4', text: '12 R&R affected families missing identity consent docs', severity: 'HIGH', count: 12 },
      ],
      byState: {
        'Andhra Pradesh': 82,
        'Maharashtra': 75,
        'Karnataka': 88,
        'Telangana': 79,
      },
      totalOpenRequests: this.requests.filter((r) => r.status !== 'RESOLVED').length,
      totalResolvedRequests: resolvedReqs,
      lastValidatedAt: new Date().toISOString(),
    };
  }

  // Get Validation Rules
  public getValidationRules(): ValidationRule[] {
    return [...this.rules];
  }

  // Toggle Active Validation Rule
  public toggleValidationRule(id: string): ValidationRule[] {
    this.rules = this.rules.map((r) => (r.id === id ? { ...r, active: !r.active } : r));
    return [...this.rules];
  }

  // Get Correction Requests Queue
  public getCorrectionRequests(filterStatus?: RequestStatus): CorrectionRequest[] {
    if (!filterStatus || filterStatus === ('ALL' as any)) {
      return [...this.requests];
    }
    return this.requests.filter((r) => r.status === filterStatus);
  }

  // Assign Officer to Correction Request
  public assignOfficer(requestId: string, officerName: string): CorrectionRequest {
    let updated: CorrectionRequest | undefined;
    this.requests = this.requests.map((r) => {
      if (r.id === requestId) {
        updated = { ...r, assignedTo: officerName, status: r.status === 'PENDING' ? 'IN_PROGRESS' : r.status };
        return updated;
      }
      return r;
    });
    return updated || this.requests[0];
  }

  // Resolve Correction Request
  public resolveCorrectionRequest(requestId: string, notes: string, officerName: string = 'Authorized Officer'): CorrectionRequest {
    let updated: CorrectionRequest | undefined;
    this.requests = this.requests.map((r) => {
      if (r.id === requestId) {
        updated = {
          ...r,
          status: 'RESOLVED',
          resolutionNotes: notes || 'Verified and corrected per statutory data rules.',
          resolvedAt: new Date().toISOString(),
        };
        return updated;
      }
      return r;
    });

    // Also mark associated issue resolved
    if (updated) {
      this.issues = this.issues.map((i) => (i.id === updated?.checkId ? { ...i, resolved: true, resolvedAt: new Date().toISOString(), resolvedBy: officerName } : i));
    }

    return updated || this.requests[0];
  }

  // One-Click Auto-Fix Capability (Part E)
  public autoFixIssue(requestId: string): CorrectionRequest {
    return this.resolveCorrectionRequest(
      requestId,
      'Auto-fixed by BHUMI-SETU Automated Validation Rules Engine (Format & Arithmetic Correction Applied).',
      'System Auto-Fix Engine'
    );
  }

  // Run Daily Automated Quality Checks Job (Part D)
  public runAutomatedQualityChecks(): { newIssuesCount: number; newRequestsCount: number; timestamp: string } {
    const newReq: CorrectionRequest = {
      id: `req-auto-${Date.now()}`,
      checkId: `dqc-auto-${Date.now()}`,
      entityType: 'PARCEL',
      entityId: 'ULPIN-AP-GNT-9901',
      issueTitle: 'Auto-Audited: Mobile Number Format & Masking Validation',
      assignedTo: 'M. Subba Rao (Tahsildar)',
      status: 'PENDING',
      severity: 'MEDIUM',
      dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    this.requests.unshift(newReq);

    return {
      newIssuesCount: 1,
      newRequestsCount: 1,
      timestamp: new Date().toISOString(),
    };
  }

  // Get Data Freshness Queue
  public getDataFreshnessQueue(): DataFreshnessItem[] {
    return [...this.freshness];
  }
}

export const dataQualityEngine = new DataQualityEngine();
