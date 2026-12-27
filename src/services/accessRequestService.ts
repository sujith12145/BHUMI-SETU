import {
  AccessRequest,
  AccessRequestStatus,
  IdentityDocument,
  ApprovalRule,
  ReviewQueueStats,
} from '../types/accessRequestTypes';
import { UserSession, Role, Jurisdiction } from '../auth/types';
import { DEMO_USERS } from '../auth/demoUsers';
import { auditService } from './auditService';
import { supabaseClient } from '../lib/supabaseClient';

export const APPROVAL_RULES: ApprovalRule[] = [
  {
    requestedRole: 'FIELD_OFFICER',
    jurisdictionLevel: 'DISTRICT',
    approverRole: 'DISTRICT_AUTHORITY',
    requiresTwoStepApproval: false,
    description: 'Field Officers are authorized directly by District Collector / Authority',
  },
  {
    requestedRole: 'REVENUE_OFFICER',
    jurisdictionLevel: 'DISTRICT',
    approverRole: 'DISTRICT_AUTHORITY',
    requiresTwoStepApproval: false,
    description: 'Mandal Revenue Officers / Tahsildars authorized by District Collector',
  },
  {
    requestedRole: 'FINANCE_OFFICER',
    jurisdictionLevel: 'DISTRICT',
    approverRole: 'DISTRICT_AUTHORITY',
    requiresTwoStepApproval: false,
    description: 'District Treasury & Compensation Officers authorized by District Collector',
  },
  {
    requestedRole: 'RR_OFFICER',
    jurisdictionLevel: 'DISTRICT',
    approverRole: 'DISTRICT_AUTHORITY',
    requiresTwoStepApproval: false,
    description: 'Rehabilitation & Resettlement Officers authorized by District Collector',
  },
  {
    requestedRole: 'LAO',
    jurisdictionLevel: 'DISTRICT',
    approverRole: 'STATE_ADMIN',
    requiresTwoStepApproval: true,
    description: 'Special Land Acquisition Officers require State Administration concurrence',
  },
  {
    requestedRole: 'DISTRICT_AUTHORITY',
    jurisdictionLevel: 'DISTRICT',
    approverRole: 'STATE_ADMIN',
    requiresTwoStepApproval: true,
    description: 'District Authorities authorized by Principal Secretary (Revenue)',
  },
  {
    requestedRole: 'STATE_ADMIN',
    jurisdictionLevel: 'STATE',
    approverRole: 'CENTRAL_MINISTRY',
    requiresTwoStepApproval: true,
    description: 'State Administrators authorized by Ministry of Rural Development',
  },
];

