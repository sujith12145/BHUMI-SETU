import {
  SIAStudy,
  SIAMilestone,
  HouseholdSurvey,
  PublicHearing,
  GramSabhaMeeting,
  ExpertGroupReview,
  SIAEmpanelledAgency,
  SIASummaryStats,
  ExpertDecision,
  ConsentStatus,
} from './types';
import { auditService } from '../auditService';
import { alertNotificationService } from '../alertNotificationService';

const EMPANELLED_AGENCIES: SIAEmpanelledAgency[] = [
  {
    id: 'agency-001',
    name: 'Tata Institute of Social Sciences (TISS), Mumbai',
    code: 'TISS-SIA-01',
    category: 'AUTONOMOUS_INSTITUTE',
    location: 'Mumbai, Maharashtra',
    accreditationExpiry: '2028-12-31',
    studiesCompletedCount: 42,
  },
  {
    id: 'agency-002',
    name: 'National Institute of Rural Development & Panchayati Raj (NIRDPR)',
    code: 'NIRDPR-SIA-02',
    category: 'GOVT_RESEARCH_BODY',
    location: 'Hyderabad, Telangana',
    accreditationExpiry: '2029-06-30',
    studiesCompletedCount: 68,
  },
  {
    id: 'agency-003',
    name: 'Administrative Staff College of India (ASCI)',
    code: 'ASCI-SIA-03',
    category: 'AUTONOMOUS_INSTITUTE',
    location: 'Hyderabad, Telangana',
    accreditationExpiry: '2027-09-30',
    studiesCompletedCount: 35,
  },
  {
    id: 'agency-004',
    name: 'Centre for Social Research & Rural Development',
    code: 'CSRRD-SIA-04',
    category: 'EMPANELLED_NGO',
    location: 'Bengaluru, Karnataka',
    accreditationExpiry: '2027-03-31',
    studiesCompletedCount: 19,
  },
];

const INITIAL_STUDIES: SIAStudy[] = [
  {
    id: 'sia-001',
    siaNumber: 'SIA-AP-2026-0042',
    projectId: 'proj-001',
    projectName: 'NH-48 Highway Expansion (Guntur Sector)',
    stateCode: 'AP',
    districtName: 'Guntur',
    agencyId: 'agency-002',
    agencyName: 'National Institute of Rural Development (NIRDPR)',
    teamLeadName: 'Dr. K. S. Rao, Ph.D.',
    teamLeadContact: '+91 94401 22334',
    torDocumentUrl: '#',
    studyVillages: ['Pedakakani', 'Mangalagiri', 'Kaza', 'Tadikonda'],
    status: 'EXPERT_REVIEW_PENDING',
    startDate: '2026-06-15',
    targetEndDate: '2026-08-14',
    actualEndDate: '2026-08-18',
    budgetINR: 1850000,
    milestones: [
      {
        id: 'm-1',
        milestoneNumber: 1,
        milestoneName: 'ToR Approved & Empanelled Agency Assigned',
        plannedDate: '2026-06-15',
        actualDate: '2026-06-15',
        responsibleOfficer: 'LAO Guntur',
        status: 'COMPLETED',
        documents: [{ name: 'ToR_Notice_NH48.pdf', url: '#', uploadedAt: '2026-06-15' }],
      },
      {
        id: 'm-2',
        milestoneNumber: 2,
        milestoneName: 'Household Socio-Economic Baseline Survey',
        plannedDate: '2026-06-30',
        actualDate: '2026-07-02',
        responsibleOfficer: 'Dr. K. S. Rao',
        status: 'COMPLETED',
        documents: [{ name: 'Baseline_Survey_Data_Pedakakani.csv', url: '#', uploadedAt: '2026-07-02' }],
      },
      {
        id: 'm-3',
        milestoneNumber: 3,
        milestoneName: 'Socio-Economic Data Compilation & Analysis',
        plannedDate: '2026-07-10',
        actualDate: '2026-07-11',
        responsibleOfficer: 'NIRDPR Analyst Team',
        status: 'COMPLETED',
        documents: [{ name: 'Socio_Economic_Matrix.pdf', url: '#', uploadedAt: '2026-07-11' }],
      },
      {
        id: 'm-4',
        milestoneNumber: 4,
        milestoneName: 'Draft SIA Report Submission',
        plannedDate: '2026-07-25',
        actualDate: '2026-07-24',
        responsibleOfficer: 'NIRDPR Team Lead',
        status: 'COMPLETED',
        documents: [{ name: 'Draft_SIA_Report_NH48_v1.pdf', url: '#', uploadedAt: '2026-07-24' }],
      },
      {
        id: 'm-5',
        milestoneNumber: 5,
        milestoneName: 'Public Hearing Conducted in Affected Villages',
        plannedDate: '2026-08-05',
        actualDate: '2026-08-05',
        responsibleOfficer: 'RDO Mangalagiri',
        status: 'COMPLETED',
        documents: [{ name: 'Public_Hearing_Minutes_Pedakakani.pdf', url: '#', uploadedAt: '2026-08-05' }],
      },
      {
        id: 'm-6',
        milestoneNumber: 6,
        milestoneName: 'Final SIA Report & Social Management Plan (SIMP)',
        plannedDate: '2026-08-14',
        actualDate: '2026-08-18',
        responsibleOfficer: 'Dr. K. S. Rao',
        status: 'COMPLETED',
        documents: [{ name: 'Final_SIA_Report_NH48_Signed.pdf', url: '#', uploadedAt: '2026-08-18' }],
      },
      {
        id: 'm-7',
        milestoneNumber: 7,
        milestoneName: 'Independent Expert Group Statutory Review',
        plannedDate: '2026-08-30',
        actualDate: undefined,
        responsibleOfficer: 'Prof. M. N. Srinivas (Chairperson)',
        status: 'IN_PROGRESS',
        documents: [],
      },
      {
        id: 'm-8',
        milestoneNumber: 8,
        milestoneName: 'SIA Approval & Section 11 Notification Authorization',
        plannedDate: '2026-09-05',
        actualDate: undefined,
        responsibleOfficer: 'District Collector Guntur',
        status: 'PENDING',
        documents: [],
      },
    ],
    householdSurveysCount: 342,
    publicHearingId: 'ph-001',
    gramSabhaId: 'gs-001',
    isPreliminaryNotificationTriggered: false,
    createdAt: '2026-06-15T09:00:00Z',
  },
];

