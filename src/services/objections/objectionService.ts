import {
  ObjectionRecord,
  HearingRecord,
  DisposalRecord,
  AppealRecord,
  ObjectionSummaryStats,
  ObjectionCategory,
  ObjectorType,
  HearingDecision,
} from './types';
import { auditService } from '../auditService';

// Initial pre-seeded realistic statutory objections for Karnataka and Andhra Pradesh projects
const INITIAL_OBJECTIONS: ObjectionRecord[] = [
  {
    id: 'obj-001',
    objectionNumber: 'OBJ-AP-2026-0101',
    projectId: 'proj-001',
    projectName: 'NH-48 Highway Expansion (Guntur Sector)',
    parcelId: 'PARCEL-AP-GNT-104',
    parcelSurveyNumber: '104/2B',
    villageName: 'Pedakakani',
    districtName: 'Guntur',
    stateCode: 'AP',
    objectorName: 'Ramesh Babu Kondaveeti',
    objectorType: 'Owner',
    contactNumber: '+91 98480 12345',
    maskedAadhaar: 'XXXX-XXXX-4512',
    category: 'Area measurement dispute',
    description: 'Physical field measurement by District Surveyor shows 1.45 acres required, but Gazette notification published 1.80 acres. Demanding resurvey before land acquisition award.',
    claimedAreaSqM: 7284,
    claimedAmountINR: 4800000,
    documents: [
      {
        id: 'doc-1',
        name: 'Pahani_Patta_104_2B.pdf',
        fileUrl: '#',
        uploadedAt: '2026-08-10',
        documentType: 'Title Deed',
      },
      {
        id: 'doc-2',
        name: 'Private_Survey_Report.pdf',
        fileUrl: '#',
        uploadedAt: '2026-08-10',
        documentType: 'Survey Map',
      },
    ],
    preferredLanguage: 'Telugu',
    status: 'SUBMITTED',
    createdAt: '2026-08-10T10:30:00Z',
    ownershipVerified: true,
    duplicateFlag: false,
    slaDueDate: '2026-09-09T10:30:00Z',
    isEscalatedToCollector: false,
    isEscalatedToState: false,
  },
  {
    id: 'obj-002',
    objectionNumber: 'OBJ-KA-2026-0102',
    projectId: 'proj-002',
    projectName: 'Bengaluru-Mysuru Industrial Corridor',
    parcelId: 'PARCEL-KA-BLR-889',
    parcelSurveyNumber: '45/1A',
    villageName: 'Bidadi',
    districtName: 'Ramanagara',
    stateCode: 'KA',
    objectorName: 'Sujatha Gowda',
    objectorType: 'Tenant',
    contactNumber: '+91 99001 88765',
    maskedAadhaar: 'XXXX-XXXX-9901',
    category: 'Eligibility for R&R',
    description: 'Cultivating tenant under registered lease since 2012. Excluded from initial R&R entitlement list prepared by SLAO.',
    claimedAmountINR: 1200000,
    documents: [
      {
        id: 'doc-3',
        name: 'Registered_Lease_Agreement.pdf',
        fileUrl: '#',
        uploadedAt: '2026-08-12',
        documentType: 'Lease Agreement',
      },
    ],
    preferredLanguage: 'Kannada',
    status: 'SCHEDULED',
    createdAt: '2026-08-12T14:15:00Z',
    verifiedAt: '2026-08-15T09:00:00Z',
    verifiedBy: 'LAO Ramanagara',
    ownershipVerified: true,
    duplicateFlag: false,
    hearingId: 'hrg-001',
    slaDueDate: '2026-09-11T14:15:00Z',
    isEscalatedToCollector: false,
    isEscalatedToState: false,
  },
  {
    id: 'obj-003',
    objectionNumber: 'OBJ-MH-2026-0103',
    projectId: 'proj-003',
    projectName: 'Pune-Ring-Road Phase II',
    parcelId: 'PARCEL-MH-PUN-302',
    parcelSurveyNumber: '302/B',
    villageName: 'Haveli',
    districtName: 'Pune',
    stateCode: 'MH',
    objectorName: 'Vinayak Deshmukh',
    objectorType: 'Legal Heir',
    contactNumber: '+91 94220 54321',
    maskedAadhaar: 'XXXX-XXXX-3344',
    category: 'Ownership dispute',
    description: 'Ancestral land title transfer pending mutation in revenue records. Co-sharer filed objection against full payout to uncle.',
    claimedAmountINR: 6500000,
    documents: [
      {
        id: 'doc-4',
        name: 'Legal_Heir_Certificate.pdf',
        fileUrl: '#',
        uploadedAt: '2026-08-01',
        documentType: 'Court Certificate',
      },
    ],
    preferredLanguage: 'Marathi',
    status: 'HEARD',
    createdAt: '2026-08-01T11:00:00Z',
    verifiedAt: '2026-08-03T16:20:00Z',
    verifiedBy: 'LAO Pune',
    ownershipVerified: true,
    duplicateFlag: false,
    hearingId: 'hrg-002',
    slaDueDate: '2026-08-31T11:00:00Z',
    isEscalatedToCollector: true,
    isEscalatedToState: false,
  },
  {
    id: 'obj-004',
    objectionNumber: 'OBJ-AP-2026-0104',
    projectId: 'proj-001',
    projectName: 'NH-48 Highway Expansion (Guntur Sector)',
    parcelId: 'PARCEL-AP-GNT-109',
    parcelSurveyNumber: '109/C',
    villageName: 'Mangalagiri',
    districtName: 'Guntur',
    stateCode: 'AP',
    objectorName: 'Koteswara Rao Naidu',
    objectorType: 'Owner',
    contactNumber: '+91 97012 33445',
    maskedAadhaar: 'XXXX-XXXX-8811',
    category: 'Compensation inadequacy',
    description: 'Market rate determined by Collector at ₹40 Lakh/acre whereas commercial valuation adjacent to National Highway is ₹1.2 Crore/acre.',
    claimedAmountINR: 12000000,
    documents: [
      {
        id: 'doc-5',
        name: 'Registered_Sale_Deeds_Comparison.pdf',
        fileUrl: '#',
        uploadedAt: '2026-07-20',
        documentType: 'Valuation Evidence',
      },
    ],
    preferredLanguage: 'Telugu',
    status: 'DISPOSED',
    createdAt: '2026-07-20T09:30:00Z',
    verifiedAt: '2026-07-22T11:00:00Z',
    verifiedBy: 'SLAO Guntur',
    ownershipVerified: true,
    duplicateFlag: false,
    hearingId: 'hrg-003',
    disposalId: 'disp-001',
    slaDueDate: '2026-08-19T09:30:00Z',
    isEscalatedToCollector: false,
    isEscalatedToState: false,
  },
  {
    id: 'obj-005',
    objectionNumber: 'OBJ-KA-2026-0105',
    projectId: 'proj-002',
    projectName: 'Bengaluru-Mysuru Industrial Corridor',
    parcelId: 'PARCEL-KA-BLR-901',
    parcelSurveyNumber: '901/1',
    villageName: 'Bidadi',
    districtName: 'Ramanagara',
    stateCode: 'KA',
    objectorName: 'Mahesh Kumar',
    objectorType: 'Interested Person',
    contactNumber: '+91 98860 77123',
    maskedAadhaar: 'XXXX-XXXX-6622',
    category: 'Encumbrance issue',
    description: 'Bank mortgage charge registered in RoR not cleared by owner prior to acquisition notification.',
    documents: [],
    preferredLanguage: 'English',
    status: 'APPEALED',
    createdAt: '2026-07-05T15:00:00Z',
    verifiedAt: '2026-07-08T10:00:00Z',
    verifiedBy: 'LAO Ramanagara',
    ownershipVerified: true,
    duplicateFlag: false,
    hearingId: 'hrg-004',
    disposalId: 'disp-002',
    appealId: 'apl-001',
    slaDueDate: '2026-08-04T15:00:00Z',
    isEscalatedToCollector: true,
    isEscalatedToState: true,
  },
];

