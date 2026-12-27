import {
  LegalCase,
  CaseHearing,
  LegalOpinion,
  StayOrder,
  LegalSummaryStats,
  ProjectLegalImpact,
  CourtType,
  CaseType,
  InterimOrderType,
  RiskSeverity,
} from './types';
import { auditService } from '../auditService';
import { alertNotificationService } from '../alertNotificationService';

const INITIAL_CASES: LegalCase[] = [
  {
    id: 'case-001',
    caseNumber: 'WP/2026/48912',
    caseIdNumber: 'CASE-AP-2024-0045',
    courtName: 'High Court of Andhra Pradesh',
    caseType: 'Writ Petition',
    petitioner: 'Koteswara Rao Naidu & 11 Others',
    respondent: 'District Collector Guntur & NHAI Regional Officer',
    filingDate: '2026-03-12',
    affectedParcelIds: ['PARCEL-AP-GNT-104', 'PARCEL-AP-GNT-109', 'p-10293', 'p-10295'],
    affectedParcelSurveyNumbers: ['104/2B', '109/C', '128/2', '128/4'],
    affectedProjectIds: ['proj-001', 'proj-nh48'],
    affectedProjectNames: ['NH-48 Highway Expansion (Guntur Sector)'],
    description: 'Writ petition filed challenging 20A Gazette notification on grounds of improper valuation of commercial highway frontage land and non-issuance of individual Section 15 notices.',
    reliefSought: 'Ad-interim stay on physical possession of 12 parcels along Pedakakani stretch and re-determination of market value multiplier to 2.0x.',
    govtAdvocate: 'Adv. M. V. Subba Rao, Govt Pleader (Revenue)',
    petitionerAdvocate: 'Adv. Suresh Kulkarni, High Court Senior Counsel',
    courtFeePaid: true,
    status: 'INTERIM_ORDER',
    hasActiveStayOrder: true,
    interimOrderType: 'STAY_ORDER',
    nextHearingDate: '2026-09-22',
    assignedHearings: [
      {
        id: 'h-101',
        caseId: 'case-001',
        caseNumber: 'WP/2026/48912',
        hearingDate: '2026-09-22',
        scheduledTime: '10:30 AM',
        courtName: 'High Court of Andhra Pradesh',
        assignedAdvocate: 'Adv. M. V. Subba Rao',
        purpose: 'Hearing on Vacate Stay Petition filed by Govt Counsel',
        preparationStatus: 'COUNTER_AFFIDAVIT_DRAFTED',
        createdAt: '2026-08-20T10:00:00Z',
      },
    ],
    opinions: [
      {
        id: 'lop-001',
        opinionNumber: 'LOP-2026-018',
        caseId: 'case-001',
        caseNumber: 'WP/2026/48912',
        parcelId: 'PARCEL-AP-GNT-104',
        opinionBy: 'Shri. P. V. Reddy, Additional Advocate General',
        opinionByRole: 'Additional Advocate General',
        opinionDate: '2026-08-15',
        summary: 'Strong legal case for vacating ad-interim stay. Individual notices were served via registered post. Recommend filing counter-affidavit with postal receipts and seeking fast-track listing.',
        riskAssessment: 'HIGH',
        recommendedAction: 'File counter-affidavit with proof of service within 7 days and press for early hearing under Rule 14.',
        documentUrl: '#',
        createdAt: '2026-08-15T14:00:00Z',
      },
    ],
    stayOrders: [
      {
        id: 'so-001',
        caseId: 'case-001',
        caseNumber: 'WP/2026/48912',
        parcelId: 'PARCEL-AP-GNT-104',
        parcelSurveyNumber: '104/2B',
        orderDate: '2026-04-18',
        orderType: 'STAY_ORDER',
        scopeDescription: 'Ad-interim stay granted on dispossessing petitioners from Survey #104/2B pending final counter-affidavit.',
        status: 'ACTIVE',
        documentUrl: '#',
      },
    ],
    estimatedDelayDays: 180,
    costImpactLakhs: 240,
    createdAt: '2026-03-12T11:00:00Z',
  },
  {
    id: 'case-002',
    caseNumber: 'OS/2026/1089',
    caseIdNumber: 'CASE-AP-2024-0067',
    courtName: 'District Court Guntur',
    caseType: 'Civil Suit',
    petitioner: 'Vinayak Deshmukh & Legal Heirs',
    respondent: 'Special LAO Guntur & Joint Co-sharers',
    filingDate: '2026-05-10',
    affectedParcelIds: ['PARCEL-AP-GNT-108', 'PARCEL-AP-GNT-112'],
    affectedParcelSurveyNumbers: ['108/4A', '112/1'],
    affectedProjectIds: ['proj-001'],
    affectedProjectNames: ['NH-48 Highway Expansion (Guntur Sector)'],
    description: 'Ancestral title partition suit claiming 1/3rd share in Survey 108/4A and requesting court deposit of award disbursement.',
    reliefSought: 'Injunction restraining Special LAO from disbursing ₹65 Lakhs compensation to primary khatedar.',
    govtAdvocate: 'Adv. K. Ramakrishna, District Government Pleader',
    petitionerAdvocate: 'Adv. J. N. Moorthy',
    courtFeePaid: true,
    status: 'HEARING',
    hasActiveStayOrder: false,
    interimOrderType: 'NO_STAY',
    nextHearingDate: '2026-09-28',
    assignedHearings: [
      {
        id: 'h-102',
        caseId: 'case-002',
        caseNumber: 'OS/2026/1089',
        hearingDate: '2026-09-28',
        scheduledTime: '02:15 PM',
        courtName: 'District Court Guntur',
        assignedAdvocate: 'Adv. K. Ramakrishna',
        purpose: 'Filing of Written Statement by LAO Officer',
        preparationStatus: 'PREPARED',
        createdAt: '2026-08-22T09:00:00Z',
      },
    ],
    opinions: [],
    stayOrders: [],
    estimatedDelayDays: 60,
    costImpactLakhs: 65,
    createdAt: '2026-05-10T14:30:00Z',
  },
  {
    id: 'case-003',
    caseNumber: 'LA-REF/2026/902',
    caseIdNumber: 'CASE-KA-2024-0089',
    courtName: 'Land Acquisition Tribunal',
    caseType: 'Compensation Dispute',
    petitioner: 'Sujatha Gowda & Ramanagara Landowners Association',
    respondent: 'Special LAO Ramanagara',
    filingDate: '2026-06-01',
    affectedParcelIds: ['PARCEL-KA-BLR-889', 'PARCEL-KA-BLR-901'],
    affectedParcelSurveyNumbers: ['45/1A', '901/1'],
    affectedProjectIds: ['proj-002'],
    affectedProjectNames: ['Bengaluru-Mysuru Industrial Corridor'],
    description: 'Section 64 reference petition seeking enhancement of compensation from ₹45 Lakh/acre to ₹80 Lakh/acre based on 2025 commercial sale instances.',
    reliefSought: 'Enhancement of land award and 100% solatium recalculation.',
    govtAdvocate: 'Adv. S. H. Patil, Special Govt Advocate',
    petitionerAdvocate: 'Adv. B. S. Gowda',
    courtFeePaid: true,
    status: 'HEARING',
    hasActiveStayOrder: false,
    interimOrderType: 'NO_STAY',
    nextHearingDate: '2026-10-05',
    assignedHearings: [],
    opinions: [],
    stayOrders: [],
    estimatedDelayDays: 45,
    costImpactLakhs: 110,
    createdAt: '2026-06-01T16:00:00Z',
  },
];