const INITIAL_SURVEYS: HouseholdSurvey[] = [
  {
    id: 'surv-101',
    siaId: 'sia-001',
    familyId: 'FAM-AP-0104',
    headOfFamily: 'Ramesh Babu Kondaveeti',
    memberCount: 5,
    members: [
      { name: 'Ramesh Babu', age: 52, gender: 'MALE', relationToHead: 'Self', occupation: 'Agriculture' },
      { name: 'Lakshmi Kondaveeti', age: 46, gender: 'FEMALE', relationToHead: 'Wife', occupation: 'Homemaker' },
      { name: 'Siva Kondaveeti', age: 24, gender: 'MALE', relationToHead: 'Son', occupation: 'Private Employee' },
    ],
    category: 'OBC',
    isVulnerable: false,
    vulnerabilityFlags: [],
    primaryLivelihood: 'Agriculture',
    annualIncomeINR: 320000,
    affectedLandSqM: 5867,
    totalLandSqM: 7284,
    structureDetails: {
      structureType: 'Pucca House',
      areaSqM: 145,
      condition: 'Good',
    },
    dependencies: ['Crop Harvest', 'Livestock Grazing'],
    gpsCoordinates: { lat: 16.3324, lng: 80.5012 },
    surveyedBy: 'Investigator #04 (NIRDPR)',
    surveyedAt: '2026-06-22T11:30:00Z',
  },
  {
    id: 'surv-102',
    siaId: 'sia-001',
    familyId: 'FAM-AP-0105',
    headOfFamily: 'Sankaraiah Madiga',
    memberCount: 4,
    members: [
      { name: 'Sankaraiah Madiga', age: 68, gender: 'MALE', relationToHead: 'Self', occupation: 'Agricultural Labor' },
      { name: 'Mariamma Madiga', age: 63, gender: 'FEMALE', relationToHead: 'Wife', occupation: 'Labor' },
    ],
    category: 'SC',
    isVulnerable: true,
    vulnerabilityFlags: ['ELDERLY_HEADED', 'LANDLESS_LABORER'],
    primaryLivelihood: 'Agricultural Labor',
    annualIncomeINR: 96000,
    affectedLandSqM: 0,
    totalLandSqM: 0,
    structureDetails: {
      structureType: 'Kutcha Dwelling',
      areaSqM: 45,
      condition: 'Fair',
    },
    dependencies: ['Common Property Forest'],
    gpsCoordinates: { lat: 16.3341, lng: 80.5028 },
    surveyedBy: 'Investigator #02 (NIRDPR)',
    surveyedAt: '2026-06-23T14:15:00Z',
  },
];