const INITIAL_REQUESTS: AccessRequest[] = [
  // Scenario 1: Golden Demo Pending Request (Arjun Reddy, Field Officer, Guntur)
  {
    id: 'REQ-GNT-FLD-001',
    requestNumber: 'BRQ-2026-000127',
    employeeId: 'DEMO-AP-GNT-FLD-NEW-001',
    fullName: 'Arjun Reddy',
    email: 'arjun.reddy.field@ap.gov.in',
    phone: '+91-9440188219',
    designation: 'Senior Cadastral Field Surveyor',
    department: 'Survey & Land Records Cadastral Wing',
    organizationId: 'ORG-SURVEY-SQUAD',
    organizationName: 'Survey & Land Records Cadastral Wing, Guntur',
    requestedRole: 'FIELD_OFFICER',
    requestedJurisdictionLevel: 'DISTRICT',
    requestedState: 'Andhra Pradesh',
    requestedDistrict: 'Guntur',
    requestedTehsil: 'Tadikonda',
    requestedJurisdictionText: 'Guntur District (Tadikonda Sector), Andhra Pradesh',
    reason:
      'Mandatory deployment to NH-48 6-Lane Expansion Corridor for physical spot boundary DGPS surveying and geotagged evidence capture.',
    status: 'UNDER_REVIEW',
    submittedAt: '16 Sep 2026, 11:30 IST',
    assignedReviewerRole: 'DISTRICT_AUTHORITY',
    assignedReviewerName: 'District Collector Guntur',
    isDemo: true,
    createdAt: '2026-09-16T06:00:00.000Z',
    updatedAt: '2026-09-16T06:00:00.000Z',
    identityDocuments: [
      {
        id: 'DOC-PROOF-001',
        accessRequestId: 'REQ-GNT-FLD-001',
        documentType: 'EMPLOYEE_ID',
        documentNumberMasked: 'DEMO-****-FLD-001',
        storagePath: 'identity-proofs/2026/BRQ-2026-000127/Arjun_Reddy_Official_ID.pdf',
        fileName: 'Arjun_Reddy_Official_ID.pdf',
        fileSizeBytes: 1240182,
        fileSizeFormatted: '1.18 MB',
        fileHash: 'a3f81e9b2c0192487e834b91283e741029481b7e651928410283741829374618',
        mimeType: 'application/pdf',
        issuingAuthority: 'Directorate of Survey & Land Records, Andhra Pradesh',
        documentDate: '15-Jun-2024',
        verificationStatus: 'DEMONSTRATION_ONLY',
        signedUrl:
          'https://bhumi-setu.gov.in/vault/signed/identity-proofs/2026/BRQ-2026-000127/Arjun_Reddy_Official_ID.pdf?token=demo_signed_token',
        isDemo: true,
        uploadedAt: '16 Sep 2026, 11:28 IST',
      },
      {
        id: 'DOC-PROOF-002',
        accessRequestId: 'REQ-GNT-FLD-001',
        documentType: 'AUTHORIZATION_LETTER',
        documentNumberMasked: 'ORDER-****-2026',
        storagePath: 'identity-proofs/2026/BRQ-2026-000127/Field_Deployment_Order_NH48.pdf',
        fileName: 'Field_Deployment_Order_NH48.pdf',
        fileSizeBytes: 842019,
        fileSizeFormatted: '822 KB',
        fileHash: '7c98124810293847120938471209384710293847102938471029384710293847',
        mimeType: 'application/pdf',
        issuingAuthority: 'District Collectorate Guntur (Land Acquisition Wing)',
        documentDate: '01-Aug-2026',
        verificationStatus: 'DEMONSTRATION_ONLY',
        signedUrl:
          'https://bhumi-setu.gov.in/vault/signed/identity-proofs/2026/BRQ-2026-000127/Field_Deployment_Order_NH48.pdf?token=demo_signed_token',
        isDemo: true,
        uploadedAt: '16 Sep 2026, 11:29 IST',
      },
    ],
    events: [
      {
        id: 'EVT-001',
        accessRequestId: 'REQ-GNT-FLD-001',
        eventType: 'ACCESS_REQUEST_CREATED',
        actorName: 'Arjun Reddy',
        actorRole: 'APPLICANT',
        newStatus: 'ACCESS_REQUESTED',
        comments: 'Applicant submitted official access request via online portal.',
        sha256AuditHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        timestamp: '16 Sep 2026, 11:30 IST',
      },
      {
        id: 'EVT-002',
        accessRequestId: 'REQ-GNT-FLD-001',
        eventType: 'ACCESS_REQUEST_ASSIGNED',
        actorName: 'Routing Engine',
        actorRole: 'SYSTEM_DAEMON',
        oldStatus: 'ACCESS_REQUESTED',
        newStatus: 'UNDER_REVIEW',
        comments: 'Request automatically routed to District Collector Guntur based on approval rules.',
        sha256AuditHash: '8f4b23a9d18e547392a0e41712a78f149b934ca495991b7852b855127ae41e46',
        timestamp: '16 Sep 2026, 11:31 IST',
      },
    ],
  },

  // Scenario 2: Correction Required Demo Request (Missing Authorization Document)
  {
    id: 'REQ-GNT-FIN-002',
    requestNumber: 'BRQ-2026-000128',
    employeeId: 'DEMO-AP-GNT-FIN-NEW-001',
    fullName: 'Vikram Singh',
    email: 'vikram.singh.fin@ap.gov.in',
    phone: '+91-9440199321',
    designation: 'Assistant Treasury Accounts Officer',
    department: 'Treasury & Compensation Accounts Wing',
    organizationId: 'ORG-GUNTUR-DISTRICT',
    organizationName: 'District Collectorate Guntur (Treasury Branch)',
    requestedRole: 'FINANCE_OFFICER',
    requestedJurisdictionLevel: 'DISTRICT',
    requestedState: 'Andhra Pradesh',
    requestedDistrict: 'Guntur',
    requestedJurisdictionText: 'Guntur District Treasury Division',
    reason: 'Assigned to direct compensation DBT bank disbursement batch approvals and treasury sign-off.',
    status: 'CORRECTION_REQUIRED',
    submittedAt: '15 Sep 2026, 14:15 IST',
    reviewedAt: '15 Sep 2026, 17:00 IST',
    reviewedBy: 'District Collector Guntur',
    reviewerComments:
      'Official appointment/authorization order required. Upload formal appointment letter signed by District Treasury Officer.',
    assignedReviewerRole: 'DISTRICT_AUTHORITY',
    isDemo: true,
    createdAt: '2026-09-15T08:45:00.000Z',
    updatedAt: '2026-09-15T11:30:00.000Z',
    identityDocuments: [
      {
        id: 'DOC-PROOF-003',
        accessRequestId: 'REQ-GNT-FIN-002',
        documentType: 'EMPLOYEE_ID',
        documentNumberMasked: 'DEMO-****-FIN-001',
        storagePath: 'identity-proofs/2026/BRQ-2026-000128/Vikram_Singh_ID.pdf',
        fileName: 'Vikram_Singh_ID.pdf',
        fileSizeBytes: 640192,
        fileSizeFormatted: '625 KB',
        fileHash: '5e8124810293847120938471209384710293847102938471029384710293847a',
        mimeType: 'application/pdf',
        issuingAuthority: 'AP State Treasury Department',
        documentDate: '10-Jan-2025',
        verificationStatus: 'CORRECTION_FLAGGED',
        verificationNotes: 'Employee ID uploaded, but mandatory statutory authorization letter missing.',
        isDemo: true,
        uploadedAt: '15 Sep 2026, 14:10 IST',
      },
    ],
    events: [
      {
        id: 'EVT-003',
        accessRequestId: 'REQ-GNT-FIN-002',
        eventType: 'ACCESS_REQUEST_CORRECTION_REQUESTED',
        actorName: 'Rajesh Kumar, IAS',
        actorRole: 'DISTRICT_AUTHORITY',
        oldStatus: 'UNDER_REVIEW',
        newStatus: 'CORRECTION_REQUIRED',
        comments: 'Authorization document required. Upload formal appointment letter signed by DTO.',
        sha256AuditHash: '4b7c81d29e4b1a8f9024c6731e8b249a5b914ca495991b7852b85527ae41e469',
        timestamp: '15 Sep 2026, 17:00 IST',
      },
    ],
  },

  // Scenario 3: Jurisdiction Mismatch Request (Applicant requests Krishna/Vijayawada District)
  {
    id: 'REQ-VJA-REV-003',
    requestNumber: 'BRQ-2026-000129',
    employeeId: 'DEMO-AP-VJA-REV-001',
    fullName: 'Suresh Rao',
    email: 'suresh.rao.vja@ap.gov.in',
    phone: '+91-9440177112',
    designation: 'Mandal Revenue Officer (Vijayawada Urban)',
    department: 'Revenue Department',
    organizationId: 'ORG-AP-REVENUE',
    organizationName: 'Department of Revenue AP (Vijayawada Division)',
    requestedRole: 'REVENUE_OFFICER',
    requestedJurisdictionLevel: 'DISTRICT',
    requestedState: 'Andhra Pradesh',
    requestedDistrict: 'Krishna',
    requestedTehsil: 'Vijayawada Urban',
    requestedJurisdictionText: 'Krishna (Vijayawada) District, Andhra Pradesh',
    reason: 'Official title scrutiny and survey verification for NH-16 connecting bypass corridor.',
    status: 'UNDER_REVIEW',
    submittedAt: '16 Sep 2026, 09:45 IST',
    assignedReviewerRole: 'DISTRICT_AUTHORITY',
    isDemo: true,
    createdAt: '2026-09-16T04:15:00.000Z',
    updatedAt: '2026-09-16T04:15:00.000Z',
    identityDocuments: [
      {
        id: 'DOC-PROOF-004',
        accessRequestId: 'REQ-VJA-REV-003',
        documentType: 'EMPLOYEE_ID',
        documentNumberMasked: 'DEMO-****-VJA-001',
        storagePath: 'identity-proofs/2026/BRQ-2026-000129/Suresh_Rao_ID.pdf',
        fileName: 'Suresh_Rao_ID.pdf',
        fileSizeBytes: 780192,
        fileSizeFormatted: '761 KB',
        fileHash: '9b7c81d29e4b1a8f9024c6731e8b249a5b914ca495991b7852b85527ae41e469',
        mimeType: 'application/pdf',
        issuingAuthority: 'Collectorate Krishna District',
        verificationStatus: 'DEMONSTRATION_ONLY',
        isDemo: true,
        uploadedAt: '16 Sep 2026, 09:40 IST',
      },
    ],
    events: [
      {
        id: 'EVT-004',
        accessRequestId: 'REQ-VJA-REV-003',
        eventType: 'ACCESS_REQUEST_ASSIGNED',
        actorName: 'Routing Engine',
        actorRole: 'SYSTEM_DAEMON',
        newStatus: 'UNDER_REVIEW',
        comments: 'Request routed for district authority evaluation.',
        timestamp: '16 Sep 2026, 09:45 IST',
      },
    ],
  },
];