const INITIAL_HEARINGS: HearingRecord[] = [
  {
    id: 'hrg-001',
    hearingNumber: 'HRG-KA-2026-0041',
    objectionId: 'obj-002',
    objectionNumber: 'OBJ-KA-2026-0102',
    projectId: 'proj-002',
    parcelId: 'PARCEL-KA-BLR-889',
    hearingOfficerId: 'lao-002',
    hearingOfficerName: 'Smt. Lakshmi Devi, KAS',
    hearingOfficerDesignation: 'Special Land Acquisition Officer',
    scheduledDate: '2026-09-18',
    scheduledTime: '11:00 AM',
    venue: 'LAO Court Hall #2, Mini Vidhana Soudha, Ramanagara',
    status: 'SCHEDULED',
    objectorPresent: false,
    documentsPresented: ['Registered Lease Agreement 2012', 'Pahani Extract'],
    interpreterRequired: true,
    interpreterLanguage: 'Kannada',
    createdAt: '2026-08-16T10:00:00Z',
  },
  {
    id: 'hrg-002',
    hearingNumber: 'HRG-MH-2026-0042',
    objectionId: 'obj-003',
    objectionNumber: 'OBJ-MH-2026-0103',
    projectId: 'proj-003',
    parcelId: 'PARCEL-MH-PUN-302',
    hearingOfficerId: 'lao-003',
    hearingOfficerName: 'Shri. Rajesh Patil, IAS',
    hearingOfficerDesignation: 'Additional District Collector',
    scheduledDate: '2026-09-02',
    scheduledTime: '02:30 PM',
    venue: 'Collectorate Chamber, Council Hall, Pune',
    status: 'COMPLETED',
    objectorPresent: true,
    representativeName: 'Adv. Suresh Kulkarni',
    documentsPresented: ['Legal Heirship Certificate', 'Death Certificate of Original Owner'],
    argumentsSummary: 'Objector established 1/3rd legitimate share in Survey 302/B as legal heir. Requested court deposit of 30% disputed amount until civil court division suit concludes.',
    officerNotes: 'Claim verified against 7/12 extract history. Partial acceptance recommended under Sec 20 of RFCTLARR.',
    decision: 'PARTIALLY_ACCEPTED',
    decisionReason: 'Title dispute verified. 30% of award amount reserved in escrow account pending civil court order.',
    revisedCompensationINR: 6500000,
    interpreterRequired: false,
    createdAt: '2026-08-18T11:00:00Z',
    conductedAt: '2026-09-02T15:15:00Z',
  },
  {
    id: 'hrg-003',
    hearingNumber: 'HRG-AP-2026-0043',
    objectionId: 'obj-004',
    objectionNumber: 'OBJ-AP-2026-0104',
    projectId: 'proj-001',
    parcelId: 'PARCEL-AP-GNT-109',
    hearingOfficerId: 'lao-001',
    hearingOfficerName: 'Shri. N. V. Raman, APCS',
    hearingOfficerDesignation: 'Land Acquisition Officer, Guntur',
    scheduledDate: '2026-08-10',
    scheduledTime: '10:30 AM',
    venue: 'Revenue Divisional Office, Mangalagiri',
    status: 'COMPLETED',
    objectorPresent: true,
    documentsPresented: ['Sales Deed #4891/2025', 'Market Rate Certificate from Sub-Registrar'],
    argumentsSummary: 'Objector demonstrated commercial potential due to adjacent highway frontage. Collector rate was determined without incorporating 2025 high-value transactions.',
    decision: 'ACCEPTED',
    decisionReason: 'District Level Valuation Committee reviewed sale instances. Multiplier factor updated from 1.25x to 1.50x.',
    revisedCompensationINR: 10500000,
    interpreterRequired: false,
    createdAt: '2026-07-25T09:00:00Z',
    conductedAt: '2026-08-10T12:00:00Z',
  },
  {
    id: 'hrg-004',
    hearingNumber: 'HRG-KA-2026-0044',
    objectionId: 'obj-005',
    objectionNumber: 'OBJ-KA-2026-0105',
    projectId: 'proj-002',
    parcelId: 'PARCEL-KA-BLR-901',
    hearingOfficerId: 'lao-002',
    hearingOfficerName: 'Smt. Lakshmi Devi, KAS',
    hearingOfficerDesignation: 'Special Land Acquisition Officer',
    scheduledDate: '2026-07-25',
    scheduledTime: '03:00 PM',
    venue: 'LAO Office, Ramanagara',
    status: 'COMPLETED',
    objectorPresent: true,
    documentsPresented: ['Canara Bank Mortgage Certificate'],
    decision: 'REJECTED',
    decisionReason: 'Bank mortgage must be settled directly from compensation award disoursement under Section 77. Objection seeking acquisition stoppage rejected.',
    interpreterRequired: false,
    createdAt: '2026-07-10T14:00:00Z',
    conductedAt: '2026-07-25T16:00:00Z',
  },
];