const INITIAL_PUBLIC_HEARINGS: PublicHearing[] = [
  {
    id: 'ph-001',
    siaId: 'sia-001',
    hearingDate: '2026-08-05',
    scheduledTime: '10:30 AM',
    venue: 'Zilla Parishad High School Grounds, Pedakakani, Guntur',
    presidingOfficer: 'Shri. N. V. Raman, APCS',
    presidingOfficerDesignation: 'Revenue Divisional Officer, Mangalagiri',
    villagesInvited: ['Pedakakani', 'Mangalagiri', 'Kaza'],
    noticePublicationDate: '2026-07-20',
    noticeChannel: 'Eenadu & Sakshi Daily Newspapers + Gram Panchayat Notice Board',
    attendanceCount: 412,
    representativeCount: 18,
    concerns: [
      {
        id: 'c-1',
        category: 'RESETTLEMENT_LOCATION',
        raisedBy: 'Pedakakani Farmers Association',
        concernSummary: 'Requested R&R housing layout to be located within 3 km of original village with drinking water connections.',
        officerResponse: 'District Collector has sanctioned 12 acres in Survey #410 Pedakakani for model R&R colony with piped water.',
        isResolved: true,
      },
      {
        id: 'c-2',
        category: 'COMPENSATION_RATE',
        raisedBy: 'Commercial Property Owners Forum',
        concernSummary: 'Demanded 2.0x market multiplier instead of 1.25x due to urban vicinity to Vijayawada-Guntur highway corridor.',
        officerResponse: 'Matter referred to District Level Valuation Committee (DLVC) under Section 26 for multiplier enhancement.',
        isResolved: true,
      },
    ],
    minutesDocumentUrl: '#',
    photoUrls: ['#', '#'],
    createdAt: '2026-08-05T16:00:00Z',
  },
];

const INITIAL_GRAM_SABHAS: GramSabhaMeeting[] = [
  {
    id: 'gs-001',
    siaId: 'sia-001',
    gramPanchayatName: 'Pedakakani Gram Panchayat',
    villageName: 'Pedakakani',
    meetingDate: '2026-08-10',
    resolutionNumber: 'GP-RES/2026/08',
    consentStatus: 'CONSENT_WITH_CONDITIONS',
    totalVoters: 850,
    attendanceCount: 620,
    consentCount: 548,
    consentPercentage: 88.38,
    resolutionDocumentUrl: '#',
    evidencePhotoUrl: '#',
    createdAt: '2026-08-10T17:30:00Z',
  },
];

const INITIAL_EXPERT_REVIEWS: ExpertGroupReview[] = [
  {
    id: 'er-001',
    siaId: 'sia-001',
    reviewDate: '2026-08-28',
    committeeMembers: [
      {
        name: 'Prof. M. N. Srinivas',
        designation: 'Emeritus Professor of Sociology',
        organization: 'Andhra University',
        role: 'Chairperson',
      },
      {
        name: 'Dr. Anita Deshmukh',
        designation: 'Social Development Specialist',
        organization: 'World Bank Panel',
        role: 'Independent Social Expert',
      },
      {
        name: 'Shri. P. V. Subba Rao',
        designation: 'Retired Chief Engineer',
        organization: 'Irrigation & Water Resources Dept',
        role: 'Technical Expert',
      },
    ],
    reportVersionReviewed: 'Final SIA & SIMP Report v2.0',
    commentsSummary: 'The Expert Group evaluated the SIA report submitted by NIRDPR. The study adequately captures 342 affected families, 24 vulnerable SC/ST households, and environmental mitigations. Public hearing concerns have been addressed satisfactorily.',
    recommendations: [
      'Ensure R&R housing plot allocation prior to physical land possession.',
      'Provide 100% solatium and skill development training for 42 landless agricultural laborers.',
    ],
    decision: 'APPROVED_WITH_CONDITIONS',
    conditionsDocumentUrl: '#',
    decisionSignedBy: 'Prof. M. N. Srinivas (Chairperson, SIA Expert Committee)',
    createdAt: '2026-08-28T16:00:00Z',
  },
];