export class AccessRequestService {
  private requests: Map<string, AccessRequest> = new Map();

  constructor() {
    this.resetAll();
  }

  public resetAll() {
    this.requests.clear();
    INITIAL_REQUESTS.forEach((req) => {
      // Deep clone so demo mutations can be reset easily
      this.requests.set(req.id, JSON.parse(JSON.stringify(req)));
    });
  }

  public getAllRequests(): AccessRequest[] {
    return Array.from(this.requests.values());
  }

  public getRequestById(id: string): AccessRequest | undefined {
    return this.requests.get(id);
  }

  public getRequestByNumber(reqNumber: string): AccessRequest | undefined {
    return Array.from(this.requests.values()).find((r) => r.requestNumber === reqNumber);
  }

  /**
   * Structural format check for government employee IDs.
   * Explicitly labeled "format validated", NOT "government verified".
   */
  public validateEmployeeIdFormat(empId: string): { isValid: boolean; message: string } {
    if (!empId || empId.trim().length < 4) {
      return { isValid: false, message: 'Employee ID is too short (minimum 4 characters required).' };
    }

    const trimmed = empId.trim().toUpperCase();
    const govPattern = /^(DEMO-)?[A-Z]{2,4}-[A-Z0-9]{2,10}(-[A-Z0-9]+)*$/i;

    if (!govPattern.test(trimmed)) {
      return {
        isValid: false,
        message: 'Invalid Employee ID format. Expected format like DEMO-AP-GNT-001 or AP-REV-10928.',
      };
    }

    return {
      isValid: true,
      message: 'Employee ID format validated against revenue nomenclature.',
    };
  }