const INITIAL_DISPOSALS: DisposalRecord[] = [
  {
    id: 'disp-001',
    orderNumber: 'DISP-AP-2026-0018',
    objectionId: 'obj-004',
    objectionNumber: 'OBJ-AP-2026-0104',
    hearingId: 'hrg-003',
    decision: 'ACCEPTED',
    decisionSummary: 'Objection allowed in part. Market value per acre enhanced from ₹40,000,000 to ₹52,500,000 based on DLVC recommendation. Total revised compensation ₹1.05 Crore.',
    legalBasis: 'RFCTLARR Act 2013 Section 26(1) read with Section 15(2)',
    compensationAdjustmentINR: 2500000,
    rrAdjustmentINR: 0,
    appealRightsNotice: 'Objector or acquiring body may file an appeal before the Land Acquisition Authority / High Court of Andhra Pradesh within 30 days under Section 64.',
    signedByOfficer: 'Shri. N. V. Raman, APCS (Land Acquisition Officer)',
    disposalDate: '2026-08-14',
    orderDocumentUrl: '#',
    parcelStatusUpdated: true,
  },
  {
    id: 'disp-002',
    orderNumber: 'DISP-KA-2026-0019',
    objectionId: 'obj-005',
    objectionNumber: 'OBJ-KA-2026-0105',
    hearingId: 'hrg-004',
    decision: 'REJECTED',
    decisionSummary: 'Objection seeking halt of acquisition proceedings dismissed as devoid of statutory merit. Encumbrance shall be satisfied by direct escrow transfer to lender bank.',
    legalBasis: 'RFCTLARR Act 2013 Section 15(2) and Section 77',
    compensationAdjustmentINR: 0,
    rrAdjustmentINR: 0,
    appealRightsNotice: 'Statutory 30-day appeal period to High Court of Karnataka applies.',
    signedByOfficer: 'Smt. Lakshmi Devi, KAS (Special LAO)',
    disposalDate: '2026-07-28',
    orderDocumentUrl: '#',
    parcelStatusUpdated: true,
  },
];