class SIAService {
  private studies: SIAStudy[] = [...INITIAL_STUDIES];
  private surveys: HouseholdSurvey[] = [...INITIAL_SURVEYS];
  private publicHearings: PublicHearing[] = [...INITIAL_PUBLIC_HEARINGS];
  private gramSabhas: GramSabhaMeeting[] = [...INITIAL_GRAM_SABHAS];
  private expertReviews: ExpertGroupReview[] = [...INITIAL_EXPERT_REVIEWS];

  /**
   * Get empanelled SIA agencies
   */
  getEmpanelledAgencies(): SIAEmpanelledAgency[] {
    return EMPANELLED_AGENCIES;
  }

  /**
   * Get all SIA studies
   */
  getStudies(projectId?: string): SIAStudy[] {
    if (!projectId) return [...this.studies];
    return this.studies.filter((s) => s.projectId === projectId);
  }

  /**
   * Get single SIA study by ID
   */
  getStudyById(id: string): SIAStudy | undefined {
    return this.studies.find((s) => s.id === id || s.siaNumber === id);
  }

  /**
   * Initiate new statutory SIA study under Section 4
   */
  initiateStudy(input: {
    projectId: string;
    projectName: string;
    stateCode: string;
    districtName: string;
    agencyId: string;
    teamLeadName: string;
    teamLeadContact: string;
    studyVillages: string[];
    budgetINR: number;
    torDocumentUrl?: string;
  }): SIAStudy {
    const agency = EMPANELLED_AGENCIES.find((a) => a.id === input.agencyId) || EMPANELLED_AGENCIES[0];
    const year = new Date().getFullYear();
    const seq = String(this.studies.length + 43).padStart(4, '0');
    const state = (input.stateCode || 'AP').toUpperCase();
    const siaNumber = `SIA-${state}-${year}-${seq}`;

    const startDate = new Date().toISOString().split('T')[0];
    const targetEnd = new Date();
    targetEnd.setDate(targetEnd.getDate() + 60); // 60 days standard statutory limit

    const defaultMilestones: SIAMilestone[] = [
      {
        id: `m-${Date.now()}-1`,
        milestoneNumber: 1,
        milestoneName: 'ToR Approved & Empanelled Agency Assigned',
        plannedDate: startDate,
        actualDate: startDate,
        responsibleOfficer: input.teamLeadName,
        status: 'COMPLETED',
        documents: [{ name: 'ToR_Signed.pdf', url: '#', uploadedAt: startDate }],
      },
      {
        id: `m-${Date.now()}-2`,
        milestoneNumber: 2,
        milestoneName: 'Household Socio-Economic Baseline Survey',
        plannedDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
        responsibleOfficer: agency.name,
        status: 'IN_PROGRESS',
        documents: [],
      },
      {
        id: `m-${Date.now()}-3`,
        milestoneNumber: 3,
        milestoneName: 'Socio-Economic Data Compilation & Analysis',
        plannedDate: new Date(Date.now() + 25 * 86400000).toISOString().split('T')[0],
        responsibleOfficer: agency.name,
        status: 'PENDING',
        documents: [],
      },
      {
        id: `m-${Date.now()}-4`,
        milestoneNumber: 4,
        milestoneName: 'Draft SIA Report Submission',
        plannedDate: new Date(Date.now() + 40 * 86400000).toISOString().split('T')[0],
        responsibleOfficer: input.teamLeadName,
        status: 'PENDING',
        documents: [],
      },
      {
        id: `m-${Date.now()}-5`,
        milestoneNumber: 5,
        milestoneName: 'Public Hearing Conducted in Affected Villages',
        plannedDate: new Date(Date.now() + 50 * 86400000).toISOString().split('T')[0],
        responsibleOfficer: `RDO ${input.districtName}`,
        status: 'PENDING',
        documents: [],
      },
      {
        id: `m-${Date.now()}-6`,
        milestoneNumber: 6,
        milestoneName: 'Final SIA Report & Social Management Plan (SIMP)',
        plannedDate: targetEnd.toISOString().split('T')[0],
        responsibleOfficer: input.teamLeadName,
        status: 'PENDING',
        documents: [],
      },
      {
        id: `m-${Date.now()}-7`,
        milestoneNumber: 7,
        milestoneName: 'Independent Expert Group Statutory Review',
        plannedDate: new Date(Date.now() + 70 * 86400000).toISOString().split('T')[0],
        responsibleOfficer: 'SIA Expert Committee',
        status: 'PENDING',
        documents: [],
      },
      {
        id: `m-${Date.now()}-8`,
        milestoneNumber: 8,
        milestoneName: 'SIA Approval & Section 11 Notification Authorization',
        plannedDate: new Date(Date.now() + 75 * 86400000).toISOString().split('T')[0],
        responsibleOfficer: `District Collector ${input.districtName}`,
        status: 'PENDING',
        documents: [],
      },
    ];

    const newStudy: SIAStudy = {
      id: `sia-${Date.now()}`,
      siaNumber,
      projectId: input.projectId,
      projectName: input.projectName,
      stateCode: state,
      districtName: input.districtName,
      agencyId: agency.id,
      agencyName: agency.name,
      teamLeadName: input.teamLeadName,
      teamLeadContact: input.teamLeadContact,
      torDocumentUrl: input.torDocumentUrl || '#',
      studyVillages: input.studyVillages,
      status: 'INITIATED',
      startDate,
      targetEndDate: targetEnd.toISOString().split('T')[0],
      budgetINR: input.budgetINR,
      milestones: defaultMilestones,
      householdSurveysCount: 0,
      isPreliminaryNotificationTriggered: false,
      createdAt: new Date().toISOString(),
    };

    this.studies.unshift(newStudy);

    auditService.logAction(
      input.teamLeadName,
      'INITIATE_SIA',
      'sia_studies',
      newStudy.id,
      `Initiated statutory Social Impact Assessment ${siaNumber} for ${input.projectName}. Empanelled Agency: ${agency.name}`
    );

    return newStudy;
  }

