// ============================================================================
// BHUMI-SETU CITIZEN PUBLIC PORTAL SERVICE LAYER
// ============================================================================

import {
  PublicProjectItem,
  LandownerStatusOutput,
  PublicNoticeItem,
  PublicGrievanceRecord,
  PublicDashboardStats,
  GrievanceCategory,
} from './types';

// Seed Public Projects
const SEED_PUBLIC_PROJECTS: PublicProjectItem[] = [
  {
    id: 'proj-nh48',
    name: 'NH-48 Corridor Expansion (Guntur Sector)',
    code: 'NHAI-AP-NH48',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    projectType: 'Highway Corridor',
    status: 'AWARD_DECLARED',
    areaNotifiedHa: 450.5,
    areaAcquiredHa: 382.0,
    familiesAffected: 1240,
    progressPct: 84.8,
    targetCompletionDate: '31-Dec-2026',
    agency: 'National Highways Authority of India (NHAI)',
  },
  {
    id: 'proj-bsrp-01',
    name: 'Bengaluru Suburban Rail Project (K-RIDE)',
    code: 'GOK-KRIDE-BSRP',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    projectType: 'Suburban Rail',
    status: 'SIA_IN_PROGRESS',
    areaNotifiedHa: 142.8,
    areaAcquiredHa: 98.4,
    familiesAffected: 620,
    progressPct: 68.9,
    targetCompletionDate: '30-Jun-2027',
    agency: 'Rail Infrastructure Development Company (Karnataka) Ltd',
  },
  {
    id: 'proj-pune-ring',
    name: 'Pune Outer Ring Road Expressway',
    code: 'MSRDC-PUNE-RING',
    state: 'Maharashtra',
    district: 'Pune',
    projectType: 'Highway Corridor',
    status: 'AWARD_DECLARED',
    areaNotifiedHa: 520.0,
    areaAcquiredHa: 410.5,
    familiesAffected: 1850,
    progressPct: 78.9,
    targetCompletionDate: '31-Mar-2027',
    agency: 'Maharashtra State Road Development Corporation (MSRDC)',
  },
  {
    id: 'proj-amaravati',
    name: 'Amaravati Capital City Seed Axis Corridor',
    code: 'APCRDA-SEED-01',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    projectType: 'Metro Rail',
    status: 'INITIATED',
    areaNotifiedHa: 310.0,
    areaAcquiredHa: 180.2,
    familiesAffected: 950,
    progressPct: 58.1,
    targetCompletionDate: '30-Sep-2028',
    agency: 'Andhra Pradesh Capital Region Development Authority (APCRDA)',
  },
  {
    id: 'proj-nashik-rail',
    name: 'Nashik-Pune Semi High-Speed Rail Corridor',
    code: 'MAHARAIL-NP-01',
    state: 'Maharashtra',
    district: 'Nashik',
    projectType: 'Suburban Rail',
    status: 'COMPLETED',
    areaNotifiedHa: 240.5,
    areaAcquiredHa: 240.5,
    familiesAffected: 780,
    progressPct: 100.0,
    targetCompletionDate: '15-Jan-2026',
    agency: 'Maharashtra Rail Infrastructure Development Corporation',
  },
];