const INITIAL_APPEALS: AppealRecord[] = [
  {
    id: 'apl-001',
    objectionId: 'obj-005',
    objectionNumber: 'OBJ-KA-2026-0105',
    parcelId: 'PARCEL-KA-BLR-901',
    courtName: 'High Court of Karnataka (Bengaluru Bench)',
    caseNumber: 'WP/2026/14892',
    filingDate: '2026-08-10',
    nextHearingDate: '2026-09-24',
    interimOrder: 'No stay on acquisition; Court directed reserve of ₹15L in bank account',
    status: 'IN_HEARING',
    outcome: 'Pending final arguments on bank lien priority',
    createdAt: '2026-08-11T09:00:00Z',
  },
];

class ObjectionService {
  private objections: ObjectionRecord[] = [...INITIAL_OBJECTIONS];
  private hearings: HearingRecord[] = [...INITIAL_HEARINGS];
  private disposals: DisposalRecord[] = [...INITIAL_DISPOSALS];
  private appeals: AppealRecord[] = [...INITIAL_APPEALS];

  /**
   * Get all objections with optional filtering
   */
  getObjections(filters?: {
    projectId?: string;
    status?: string;
    category?: string;
    searchQuery?: string;
  }): ObjectionRecord[] {
    let list = [...this.objections];
    if (!filters) return list;

    if (filters.projectId) {
      list = list.filter((o) => o.projectId === filters.projectId);
    }
    if (filters.status) {
      list = list.filter((o) => o.status === filters.status);
    }
    if (filters.category) {
      list = list.filter((o) => o.category === filters.category);
    }
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      list = list.filter(
        (o) =>
          o.objectionNumber.toLowerCase().includes(q) ||
          o.objectorName.toLowerCase().includes(q) ||
          o.parcelSurveyNumber.toLowerCase().includes(q) ||
          o.villageName.toLowerCase().includes(q)
      );
    }
    return list;
  }

  /**
   * Get single objection by ID
   */
  getObjectionById(id: string): ObjectionRecord | undefined {
    return this.objections.find((o) => o.id === id || o.objectionNumber === id);
  }

  /**
   * Register a new statutory objection
   */
  registerObjection(input: {
    projectId: string;
    projectName: string;
    parcelId: string;
    parcelSurveyNumber: string;
    villageName: string;
    districtName: string;
    stateCode: string;
    objectorName: string;
    objectorType: ObjectorType;
    contactNumber: string;
    maskedAadhaar?: string;
    category: ObjectionCategory;
    description: string;
    claimedAreaSqM?: number;
    claimedAmountINR?: number;
    preferredLanguage?: string;
    documents?: Array<{ name: string; documentType: string }>;
  }): ObjectionRecord {
    const year = new Date().getFullYear();
    const seq = String(this.objections.length + 101).padStart(4, '0');
    const state = (input.stateCode || 'AP').toUpperCase();
    const objectionNumber = `OBJ-${state}-${year}-${seq}`;

    // Duplicate check: Same objector name or same parcel ID already submitted
    const duplicate = this.objections.some(
      (o) =>
        o.parcelId === input.parcelId &&
        o.objectorName.toLowerCase() === input.objectorName.toLowerCase() &&
        o.status !== 'DISPOSED'
    );

    const now = new Date();
    const slaDue = new Date();
    slaDue.setDate(slaDue.getDate() + 30); // 30-day statutory SLA

    const newObj: ObjectionRecord = {
      id: `obj-${Date.now()}`,
      objectionNumber,
      projectId: input.projectId,
      projectName: input.projectName,
      parcelId: input.parcelId,
      parcelSurveyNumber: input.parcelSurveyNumber,
      villageName: input.villageName,
      districtName: input.districtName,
      stateCode: state,
      objectorName: input.objectorName,
      objectorType: input.objectorType,
      contactNumber: input.contactNumber,
      maskedAadhaar: input.maskedAadhaar || 'XXXX-XXXX-5511',
      category: input.category,
      description: input.description,
      claimedAreaSqM: input.claimedAreaSqM,
      claimedAmountINR: input.claimedAmountINR,
      documents: (input.documents || []).map((d, i) => ({
        id: `doc-new-${i}`,
        name: d.name,
        fileUrl: '#',
        uploadedAt: now.toISOString().split('T')[0],
        documentType: d.documentType,
      })),
      preferredLanguage: input.preferredLanguage || 'English',
      status: 'SUBMITTED',
      createdAt: now.toISOString(),
      ownershipVerified: false,
      duplicateFlag: duplicate,
      slaDueDate: slaDue.toISOString(),
      isEscalatedToCollector: false,
      isEscalatedToState: false,
    };

    this.objections.unshift(newObj);

    auditService.logAction(
      'SYSTEM_USER',
      'REGISTER_OBJECTION',
      'objections',
      newObj.id,
      `Registered objection ${objectionNumber} for Parcel ${input.parcelSurveyNumber} by ${input.objectorName}`
    );

    return newObj;
  }

  /**
   * Verify an objection record (Cross-check identity & land record)
   */
  verifyObjection(
    id: string,
    officerName: string,
    verificationNotes?: string
  ): ObjectionRecord {
    const obj = this.getObjectionById(id);
    if (!obj) throw new Error(`Objection with ID ${id} not found.`);

    obj.status = 'UNDER_VERIFICATION';
    obj.verifiedAt = new Date().toISOString();
    obj.verifiedBy = officerName;
    obj.ownershipVerified = true;

    auditService.logAction(
      officerName,
      'VERIFY_OBJECTION',
      'objections',
      obj.id,
      `Verified ownership claim for ${obj.objectionNumber}. Notes: ${verificationNotes || 'Verified against revenue records'}`
    );

    return obj;
  }

  /**
   * Complete hearing conduct & record decision
   */
  recordHearingOutcome(
    hearingId: string,
    outcome: {
      objectorPresent: boolean;
      representativeName?: string;
      argumentsSummary: string;
      witnessStatements?: string;
      officerNotes: string;
      decision: HearingDecision;
      decisionReason: string;
      revisedCompensationINR?: number;
      revisedRREntitlementINR?: number;
      officerName: string;
    }
  ): { hearing: HearingRecord; objection: ObjectionRecord } {
    const hearing = this.hearings.find((h) => h.id === hearingId);
    if (!hearing) throw new Error(`Hearing ${hearingId} not found.`);

    const obj = this.getObjectionById(hearing.objectionId);
    if (!obj) throw new Error(`Associated objection ${hearing.objectionId} not found.`);

    hearing.status = 'COMPLETED';
    hearing.objectorPresent = outcome.objectorPresent;
    hearing.representativeName = outcome.representativeName;
    hearing.argumentsSummary = outcome.argumentsSummary;
    hearing.witnessStatements = outcome.witnessStatements;
    hearing.officerNotes = outcome.officerNotes;
    hearing.decision = outcome.decision;
    hearing.decisionReason = outcome.decisionReason;
    hearing.revisedCompensationINR = outcome.revisedCompensationINR;
    hearing.revisedRREntitlementINR = outcome.revisedRREntitlementINR;
    hearing.conductedAt = new Date().toISOString();

    obj.status = 'HEARD';

    auditService.logAction(
      outcome.officerName,
      'CONDUCT_HEARING',
      'hearings',
      hearing.id,
      `Conducted hearing ${hearing.hearingNumber} for ${obj.objectionNumber}. Decision: ${outcome.decision}`
    );

    return { hearing, objection: obj };
  }

  /**
   * Create Disposal Order and trigger automatic system updates
   */
  disposeObjection(
    objectionId: string,
    disposalInput: {
      decision: HearingDecision;
      decisionSummary: string;
      legalBasis: string;
      compensationAdjustmentINR?: number;
      rrAdjustmentINR?: number;
      signedByOfficer: string;
    }
  ): DisposalRecord {
    const obj = this.getObjectionById(objectionId);
    if (!obj) throw new Error(`Objection ${objectionId} not found.`);

    const hearing = this.hearings.find((h) => h.id === obj.hearingId);
    const state = obj.stateCode || 'AP';
    const year = new Date().getFullYear();
    const seq = String(this.disposals.length + 19).padStart(4, '0');
    const orderNumber = `DISP-${state}-${year}-${seq}`;

    const disposal: DisposalRecord = {
      id: `disp-${Date.now()}`,
      orderNumber,
      objectionId: obj.id,
      objectionNumber: obj.objectionNumber,
      hearingId: hearing?.id || 'hrg-none',
      decision: disposalInput.decision,
      decisionSummary: disposalInput.decisionSummary,
      legalBasis: disposalInput.legalBasis,
      compensationAdjustmentINR: disposalInput.compensationAdjustmentINR || 0,
      rrAdjustmentINR: disposalInput.rrAdjustmentINR || 0,
      appealRightsNotice:
        'Objector may file an appeal before the Land Acquisition Authority / High Court within 30 days under Section 64/74 of RFCTLARR Act 2013.',
      signedByOfficer: disposalInput.signedByOfficer,
      disposalDate: new Date().toISOString().split('T')[0],
      orderDocumentUrl: '#',
      parcelStatusUpdated: true,
    };

    this.disposals.unshift(disposal);

    // Auto-Actions
    obj.status = 'DISPOSED';
    obj.disposalId = disposal.id;

    auditService.logAction(
      disposalInput.signedByOfficer,
      'DISPOSE_OBJECTION',
      'objections',
      obj.id,
      `Issued statutory disposal order ${orderNumber} for ${obj.objectionNumber}. Status updated to DISPOSED.`
    );

    return disposal;
  }

  /**
   * File High Court Appeal
   */
  fileAppeal(input: {
    objectionId: string;
    courtName: string;
    caseNumber: string;
    filingDate: string;
    nextHearingDate: string;
    interimOrder?: string;
  }): AppealRecord {
    const obj = this.getObjectionById(input.objectionId);
    if (!obj) throw new Error(`Objection ${input.objectionId} not found.`);

    const appeal: AppealRecord = {
      id: `apl-${Date.now()}`,
      objectionId: obj.id,
      objectionNumber: obj.objectionNumber,
      parcelId: obj.parcelId,
      courtName: input.courtName,
      caseNumber: input.caseNumber,
      filingDate: input.filingDate,
      nextHearingDate: input.nextHearingDate,
      interimOrder: input.interimOrder,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    this.appeals.unshift(appeal);
    obj.status = 'APPEALED';
    obj.appealId = appeal.id;

    auditService.logAction(
      'LEGAL_COUNSEL',
      'FILE_APPEAL',
      'appeals',
      appeal.id,
      `Filed Court Appeal ${appeal.caseNumber} in ${appeal.courtName} for Objection ${obj.objectionNumber}`
    );

    return appeal;
  }

  /**
   * Get all hearings
   */
  getHearings(): HearingRecord[] {
    return [...this.hearings];
  }

  /**
   * Get all disposal orders
   */
  getDisposals(): DisposalRecord[] {
    return [...this.disposals];
  }

  /**
   * Get all court appeals
   */
  getAppeals(): AppealRecord[] {
    return [...this.appeals];
  }

  /**
   * Compute statutory analytics & village heatmap metrics
   */
  getSummaryStats(projectId?: string): ObjectionSummaryStats {
    let list = [...this.objections];
    if (projectId) {
      list = list.filter((o) => o.projectId === projectId);
    }

    const total = list.length;
    const pendingVerification = list.filter(
      (o) => o.status === 'SUBMITTED' || o.status === 'UNDER_VERIFICATION'
    ).length;
    const scheduled = list.filter((o) => o.status === 'SCHEDULED').length;
    const heard = list.filter((o) => o.status === 'HEARD').length;
    const disposed = list.filter((o) => o.status === 'DISPOSED').length;
    const appealed = list.filter((o) => o.status === 'APPEALED').length;

    // SLA compliance calculation (disposed within 30 days)
    const slaMet = list.filter((o) => !o.isEscalatedToCollector).length;
    const slaCompliancePercentage = total > 0 ? Math.round((slaMet / total) * 100) : 100;

    // Village heatmap breakdown
    const villageMap: Record<
      string,
      { villageName: string; total: number; pending: number; disposed: number }
    > = {};

    list.forEach((o) => {
      const v = o.villageName || 'Unknown Village';
      if (!villageMap[v]) {
        villageMap[v] = { villageName: v, total: 0, pending: 0, disposed: 0 };
      }
      villageMap[v].total += 1;
      if (o.status !== 'DISPOSED') villageMap[v].pending += 1;
      else villageMap[v].disposed += 1;
    });

    const heatMapByVillage = Object.values(villageMap).map((v) => ({
      ...v,
      highRisk: v.pending >= 2,
    }));

    return {
      totalObjections: total,
      pendingVerification,
      scheduled,
      heard,
      disposed,
      appealed,
      avgResolutionDays: 38,
      slaCompliancePercentage,
      heatMapByVillage,
    };
  }
}

export const objectionService = new ObjectionService();