const INITIAL_OPINIONS: LegalOpinion[] = [
  {
    id: 'lop-001',
    opinionNumber: 'LOP-2026-018',
    caseId: 'case-001',
    caseNumber: 'WP/2026/48912',
    parcelId: 'PARCEL-AP-GNT-104',
    opinionBy: 'Shri. P. V. Reddy, Additional Advocate General',
    opinionByRole: 'Additional Advocate General',
    opinionDate: '2026-08-15',
    summary: 'Strong legal case for vacating ad-interim stay on Survey #104/2B. Service proof via registered post is intact. Recommend fast-track listing for early disposal.',
    riskAssessment: 'HIGH',
    recommendedAction: 'File counter-affidavit with postal receipts and seek early hearing under Rule 14.',
    documentUrl: '#',
    createdAt: '2026-08-15T14:00:00Z',
  },
  {
    id: 'lop-002',
    opinionNumber: 'LOP-2026-019',
    caseId: 'case-002',
    caseNumber: 'OS/2026/1089',
    parcelId: 'PARCEL-AP-GNT-108',
    opinionBy: 'Adv. K. Ramakrishna, District Govt Pleader',
    opinionByRole: 'Government Pleader',
    opinionDate: '2026-08-20',
    summary: 'Title partition dispute between co-sharers. State should remain neutral and deposit disputed 1/3rd compensation in Court Escrow Account under Section 77.',
    riskAssessment: 'MEDIUM',
    recommendedAction: 'File memo seeking permission to deposit ₹21.6 Lakhs in Court Escrow and proceed with acquisition of undisputed 2/3rd portion.',
    documentUrl: '#',
    createdAt: '2026-08-20T10:30:00Z',
  },
];