// Seed Statutory Notices
const SEED_PUBLIC_NOTICES: PublicNoticeItem[] = [
  {
    id: 'not-001',
    noticeNumber: 'RD 148 LAQ 2024 (GoK)',
    noticeType: 'Preliminary Sec 11/20A',
    projectId: 'proj-bsrp-01',
    projectName: 'Bengaluru Suburban Rail Corridor (K-RIDE)',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    villages: ['Devanahalli', 'Yelahanka', 'Chikkajala'],
    publishDate: '2024-11-18',
    documentUrl: 'https://kareg.karnataka.gov.in/',
    summary: 'Preliminary Gazette Notification issued for acquisition of 142.8 Hectares for Suburban Rail Corridor.',
    affectedExtent: '142.8 Hectares',
    issuingAuthority: 'Special Land Acquisition Officer, K-RIDE Bengaluru',
  },
  {
    id: 'not-002',
    noticeNumber: 'MSRDC/LAQ/2023/1042',
    noticeType: 'Public Hearing Sec 15',
    projectId: 'proj-pune-ring',
    projectName: 'Pune Outer Ring Road Expressway',
    state: 'Maharashtra',
    district: 'Pune',
    villages: ['Wagholi', 'Haveli', 'Lonikand'],
    publishDate: '2023-10-14',
    documentUrl: 'https://egazette.mahaonline.gov.in/',
    summary: 'Notice for Public Hearing under Section 15 of RFCTLARR Act 2013 for objections in Haveli Tehsil.',
    affectedExtent: '185.4 Hectares',
    issuingAuthority: 'District Collectorate Pune & MSRDC Land Cell',
  },
  {
    id: 'not-003',
    noticeNumber: 'APCRDA/LAQ/2024/099',
    noticeType: 'Award Notification Sec 19/20F',
    projectId: 'proj-amaravati',
    projectName: 'Amaravati Capital City Seed Axis Corridor',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    villages: ['Thullur', 'Mandadam', 'Penumaka'],
    publishDate: '2025-08-15',
    documentUrl: 'https://meebhoomi.ap.gov.in/',
    summary: 'Statutory Award Declaration under Sec 19 for acquisition of parcels in Thullur Mandal.',
    affectedExtent: '310.0 Acres',
    issuingAuthority: 'AP CRDA Land Commissioner',
  },
  {
    id: 'not-004',
    noticeNumber: 'NHAI/AP/GNT/2025/302',
    noticeType: 'Possession Notice Sec 37',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    villages: ['Tadikonda', 'Mangalagiri'],
    publishDate: '2026-02-10',
    documentUrl: 'https://nhai.gov.in/',
    summary: 'Possession takeover notice for cleared compensation parcels along NH-48 chainage 120km to 145km.',
    affectedExtent: '382.0 Hectares',
    issuingAuthority: 'Competent Authority for Land Acquisition (CALA) NHAI Guntur',
  },
];

// Seed Grievances Repository
const SEED_GRIEVANCES: Record<string, PublicGrievanceRecord> = {
  'GRV-2026-9912': {
    id: 'grv-001',
    grievanceId: 'GRV-2026-9912',
    name: 'Suresh Kumar',
    mobile: '9848012345',
    email: 'suresh.k@gmail.com',
    projectId: 'proj-nh48',
    village: 'Thullur',
    surveyNo: '128/2A',
    category: 'Incorrect compensation',
    description: 'Assessed compensation rate does not reflect commercial highway frontage per ASR revision 2025.',
    status: 'ASSIGNED',
    assignedToOfficer: 'Special Land Acquisition Officer (SLAO Guntur)',
    expectedResolutionDate: '2026-03-20',
    createdAt: '2026-03-01 10:30 AM',
    history: [
      { stage: 'Submitted', timestamp: '2026-03-01 10:30 AM', note: 'Grievance ticket registered via Citizen Portal.' },
      { stage: 'Under Review', timestamp: '2026-03-02 02:15 PM', note: 'Scrutinized by Land Records Verification Cell.' },
      { stage: 'Assigned', timestamp: '2026-03-03 09:00 AM', note: 'Assigned to SLAO Guntur for field re-survey.' },
    ],
  },
  'GRV-2026-4812': {
    id: 'grv-002',
    grievanceId: 'GRV-2026-4812',
    name: 'Ramesh Patil',
    mobile: '9822098765',
    email: 'ramesh.p@yahoo.com',
    projectId: 'proj-pune-ring',
    village: 'Wagholi',
    surveyNo: 'Gat No. 142/7',
    category: 'R&R entitlement issue',
    description: 'Requesting early key handover for R&R housing allotment in Wagholi Resettlement Colony.',
    status: 'RESOLVED',
    assignedToOfficer: 'R&R Project Director (Haveli Tehsil)',
    expectedResolutionDate: '2026-03-05',
    resolution: 'Housing Allotment Certificate and Key handed over to beneficiary family on March 4, 2026.',
    resolvedAt: '2026-03-04 04:00 PM',
    createdAt: '2026-02-18 04:20 PM',
    feedbackRating: 5,
    history: [
      { stage: 'Submitted', timestamp: '2026-02-18 04:20 PM', note: 'Submitted via Citizen Portal.' },
      { stage: 'Under Review', timestamp: '2026-02-19 11:00 AM', note: 'Verified against Gram Sabha entitlement roster.' },
      { stage: 'Assigned', timestamp: '2026-02-20 03:30 PM', note: 'Transferred to R&R Engineering Wing.' },
      { stage: 'Resolved', timestamp: '2026-03-04 04:00 PM', note: 'Housing Allotment Certificate issued and handed over.' },
    ],
  },
};