  /**
   * Update milestone progress
   */
  updateMilestone(
    siaId: string,
    milestoneNumber: number,
    status: 'IN_PROGRESS' | 'COMPLETED' | 'DELAYED',
    documentName?: string
  ): SIAStudy {
    const study = this.getStudyById(siaId);
    if (!study) throw new Error(`SIA Study ${siaId} not found.`);

    const milestone = study.milestones.find((m) => m.milestoneNumber === milestoneNumber);
    if (milestone) {
      milestone.status = status;
      if (status === 'COMPLETED') {
        milestone.actualDate = new Date().toISOString().split('T')[0];
        if (documentName) {
          milestone.documents.push({
            name: documentName,
            url: '#',
            uploadedAt: milestone.actualDate,
          });
        }
      }
    }

    // Update study status based on milestone completion
    const completedCount = study.milestones.filter((m) => m.status === 'COMPLETED').length;
    if (completedCount >= 2 && study.status === 'INITIATED') {
      study.status = 'SURVEY_IN_PROGRESS';
    } else if (completedCount >= 5 && study.status === 'SURVEY_IN_PROGRESS') {
      study.status = 'PUBLIC_HEARING_HELD';
    }

    auditService.logAction(
      'SIA_OFFICER',
      'UPDATE_SIA_MILESTONE',
      'sia_milestones',
      study.id,
      `Updated milestone #${milestoneNumber} to ${status} for SIA ${study.siaNumber}`
    );

    return study;
  }

  /**
   * Record new household survey entry
   */
  recordSurvey(input: Omit<HouseholdSurvey, 'id' | 'surveyedAt'>): HouseholdSurvey {
    const newSurvey: HouseholdSurvey = {
      ...input,
      id: `surv-${Date.now()}`,
      surveyedAt: new Date().toISOString(),
    };

    this.surveys.unshift(newSurvey);

    const study = this.getStudyById(input.siaId);
    if (study) {
      study.householdSurveysCount += 1;
    }

    auditService.logAction(
      input.surveyedBy,
      'RECORD_HOUSEHOLD_SURVEY',
      'household_surveys',
      newSurvey.id,
      `Recorded SIA household survey for Family ${input.familyId} (${input.headOfFamily})`
    );

    return newSurvey;
  }