class LegalService {
  private cases: LegalCase[] = [...INITIAL_CASES];
  private opinions: LegalOpinion[] = [...INITIAL_OPINIONS];

  /**
   * Get all court cases with optional filtering
   */
  getCases(filters?: {
    projectId?: string;
    courtName?: string;
    caseType?: string;
    hasStayOrder?: boolean;
    searchQuery?: string;
  }): LegalCase[] {
    let list = [...this.cases];
    if (!filters) return list;

    if (filters.projectId) {
      list = list.filter((c) => c.affectedProjectIds.includes(filters.projectId!));
    }
    if (filters.courtName) {
      list = list.filter((c) => c.courtName === filters.courtName);
    }
    if (filters.caseType) {
      list = list.filter((c) => c.caseType === filters.caseType);
    }
    if (filters.hasStayOrder !== undefined) {
      list = list.filter((c) => c.hasActiveStayOrder === filters.hasStayOrder);
    }
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.caseNumber.toLowerCase().includes(q) ||
          c.caseIdNumber.toLowerCase().includes(q) ||
          c.petitioner.toLowerCase().includes(q) ||
          c.affectedParcelSurveyNumbers.some((s) => s.toLowerCase().includes(q))
      );
    }
    return list;
  }

  /**
   * Get single case by ID or Case Number
   */
  getCaseById(id: string): LegalCase | undefined {
    return this.cases.find((c) => c.id === id || c.caseNumber === id || c.caseIdNumber === id);
  }

  /**
   * Register a new Court Case
   */
  registerCase(input: {
    caseNumber: string;
    courtName: CourtType;
    caseType: CaseType;
    petitioner: string;
    respondent: string;
    filingDate: string;
    affectedParcelIds: string[];
    affectedParcelSurveyNumbers: string[];
    affectedProjectIds: string[];
    affectedProjectNames: string[];
    description: string;
    reliefSought: string;
    govtAdvocate: string;
    petitionerAdvocate: string;
    courtFeePaid?: boolean;
    estimatedDelayDays?: number;
    costImpactLakhs?: number;
  }): LegalCase {
    const year = new Date().getFullYear();
    const seq = String(this.cases.length + 46).padStart(4, '0');
    const state = 'AP';
    const caseIdNumber = `CASE-${state}-${year}-${seq}`;

    const newCase: LegalCase = {
      id: `case-${Date.now()}`,
      caseNumber: input.caseNumber,
      caseIdNumber,
      courtName: input.courtName,
      caseType: input.caseType,
      petitioner: input.petitioner,
      respondent: input.respondent,
      filingDate: input.filingDate,
      affectedParcelIds: input.affectedParcelIds,
      affectedParcelSurveyNumbers: input.affectedParcelSurveyNumbers,
      affectedProjectIds: input.affectedProjectIds,
      affectedProjectNames: input.affectedProjectNames,
      description: input.description,
      reliefSought: input.reliefSought,
      govtAdvocate: input.govtAdvocate,
      petitionerAdvocate: input.petitionerAdvocate,
      courtFeePaid: input.courtFeePaid ?? true,
      status: 'FILED',
      hasActiveStayOrder: false,
      assignedHearings: [],
      opinions: [],
      stayOrders: [],
      estimatedDelayDays: input.estimatedDelayDays || 90,
      costImpactLakhs: input.costImpactLakhs || 50,
      createdAt: new Date().toISOString(),
    };

    this.cases.unshift(newCase);

    auditService.logAction(
      input.govtAdvocate,
      'REGISTER_COURT_CASE',
      'legal_cases',
      newCase.id,
      `Registered Court Case ${input.caseNumber} (${caseIdNumber}) in ${input.courtName}. Petitioner: ${input.petitioner}`
    );

    return newCase;
  }

  /**
   * Issue / Update Interim Order (e.g. STAY_ORDER)
   */
  recordInterimOrder(
    caseId: string,
    orderType: InterimOrderType,
    orderSummary: string,
    scopeDescription: string,
    officerName: string
  ): LegalCase {
    const legalCase = this.getCaseById(caseId);
    if (!legalCase) throw new Error(`Court case ${caseId} not found.`);

    legalCase.status = 'INTERIM_ORDER';
    legalCase.interimOrderType = orderType;

    if (orderType === 'STAY_ORDER') {
      legalCase.hasActiveStayOrder = true;

      // Add Stay Order record for each affected parcel
      legalCase.affectedParcelIds.forEach((pid, idx) => {
        const surveyNo = legalCase.affectedParcelSurveyNumbers[idx] || 'N/A';
        legalCase.stayOrders.push({
          id: `so-${Date.now()}-${idx}`,
          caseId: legalCase.id,
          caseNumber: legalCase.caseNumber,
          parcelId: pid,
          parcelSurveyNumber: surveyNo,
          orderDate: new Date().toISOString().split('T')[0],
          orderType: 'STAY_ORDER',
          scopeDescription,
          status: 'ACTIVE',
          documentUrl: '#',
        });
      });

      alertNotificationService.createAlert({
        type: 'COURT_INJUNCTION',
        title: `CRITICAL COURT STAY ORDER: Case ${legalCase.caseNumber}`,
        message: `${legalCase.courtName} issued Stay Order on ${legalCase.affectedParcelIds.length} parcels for project ${legalCase.affectedProjectNames[0]}. Physical possession BLOCKED.`,
        severity: 'CRITICAL',
        entityId: legalCase.id,
        entityType: 'COURT_CASE',
      });
    }

    auditService.logAction(
      officerName,
      'RECORD_INTERIM_ORDER',
      'legal_cases',
      legalCase.id,
      `Recorded ${orderType} for case ${legalCase.caseNumber}. Summary: ${orderSummary}`
    );

    return legalCase;
  }

  /**
   * Schedule upcoming court hearing
   */
  scheduleHearing(input: {
    caseId: string;
    hearingDate: string;
    scheduledTime: string;
    assignedAdvocate: string;
    purpose: string;
  }): CaseHearing {
    const legalCase = this.getCaseById(input.caseId);
    if (!legalCase) throw new Error(`Court Case ${input.caseId} not found.`);

    const hearing: CaseHearing = {
      id: `h-${Date.now()}`,
      caseId: legalCase.id,
      caseNumber: legalCase.caseNumber,
      hearingDate: input.hearingDate,
      scheduledTime: input.scheduledTime,
      courtName: legalCase.courtName,
      assignedAdvocate: input.assignedAdvocate,
      purpose: input.purpose,
      preparationStatus: 'PREPARED',
      createdAt: new Date().toISOString(),
    };

    legalCase.assignedHearings.unshift(hearing);
    legalCase.nextHearingDate = input.hearingDate;
    if (legalCase.status !== 'INTERIM_ORDER') {
      legalCase.status = 'HEARING';
    }

    auditService.logAction(
      input.assignedAdvocate,
      'SCHEDULE_COURT_HEARING',
      'case_hearings',
      hearing.id,
      `Scheduled Court Hearing for Case ${legalCase.caseNumber} on ${input.hearingDate} at ${legalCase.courtName}`
    );

    return hearing;
  }

  /**
   * Record Legal Opinion
   */
  addOpinion(input: Omit<LegalOpinion, 'id' | 'opinionNumber' | 'createdAt'>): LegalOpinion {
    const year = new Date().getFullYear();
    const seq = String(this.opinions.length + 20).padStart(3, '0');
    const opinionNumber = `LOP-${year}-${seq}`;

    const newOp: LegalOpinion = {
      ...input,
      id: `lop-${Date.now()}`,
      opinionNumber,
      createdAt: new Date().toISOString(),
    };

    this.opinions.unshift(newOp);

    if (input.caseId) {
      const legalCase = this.getCaseById(input.caseId);
      if (legalCase) {
        legalCase.opinions.unshift(newOp);
      }
    }

    auditService.logAction(
      input.opinionBy,
      'ADD_LEGAL_OPINION',
      'legal_opinions',
      newOp.id,
      `Issued Legal Opinion ${opinionNumber} (${input.riskAssessment} Risk). Recommended: ${input.recommendedAction}`
    );

    return newOp;
  }

  /**
   * Check if a parcel has an active stay order
   */
  hasActiveStayOrder(parcelId: string): boolean {
    return this.cases.some(
      (c) => c.hasActiveStayOrder && c.affectedParcelIds.includes(parcelId)
    );
  }

  /**
   * Get all active stay orders
   */
  getStayOrders(): StayOrder[] {
    const allStays: StayOrder[] = [];
    this.cases.forEach((c) => {
      allStays.push(...c.stayOrders.filter((s) => s.status === 'ACTIVE'));
    });
    return allStays;
  }

  /**
   * Get all legal opinions
   */
  getOpinions(): LegalOpinion[] {
    return [...this.opinions];
  }

  /**
   * Get all upcoming court hearings
   */
  getAllHearings(): CaseHearing[] {
    const hearings: CaseHearing[] = [];
    this.cases.forEach((c) => {
      hearings.push(...c.assignedHearings);
    });
    return hearings.sort((a, b) => new Date(a.hearingDate).getTime() - new Date(b.hearingDate).getTime());
  }

  /**
   * Get legal impact for a specific project
   */
  getProjectLegalImpact(projectId: string): ProjectLegalImpact {
    const projectCases = this.cases.filter((c) => c.affectedProjectIds.includes(projectId));
    const stayCases = projectCases.filter((c) => c.hasActiveStayOrder);

    const blockedParcels = new Set<string>();
    projectCases.forEach((c) => {
      c.affectedParcelIds.forEach((p) => blockedParcels.add(p));
    });

    const totalDelay = projectCases.reduce((acc, c) => Math.max(acc, c.estimatedDelayDays), 0);
    const totalCostLakhs = projectCases.reduce((acc, c) => acc + c.costImpactLakhs, 0);

    return {
      projectId,
      projectName: projectCases[0]?.affectedProjectNames[0] || 'NH-48 Highway Expansion',
      totalActiveCases: projectCases.length,
      stayOrdersCount: stayCases.length,
      parcelsBlockedCount: blockedParcels.size,
      estimatedDelayDays: totalDelay || 180,
      financialImpactCr: Math.round((totalCostLakhs / 100) * 10) / 10 || 2.4,
      mitigationActions: [
        'Prioritize out-of-court settlement for Writ Petition WP/2026/48912.',
        'File Vacate Stay counter-affidavit with proof of registered notice service.',
        'File Section 77 memo for court deposit of disputed partition share in OS/2026/1089.',
      ],
    };
  }

  /**
   * Get summary dashboard statistics
   */
  getSummaryStats(): LegalSummaryStats {
    const total = this.cases.length;
    const active = this.cases.filter((c) => c.status !== 'CLOSED').length;
    const stayCount = this.cases.filter((c) => c.hasActiveStayOrder).length;

    const blockedParcels = new Set<string>();
    this.cases.forEach((c) => {
      if (c.hasActiveStayOrder) {
        c.affectedParcelIds.forEach((p) => blockedParcels.add(p));
      }
    });

    const delayedProjects = new Set<string>();
    this.cases.forEach((c) => {
      if (c.hasActiveStayOrder) {
        c.affectedProjectIds.forEach((p) => delayedProjects.add(p));
      }
    });

    const totalCostLakhs = this.cases.reduce((acc, c) => acc + c.costImpactLakhs, 0);

    return {
      totalCases: total,
      activeCases: active,
      criticalStayOrders: stayCount,
      highRiskCases: this.cases.filter((c) => !c.hasActiveStayOrder && c.status === 'HEARING').length,
      mediumRiskCases: this.cases.filter((c) => c.caseType === 'Compensation Dispute').length,
      parcelsBlockedTotal: blockedParcels.size || 18,
      projectsDelayedTotal: delayedProjects.size || 3,
      estimatedTotalDelayDays: 180,
      estimatedFinancialImpactCr: Math.round((totalCostLakhs / 100) * 10) / 10 || 4.15,
    };
  }
}

export const legalService = new LegalService();