export const citizenService = {
  // PII Masking Utilities
  maskAadhaar(aadhaar: string): string {
    const clean = aadhaar.replace(/\D/g, '');
    if (clean.length < 4) return 'XXXX-XXXX-XXXX';
    return `XXXX-XXXX-${clean.slice(-4)}`;
  },

  maskMobile(mobile: string): string {
    const clean = mobile.replace(/\D/g, '');
    if (clean.length < 10) return '+91 98XXXXXX12';
    return `+91 ${clean.slice(0, 2)}XXXXXX${clean.slice(-2)}`;
  },

  // Public Project Search
  searchPublicProjects(filters?: {
    state?: string;
    district?: string;
    projectType?: string;
    status?: string;
    query?: string;
  }): PublicProjectItem[] {
    return SEED_PUBLIC_PROJECTS.filter((proj) => {
      if (filters?.state && filters.state !== 'ALL' && proj.state !== filters.state) return false;
      if (filters?.district && filters.district !== 'ALL' && proj.district !== filters.district) return false;
      if (filters?.projectType && filters.projectType !== 'ALL' && proj.projectType !== filters.projectType) return false;
      if (filters?.status && filters.status !== 'ALL' && proj.status !== filters.status) return false;
      if (filters?.query) {
        const q = filters.query.toLowerCase();
        const matches =
          proj.name.toLowerCase().includes(q) ||
          proj.code.toLowerCase().includes(q) ||
          proj.district.toLowerCase().includes(q) ||
          proj.state.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  },

  // Landowner Status Lookup (Prompt Exact Output Format)
  searchLandownerStatus(
    query: string,
    district?: string,
    isOtpVerified = false,
    mobileInput = '9848012345'
  ): LandownerStatusOutput {
    const q = query.trim().toUpperCase();

    // Default mock response for Thullur / 128/2A / AP
    return {
      surveyNo: q.includes('128') ? '128/2A' : q || '128/2A',
      gatNo: q.includes('GAT') ? 'Gat No. 142/7' : undefined,
      village: 'Thullur',
      subDistrict: 'Thullur Mandal',
      district: district || 'Guntur',
      state: 'Andhra Pradesh',
      projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
      projectId: 'proj-nh48',
      currentStage: 'Compensation',
      extentAcquired: '1.25 Acres (0.505 Hectares)',
      checklist: {
        notificationIssued: true,
        notificationDate: '12-Mar-2025',
        awardDeclared: true,
        awardDate: '15-Aug-2025',
        compensationStatus: 'IN_PROGRESS',
        paymentInitiatedDate: '10-Feb-2026',
        assessedAmountInr: isOtpVerified ? 1850000 : undefined,
        rrEntitlementProcessing: true,
        rrStatusNote: 'Gram Sabha Allotment Roster Certified',
      },
      isOtpVerified,
      maskedAadhaar: isOtpVerified ? 'XXXX-XXXX-9912' : undefined,
      maskedMobile: this.maskMobile(mobileInput),
    };
  },

  // OTP Verification Simulation
  verifyOTP(mobile: string, otpInput: string): { success: boolean; maskedAadhaar: string; message: string } {
    if (otpInput === '123456' || otpInput.length === 6) {
      return {
        success: true,
        maskedAadhaar: 'XXXX-XXXX-9912',
        message: 'OTP Verified successfully. Authenticated Landowner Session active.',
      };
    }
    return {
      success: false,
      maskedAadhaar: '',
      message: 'Invalid OTP. Please enter 6-digit code (Use Demo OTP: 123456).',
    };
  },

  // Public Gazette Notices
  getPublicNotices(filters?: {
    state?: string;
    district?: string;
    noticeType?: string;
    query?: string;
  }): PublicNoticeItem[] {
    return SEED_PUBLIC_NOTICES.filter((not) => {
      if (filters?.state && filters.state !== 'ALL' && not.state !== filters.state) return false;
      if (filters?.district && filters.district !== 'ALL' && not.district !== filters.district) return false;
      if (filters?.noticeType && filters.noticeType !== 'ALL' && not.noticeType !== filters.noticeType) return false;
      if (filters?.query) {
        const q = filters.query.toLowerCase();
        const match =
          not.noticeNumber.toLowerCase().includes(q) ||
          not.projectName.toLowerCase().includes(q) ||
          not.villages.some((v) => v.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  },

  // Grievance Submission
  submitGrievance(payload: {
    name: string;
    mobile: string;
    email?: string;
    projectId?: string;
    village?: string;
    surveyNo?: string;
    category: GrievanceCategory;
    description: string;
    fileName?: string;
  }): PublicGrievanceRecord {
    const seq = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    const grievanceId = `GRV-${year}-${seq}`;

    const newRecord: PublicGrievanceRecord = {
      id: `grv-${Date.now()}`,
      grievanceId,
      name: payload.name,
      mobile: payload.mobile,
      email: payload.email,
      projectId: payload.projectId || 'proj-nh48',
      village: payload.village || 'Thullur',
      surveyNo: payload.surveyNo || '128/2A',
      category: payload.category,
      description: payload.description,
      documents: payload.fileName ? [{ name: payload.fileName, url: '#' }] : [],
      status: 'SUBMITTED',
      assignedToOfficer: 'Special Land Acquisition Officer (SLAO Guntur)',
      expectedResolutionDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      createdAt: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
      history: [
        {
          stage: 'Submitted',
          timestamp: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
          note: 'Grievance successfully registered via Citizen Public Transparency Portal.',
        },
      ],
    };

    SEED_GRIEVANCES[grievanceId] = newRecord;
    return newRecord;
  },

  // Grievance Tracking
  trackGrievance(query: string): PublicGrievanceRecord | null {
    const q = query.trim().toUpperCase();
    if (SEED_GRIEVANCES[q]) return SEED_GRIEVANCES[q];

    // Try finding by mobile or partial string
    const found = Object.values(SEED_GRIEVANCES).find(
      (g) => g.grievanceId === q || g.mobile.includes(q) || g.surveyNo?.toUpperCase().includes(q)
    );
    return found || null;
  },

  // Public Aggregate Dashboard Stats (Zero PII)
  getPublicDashboardStats(): PublicDashboardStats {
    return {
      totalProjectsNational: 148,
      totalAreaAcquiredHa: 45820,
      totalAreaNotifiedHa: 58400,
      totalCompensationDisbursedCr: 32450,
      totalFamiliesRehabilitated: 14280,
      stateBreakdown: [
        { state: 'Andhra Pradesh', projectsCount: 32, areaAcquiredHa: 12970, disbursedCr: 14500, progressPct: 88 },
        { state: 'Maharashtra', projectsCount: 45, areaAcquiredHa: 18600, disbursedCr: 22410, progressPct: 74 },
        { state: 'Karnataka', projectsCount: 38, areaAcquiredHa: 14250, disbursedCr: 15767, progressPct: 68 },
        { state: 'Tamil Nadu', projectsCount: 22, areaAcquiredHa: 8900, disbursedCr: 9800, progressPct: 82 },
        { state: 'Uttar Pradesh', projectsCount: 11, areaAcquiredHa: 4200, disbursedCr: 5100, progressPct: 91 },
      ],
      projectTypeBreakdown: [
        { type: 'Highway Corridors', percentage: 45, count: 66 },
        { type: 'Suburban Rail', percentage: 30, count: 44 },
        { type: 'Urban Metro', percentage: 15, count: 22 },
        { type: 'Irrigation & Canals', percentage: 10, count: 16 },
      ],
      yearlyTrends: [
        { year: 2022, hectaresAcquired: 6400, payoutCr: 4500 },
        { year: 2023, hectaresAcquired: 11200, payoutCr: 8200 },
        { year: 2024, hectaresAcquired: 14800, payoutCr: 10900 },
        { year: 2025, hectaresAcquired: 13420, payoutCr: 8850 },
      ],
    };
  },
};