  /**
   * Bulk upload CSV household surveys
   */
  bulkUploadSurveys(
    siaId: string,
    parsedRows: Array<{
      headOfFamily: string;
      category: 'SC' | 'ST' | 'OBC' | 'General';
      annualIncomeINR: number;
      affectedLandSqM: number;
      livelihood: any;
    }>,
    surveyorName: string
  ): number {
    const study = this.getStudyById(siaId);
    if (!study) throw new Error(`SIA Study ${siaId} not found.`);

    let count = 0;
    parsedRows.forEach((row, idx) => {
      const familyId = `FAM-${study.stateCode}-${String(this.surveys.length + 101).padStart(4, '0')}`;
      this.surveys.unshift({
        id: `surv-bulk-${Date.now()}-${idx}`,
        siaId: study.id,
        familyId,
        headOfFamily: row.headOfFamily,
        memberCount: 4,
        members: [{ name: row.headOfFamily, age: 45, gender: 'MALE', relationToHead: 'Self' }],
        category: row.category,
        isVulnerable: row.category === 'SC' || row.category === 'ST',
        vulnerabilityFlags: row.category === 'SC' || row.category === 'ST' ? ['MARGINAL_FARMER'] : [],
        primaryLivelihood: row.livelihood || 'Agriculture',
        annualIncomeINR: row.annualIncomeINR,
        affectedLandSqM: row.affectedLandSqM,
        totalLandSqM: row.affectedLandSqM * 1.25,
        dependencies: ['Crop Harvest'],
        gpsCoordinates: { lat: 16.332 + idx * 0.001, lng: 80.501 + idx * 0.001 },
        surveyedBy: surveyorName,
        surveyedAt: new Date().toISOString(),
      });
      count++;
    });

    study.householdSurveysCount += count;

    auditService.logAction(
      surveyorName,
      'BULK_UPLOAD_SURVEYS',
      'household_surveys',
      study.id,
      `Bulk uploaded ${count} household survey records for SIA ${study.siaNumber}`
    );

    return count;
  }

  /**
   * Get household surveys for a study
   */
  getSurveys(siaId: string): HouseholdSurvey[] {
    return this.surveys.filter((s) => s.siaId === siaId);
  }

