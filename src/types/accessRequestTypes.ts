import { Role, JurisdictionLevel } from '../auth/types';

export type AccessRequestStatus =
  | 'ACCESS_REQUESTED'
  | 'UNDER_REVIEW'
  | 'CORRECTION_REQUIRED'
  | 'APPROVED'
  | 'REJECTED'
  | 'ACTIVATED'
  | 'SUSPENDED'
  | 'REVOKED';

export type IdentityDocumentType =
  | 'EMPLOYEE_ID'
  | 'OFFICIAL_ID'
  | 'APPOINTMENT_ORDER'
  | 'POSTING_ORDER'
  | 'AUTHORIZATION_LETTER'
  | 'DEPARTMENT_LETTER'
  | 'OTHER';

export type IdentityVerificationStatus =
  | 'DEMONSTRATION_ONLY'
  | 'REVIEWED_BY_OFFICER'
  | 'CORRECTION_FLAGGED'
  | 'ACCEPTED';

export interface IdentityDocument {
  id: string;
  accessRequestId: string;
  documentType: IdentityDocumentType;
  documentNumberMasked: string;
  storagePath: string;
  fileName: string;
  fileSizeBytes: number;
  fileSizeFormatted: string;
  fileHash: string; // Cryptographic SHA-256 Digest
  mimeType: string;
  issuingAuthority: string;
  documentDate?: string;
  verificationStatus: IdentityVerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  verificationNotes?: string;
  signedUrl?: string;
  isDemo: boolean;
  uploadedAt: string;
}

export interface AccessRequestEvent {
  id: string;
  accessRequestId: string;
  eventType:
    | 'ACCESS_REQUEST_CREATED'
    | 'IDENTITY_DOCUMENT_UPLOADED'
    | 'ACCESS_REQUEST_ASSIGNED'
    | 'ACCESS_REQUEST_VIEWED'
    | 'ACCESS_REQUEST_CORRECTION_REQUESTED'
    | 'ACCESS_REQUEST_RESUBMITTED'
    | 'ACCESS_REQUEST_APPROVED'
    | 'ACCESS_REQUEST_REJECTED'
    | 'ROLE_ASSIGNED'
    | 'JURISDICTION_ASSIGNED'
    | 'ACCOUNT_ACTIVATED';
  actorId?: string;
  actorName: string;
  actorRole: string;
  oldStatus?: AccessRequestStatus;
  newStatus?: AccessRequestStatus;
  comments?: string;
  sha256AuditHash?: string;
  timestamp: string;
}

export interface AccessRequest {
  id: string;
  requestNumber: string; // e.g. BRQ-2026-000127
  applicantUserId?: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  organizationId: string;
  organizationName: string;
  requestedRole: Role;
  requestedJurisdictionLevel: JurisdictionLevel;
  requestedState: string;
  requestedDistrict: string;
  requestedTehsil?: string;
  requestedJurisdictionText: string;
  reason: string;
  status: AccessRequestStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewerComments?: string;
  rejectionReason?: string;
  assignedReviewerRole: Role;
  assignedReviewerName?: string;
  identityDocuments: IdentityDocument[];
  events: AccessRequestEvent[];
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalRule {
  requestedRole: Role;
  jurisdictionLevel: JurisdictionLevel;
  approverRole: Role;
  requiresTwoStepApproval: boolean;
  secondApproverRole?: Role;
  description: string;
}

export interface ReviewQueueStats {
  totalRequests: number;
  pendingCount: number;
  underReviewCount: number;
  underReview: number;
  correctionRequiredCount: number;
  correctionRequired: number;
  approvedCount: number;
  approved: number;
  activated: number;
  rejectedCount: number;
  rejected: number;
  averageReviewHours: number;
  averageTurnaroundHours: number;
}