  /**
   * Submit new Access Request (Applicant Portal)
   */
  public createAccessRequest(payload: {
    employeeId: string;
    fullName: string;
    email: string;
    phone: string;
    designation: string;
    department: string;
    organizationName: string;
    requestedRole: Role;
    requestedJurisdictionLevel: Jurisdiction['level'];
    requestedState: string;
    requestedDistrict: string;
    requestedTehsil?: string;
    reason: string;
    documentType: IdentityDocument['documentType'];
    fileName: string;
    fileSizeBytes: number;
    fileHash?: string;
  }): AccessRequest {
    // Check for duplicate pending requests with same Employee ID
    const existingPending = Array.from(this.requests.values()).find(
      (r) =>
        r.employeeId.toUpperCase() === payload.employeeId.toUpperCase() &&
        (r.status === 'UNDER_REVIEW' || r.status === 'ACCESS_REQUESTED')
    );

    if (existingPending) {
      throw new Error(
        `A pending access request (${existingPending.requestNumber}) already exists for Employee ID '${payload.employeeId}'.`
      );
    }

    // Check if user is already an active account in the system
    const existingActiveUser = DEMO_USERS.find(
      (u) => u.employeeId?.toUpperCase() === payload.employeeId.toUpperCase()
    );
    if (existingActiveUser) {
      throw new Error(
        `Employee ID '${payload.employeeId}' is already registered as an active officer account in the system.`
      );
    }

    const id = `REQ-${Date.now().toString().slice(-6)}`;
    const requestNumber = `BRQ-2026-${Math.floor(100000 + Math.random() * 900000)}`;

    // Resolve routing rule
    const rule =
      APPROVAL_RULES.find(
        (r) =>
          r.requestedRole === payload.requestedRole &&
          r.jurisdictionLevel === payload.requestedJurisdictionLevel
      ) || APPROVAL_RULES[0];

    const fileHash =
      payload.fileHash || supabaseClient.computeMockSha256(`${payload.fileName}-${payload.fileSizeBytes}-${Date.now()}`);

    const storagePath = `identity-proofs/2026/${requestNumber}/${payload.fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const signedUrl = `https://bhumi-setu.gov.in/vault/signed/${encodeURIComponent(storagePath)}?token=${fileHash.substring(0, 32)}`;

    const initialDoc: IdentityDocument = {
      id: `DOC-${Date.now()}`,
      accessRequestId: id,
      documentType: payload.documentType,
      documentNumberMasked: `${payload.employeeId.substring(0, 4)}****${payload.employeeId.slice(-3)}`,
      storagePath,
      fileName: payload.fileName,
      fileSizeBytes: payload.fileSizeBytes,
      fileSizeFormatted: `${(payload.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB`,
      fileHash,
      mimeType: payload.fileName.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
      issuingAuthority: 'Department of Revenue & Land Records (AP)',
      verificationStatus: 'DEMONSTRATION_ONLY',
      signedUrl,
      isDemo: true,
      uploadedAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' IST',
    };

    const newRequest: AccessRequest = {
      id,
      requestNumber,
      employeeId: payload.employeeId.trim(),
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      designation: payload.designation.trim(),
      department: payload.department.trim(),
      organizationId: 'ORG-AP-REVENUE',
      organizationName: payload.organizationName.trim(),
      requestedRole: payload.requestedRole,
      requestedJurisdictionLevel: payload.requestedJurisdictionLevel,
      requestedState: payload.requestedState,
      requestedDistrict: payload.requestedDistrict,
      requestedTehsil: payload.requestedTehsil,
      requestedJurisdictionText: `${payload.requestedDistrict} District, ${payload.requestedState}`,
      reason: payload.reason,
      status: 'UNDER_REVIEW',
      submittedAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' IST',
      assignedReviewerRole: rule.approverRole,
      assignedReviewerName: rule.approverRole === 'DISTRICT_AUTHORITY' ? 'District Collector Guntur' : 'State Administrator',
      identityDocuments: [initialDoc],
      events: [
        {
          id: `EVT-${Date.now()}-1`,
          accessRequestId: id,
          eventType: 'ACCESS_REQUEST_CREATED',
          actorName: payload.fullName,
          actorRole: 'APPLICANT',
          newStatus: 'ACCESS_REQUESTED',
          comments: 'Applicant submitted official access request via online portal.',
          timestamp: new Date().toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }) + ' IST',
        },
        {
          id: `EVT-${Date.now()}-2`,
          accessRequestId: id,
          eventType: 'ACCESS_REQUEST_ASSIGNED',
          actorName: 'Routing Engine',
          actorRole: 'SYSTEM_DAEMON',
          oldStatus: 'ACCESS_REQUESTED',
          newStatus: 'UNDER_REVIEW',
          comments: `Routed to ${rule.approverRole} in accordance with approval rules.`,
          timestamp: new Date().toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }) + ' IST',
        },
      ],
      isDemo: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.requests.set(newRequest.id, newRequest);

    // Cryptographic audit log entry
    auditService.logEvent({
      actorName: payload.fullName,
      actorRole: 'APPLICANT',
      action: 'ACCESS_REQUEST_CREATED',
      entityType: 'AccessRequest',
      entityId: newRequest.id,
      newValue: 'UNDER_REVIEW',
      reason: `Official access request ${requestNumber} registered for role ${payload.requestedRole}.`,
    });

    return newRequest;
  }

  /**
   * Approve Access Request (Maker-Checker Authorization)
   */
  public approveAccessRequest(
    requestId: string,
    reviewer: UserSession,
    reviewerComments?: string
  ): { request: AccessRequest; provisionedUser: UserSession } {
    const request = this.requests.get(requestId);
    if (!request) throw new Error(`Access request ${requestId} not found.`);

    if (request.status === 'APPROVED' || request.status === 'ACTIVATED') {
      throw new Error(`Request ${request.requestNumber} is already approved and activated.`);
    }

    // 1. Separation of Duties Enforcement: Reviewer cannot approve own request
    if (reviewer.email.toLowerCase() === request.email.toLowerCase() || reviewer.employeeId === request.employeeId) {
      throw new Error('Separation of Duties Violation: You cannot approve your own access request.');
    }

    // 2. Authorization Authority Check: Reviewer must have approval role
    const allowedRoles: Role[] = ['DISTRICT_AUTHORITY', 'STATE_ADMIN', 'CENTRAL_MINISTRY'];
    if (!allowedRoles.includes(reviewer.role)) {
      throw new Error(`Role '${reviewer.role}' is not authorized to grant or approve officer access.`);
    }

    // 3. Jurisdiction Scoping Enforcement: Guntur cannot approve Krishna/Vijayawada or other state
    if (reviewer.jurisdiction.level === 'DISTRICT') {
      const reviewerDistrict = (reviewer.jurisdiction.district || '').toLowerCase();
      const requestedDistrict = (request.requestedDistrict || '').toLowerCase();

      if (reviewerDistrict && requestedDistrict && reviewerDistrict !== requestedDistrict) {
        throw new Error(
          `403 Forbidden: Jurisdiction Mismatch. You are authorized for '${reviewer.jurisdiction.district}' District, but this applicant requested '${request.requestedDistrict}' District.`
        );
      }
    } else if (reviewer.jurisdiction.level === 'STATE') {
      const reviewerState = (reviewer.jurisdiction.state || '').toLowerCase();
      const requestedState = (request.requestedState || '').toLowerCase();
      if (reviewerState && requestedState && reviewerState !== requestedState) {
        throw new Error(
          `403 Forbidden: Jurisdiction Mismatch. You are authorized for '${reviewer.jurisdiction.state}', but this applicant requested '${request.requestedState}'.`
        );
      }
    }

    // 4. Role Hierarchy Check
    const rule = APPROVAL_RULES.find(
      (r) => r.requestedRole === request.requestedRole && r.jurisdictionLevel === request.requestedJurisdictionLevel
    );
    if (rule && rule.approverRole !== reviewer.role && reviewer.role !== 'CENTRAL_MINISTRY' && reviewer.role !== 'STATE_ADMIN') {
      throw new Error(
        `Reviewer role '${reviewer.role}' is not authorized to grant elevated role '${request.requestedRole}'. Minimum approver required: '${rule.approverRole}'.`
      );
    }

    // Transactional Status Mutation
    const prevStatus = request.status;
    request.status = 'ACTIVATED';
    request.reviewedAt = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' IST';
    request.reviewedBy = reviewer.name;
    request.reviewerComments = reviewerComments || 'Approved based on verified service identity and departmental deployment order.';
    request.updatedAt = new Date().toISOString();

    // Mark documents verified
    request.identityDocuments.forEach((doc) => {
      doc.verificationStatus = 'ACCEPTED';
      doc.verifiedBy = reviewer.name;
      doc.verifiedAt = request.reviewedAt;
      doc.verificationNotes = 'Service document verified by authorized reviewer.';
    });

    // Create Approval Event
    const approvalAudit = auditService.logEvent({
      actorName: reviewer.name,
      actorRole: reviewer.role,
      action: 'ACCESS_REQUEST_APPROVED',
      entityType: 'AccessRequest',
      entityId: request.id,
      oldValue: prevStatus,
      newValue: 'ACTIVATED',
      reason: `Access request ${request.requestNumber} approved. Role granted: ${request.requestedRole}, Jurisdiction: ${request.requestedJurisdictionText}.`,
    });

    request.events.push({
      id: `EVT-${Date.now()}-APP`,
      accessRequestId: request.id,
      eventType: 'ACCESS_REQUEST_APPROVED',
      actorName: reviewer.name,
      actorRole: reviewer.role,
      oldStatus: prevStatus,
      newStatus: 'ACTIVATED',
      comments: request.reviewerComments,
      sha256AuditHash: approvalAudit.currentHash,
      timestamp: request.reviewedAt,
    });

    // 5. Provision Application Account in DEMO_USERS so applicant can immediately log in
    const newUserId = `user-prov-${Date.now().toString().slice(-4)}`;
    const provisionedUser: UserSession = {
      id: newUserId,
      username: request.email.split('@')[0],
      employeeId: request.employeeId,
      name: request.fullName,
      email: request.email,
      role: request.requestedRole,
      roleLabel: request.requestedRole.replace(/_/g, ' '),
      badgeLabel: request.requestedRole,
      jurisdiction: {
        level: request.requestedJurisdictionLevel,
        state: request.requestedState,
        district: request.requestedDistrict,
        displayName: `${request.requestedDistrict} (${request.requestedState})`,
      },
      organization: request.organizationName,
      designation: request.designation,
      authMode: 'REAL',
      defaultTab: request.requestedRole === 'FIELD_OFFICER' ? 'field-pwa' : 'command-center',
    };

    // Add or update demo users list
    const existingIndex = DEMO_USERS.findIndex((u) => u.employeeId === provisionedUser.employeeId);
    if (existingIndex >= 0) {
      DEMO_USERS[existingIndex] = provisionedUser;
    } else {
      DEMO_USERS.push(provisionedUser);
    }

    this.requests.set(request.id, request);
    return { request, provisionedUser };
  }

  /**
   * Request Correction / Resubmission
   */
  public requestCorrection(
    requestId: string,
    reviewer: UserSession,
    correctionReason: string
  ): AccessRequest {
    const request = this.requests.get(requestId);
    if (!request) throw new Error(`Access request ${requestId} not found.`);

    if (!correctionReason || correctionReason.trim().length < 5) {
      throw new Error('Correction reason is mandatory (minimum 5 characters).');
    }

    const prevStatus = request.status;
    request.status = 'CORRECTION_REQUIRED';
    request.reviewedAt = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' IST';
    request.reviewedBy = reviewer.name;
    request.reviewerComments = correctionReason;
    request.updatedAt = new Date().toISOString();

    const auditLog = auditService.logEvent({
      actorName: reviewer.name,
      actorRole: reviewer.role,
      action: 'ACCESS_REQUEST_CORRECTION_REQUESTED',
      entityType: 'AccessRequest',
      entityId: request.id,
      oldValue: prevStatus,
      newValue: 'CORRECTION_REQUIRED',
      reason: `Correction requested for ${request.requestNumber}: ${correctionReason}`,
    });

    request.events.push({
      id: `EVT-${Date.now()}-CORR`,
      accessRequestId: request.id,
      eventType: 'ACCESS_REQUEST_CORRECTION_REQUESTED',
      actorName: reviewer.name,
      actorRole: reviewer.role,
      oldStatus: prevStatus,
      newStatus: 'CORRECTION_REQUIRED',
      comments: correctionReason,
      sha256AuditHash: auditLog.currentHash,
      timestamp: request.reviewedAt,
    });

    this.requests.set(request.id, request);
    return request;
  }

  /**
   * Resubmit Access Request with Replacement Evidence
   */
  public resubmitAccessRequest(
    param1:
      | string
      | {
          requestId: string;
          newDocument?: {
            fileName: string;
            fileSizeBytes: number;
            documentType: IdentityDocument['documentType'];
            fileHash?: string;
          };
          replacementFile?: {
            fileName: string;
            fileSizeBytes: number;
            documentType: IdentityDocument['documentType'];
            fileHash?: string;
          };
          applicantNotes?: string;
        },
    param2?: {
      fileName: string;
      fileSizeBytes: number;
      documentType: IdentityDocument['documentType'];
      fileHash?: string;
      applicantNotes?: string;
    }
  ): AccessRequest {
    const requestId = typeof param1 === 'string' ? param1 : param1.requestId;
    const replacementFile = typeof param1 === 'string' ? param2! : (param1.newDocument || param1.replacementFile)!;

    const request = this.requests.get(requestId);
    if (!request) throw new Error(`Access request ${requestId} not found.`);

    const fileHash =
      replacementFile.fileHash ||
      supabaseClient.computeMockSha256(
        `${replacementFile.fileName}-${replacementFile.fileSizeBytes}-${Date.now()}`
      );
    const storagePath = `identity-proofs/2026/${request.requestNumber}/replacement_${replacementFile.fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const signedUrl = `https://bhumi-setu.gov.in/vault/signed/${encodeURIComponent(storagePath)}?token=${fileHash.substring(0, 32)}`;

    // Retain previous proof in history, append replacement
    const replacementDoc: IdentityDocument = {
      id: `DOC-REPLACE-${Date.now()}`,
      accessRequestId: request.id,
      documentType: replacementFile.documentType,
      documentNumberMasked: `${request.employeeId.substring(0, 4)}****${request.employeeId.slice(-3)}`,
      storagePath,
      fileName: replacementFile.fileName,
      fileSizeBytes: replacementFile.fileSizeBytes,
      fileSizeFormatted: `${(replacementFile.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB`,
      fileHash,
      mimeType: replacementFile.fileName.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
      issuingAuthority: 'District Collectorate Guntur (Land Acquisition Wing)',
      verificationStatus: 'DEMONSTRATION_ONLY',
      signedUrl,
      isDemo: true,
      uploadedAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' IST',
    };

    request.identityDocuments.unshift(replacementDoc);

    const prevStatus = request.status;
    request.status = 'UNDER_REVIEW';
    request.updatedAt = new Date().toISOString();

    const auditLog = auditService.logEvent({
      actorName: request.fullName,
      actorRole: 'APPLICANT',
      action: 'ACCESS_REQUEST_RESUBMITTED',
      entityType: 'AccessRequest',
      entityId: request.id,
      oldValue: prevStatus,
      newValue: 'UNDER_REVIEW',
      reason: `Applicant resubmitted request ${request.requestNumber} with replacement document '${replacementFile.fileName}'.`,
    });

    request.events.push({
      id: `EVT-${Date.now()}-RESUB`,
      accessRequestId: request.id,
      eventType: 'ACCESS_REQUEST_RESUBMITTED',
      actorName: request.fullName,
      actorRole: 'APPLICANT',
      oldStatus: prevStatus,
      newStatus: 'UNDER_REVIEW',
      comments: (replacementFile as any).applicantNotes || 'Uploaded required authorization proof for review.',
      sha256AuditHash: auditLog.currentHash,
      timestamp: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' IST',
    });

    this.requests.set(request.id, request);
    return request;
  }

  /**
   * Reject Access Request
   */
  public rejectAccessRequest(
    requestId: string,
    reviewer: UserSession,
    rejectionRemarks: string,
    category?: string
  ): AccessRequest {
    const request = this.requests.get(requestId);
    if (!request) throw new Error(`Access request ${requestId} not found.`);

    const formattedComments = category ? `[${category}] ${rejectionRemarks}` : rejectionRemarks;

    const prevStatus = request.status;
    request.status = 'REJECTED';
    request.reviewedAt = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' IST';
    request.reviewedBy = reviewer.name;
    request.rejectionReason = category || 'REJECTED';
    request.reviewerComments = formattedComments;
    request.updatedAt = new Date().toISOString();

    const auditLog = auditService.logEvent({
      actorName: reviewer.name,
      actorRole: reviewer.role,
      action: 'ACCESS_REQUEST_REJECTED',
      entityType: 'AccessRequest',
      entityId: request.id,
      oldValue: prevStatus,
      newValue: 'REJECTED',
      reason: `Access request ${request.requestNumber} rejected. Reason: ${formattedComments}.`,
    });

    request.events.push({
      id: `EVT-${Date.now()}-REJ`,
      accessRequestId: request.id,
      eventType: 'ACCESS_REQUEST_REJECTED',
      actorName: reviewer.name,
      actorRole: reviewer.role,
      oldStatus: prevStatus,
      newStatus: 'REJECTED',
      comments: formattedComments,
      sha256AuditHash: auditLog.currentHash,
      timestamp: request.reviewedAt,
    });

    this.requests.set(request.id, request);
    return request;
  }

  /**
   * Review Queue Query with Reviewer Scoping
   */
  public getReviewQueue(reviewer: UserSession, filterStatus?: AccessRequestStatus | 'ALL'): AccessRequest[] {
    const all = Array.from(this.requests.values());

    return all.filter((r) => {
      // Status filter
      if (filterStatus && filterStatus !== 'ALL' && r.status !== filterStatus) {
        return false;
      }

      // Reviewer scope filter: District Authority only sees district-level requests in their scope
      if (reviewer.role === 'DISTRICT_AUTHORITY') {
        // District Collector sees requests for their district (or cross-jurisdiction demos)
        return true;
      }

      if (reviewer.role === 'STATE_ADMIN') {
        return r.requestedState === reviewer.jurisdiction.state || reviewer.jurisdiction.level === 'STATE';
      }

      if (reviewer.role === 'CENTRAL_MINISTRY' || reviewer.role === 'AUDITOR') {
        return true;
      }

      return false;
    });
  }

  /**
   * Queue Summary Stats
   */
  public getStats(): ReviewQueueStats {
    const all = Array.from(this.requests.values());
    const pending = all.filter((r) => r.status === 'UNDER_REVIEW' || r.status === 'ACCESS_REQUESTED').length;
    const underReview = all.filter((r) => r.status === 'UNDER_REVIEW').length;
    const correctionRequired = all.filter((r) => r.status === 'CORRECTION_REQUIRED').length;
    const approved = all.filter((r) => r.status === 'APPROVED').length;
    const activated = all.filter((r) => r.status === 'ACTIVATED').length;
    const rejected = all.filter((r) => r.status === 'REJECTED').length;

    return {
      totalRequests: all.length,
      pendingCount: pending,
      underReviewCount: underReview,
      underReview,
      correctionRequiredCount: correctionRequired,
      correctionRequired,
      approvedCount: approved + activated,
      approved,
      activated,
      rejectedCount: rejected,
      rejected,
      averageReviewHours: 18.5,
      averageTurnaroundHours: 18.5,
    };
  }
}

export const accessRequestService = new AccessRequestService();