  /**
   * Record Public Hearing
   */
  recordPublicHearing(input: Omit<PublicHearing, 'id' | 'createdAt'>): PublicHearing {
    const newHearing: PublicHearing = {
      ...input,
      id: `ph-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    this.publicHearings.unshift(newHearing);

    const study = this.getStudyById(input.siaId);
    if (study) {
      study.publicHearingId = newHearing.id;
      study.status = 'PUBLIC_HEARING_HELD';
      this.updateMilestone(study.id, 5, 'COMPLETED', 'Public_Hearing_Minutes.pdf');
    }

    auditService.logAction(
      input.presidingOfficer,
      'RECORD_PUBLIC_HEARING',
      'public_hearings',
      newHearing.id,
      `Recorded Public Hearing for SIA ${study?.siaNumber || input.siaId} at ${input.venue}. Attendance: ${input.attendanceCount}`
    );

    return newHearing;
  }

  /**
   * Record Gram Sabha Consent Meeting
   */
  recordGramSabha(input: Omit<GramSabhaMeeting, 'id' | 'createdAt'>): GramSabhaMeeting {
    const newMeeting: GramSabhaMeeting = {
      ...input,
      id: `gs-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    this.gramSabhas.unshift(newMeeting);

    const study = this.getStudyById(input.siaId);
    if (study) {
      study.gramSabhaId = newMeeting.id;
      study.status = 'GRAM_SABHA_PENDING';
    }

    auditService.logAction(
      'GRAM_SABHA_SECRETARY',
      'RECORD_GRAM_SABHA_CONSENT',
      'gram_sabha_meetings',
      newMeeting.id,
      `Recorded Gram Sabha Resolution ${input.resolutionNumber}. Consent: ${input.consentStatus} (${input.consentPercentage}%)`
    );

    return newMeeting;
  }

  /**
   * Record Expert Group Statutory Review & Approve SIA Study
   */
  recordExpertReview(input: {
    siaId: string;
    committeeMembers: ExpertGroupReview['committeeMembers'];
    reportVersionReviewed: string;
    commentsSummary: string;
    recommendations: string[];
    decision: ExpertDecision;
    decisionSignedBy: string;
    conditionsDocumentUrl?: string;
  }): ExpertGroupReview {
    const study = this.getStudyById(input.siaId);
    if (!study) throw new Error(`SIA Study ${input.siaId} not found.`);

    const review: ExpertGroupReview = {
      id: `er-${Date.now()}`,
      siaId: study.id,
      reviewDate: new Date().toISOString().split('T')[0],
      committeeMembers: input.committeeMembers,
      reportVersionReviewed: input.reportVersionReviewed,
      commentsSummary: input.commentsSummary,
      recommendations: input.recommendations,
      decision: input.decision,
      conditionsDocumentUrl: input.conditionsDocumentUrl || '#',
      decisionSignedBy: input.decisionSignedBy,
      createdAt: new Date().toISOString(),
    };

    this.expertReviews.unshift(review);

    study.expertReviewId = review.id;
    if (input.decision === 'APPROVED' || input.decision === 'APPROVED_WITH_CONDITIONS') {
      study.status = input.decision === 'APPROVED' ? 'APPROVED' : 'APPROVED_WITH_CONDITIONS';
      study.actualEndDate = review.reviewDate;
      study.isPreliminaryNotificationTriggered = true;

      // Update milestone #7 & #8
      this.updateMilestone(study.id, 7, 'COMPLETED', 'Expert_Committee_Report.pdf');
      this.updateMilestone(study.id, 8, 'COMPLETED', 'Section_11_Authorization.pdf');

      alertNotificationService.createAlert({
        type: 'SIA_APPROVED',
        title: `STATUTORY SIA APPROVED: Study ${study.siaNumber}`,
        message: `Expert Committee approved SIA Study for ${study.projectName}. Section 11 Preliminary Notification workflow authorized.`,
        severity: 'INFO',
        entityId: study.id,
        entityType: 'SIA_STUDY',
      });
    } else {
      study.status = input.decision === 'REJECTED' ? 'REJECTED' : 'REVISION_REQUIRED';
    }

    auditService.logAction(
      input.decisionSignedBy,
      'EXPERT_REVIEW_DECISION',
      'expert_group_reviews',
      review.id,
      `Expert Group issued decision ${input.decision} for SIA ${study.siaNumber}`
    );

    return review;
  }

  /**
   * Get public hearing for study
   */
  getPublicHearing(siaId: string): PublicHearing | undefined {
    return this.publicHearings.find((ph) => ph.siaId === siaId);
  }

  /**
   * Get Gram Sabha meeting for study
   */
  getGramSabha(siaId: string): GramSabhaMeeting | undefined {
    return this.gramSabhas.find((gs) => gs.siaId === siaId);
  }

  /**
   * Get Expert Review for study
   */
  getExpertReview(siaId: string): ExpertGroupReview | undefined {
    return this.expertReviews.find((er) => er.siaId === siaId);
  }

  /**
   * Get summary analytics metrics
   */
  getSummaryStats(): SIASummaryStats {
    const total = this.studies.length;
    const active = this.studies.filter(
      (s) => s.status !== 'APPROVED' && s.status !== 'APPROVED_WITH_CONDITIONS' && s.status !== 'REJECTED'
    ).length;

    const totalSurveys = this.surveys.length;
    const publicHearingsCount = this.publicHearings.length;
    const approvedCount = this.studies.filter(
      (s) => s.status === 'APPROVED' || s.status === 'APPROVED_WITH_CONDITIONS'
    ).length;

    const consentPcts = this.gramSabhas.map((g) => g.consentPercentage);
    const avgConsent = consentPcts.length > 0 ? Math.round((consentPcts.reduce((a, b) => a + b, 0) / consentPcts.length) * 10) / 10 : 88.5;

    return {
      totalStudies: total,
      activeStudies: active,
      surveysCompletedTotal: totalSurveys,
      publicHearingsCompleted: publicHearingsCount,
      gramSabhaConsentRatePct: avgConsent,
      expertApprovedCount: approvedCount,
      avgCompletionDays: 58,
    };
  }
}

export const siaService = new SIAService();
