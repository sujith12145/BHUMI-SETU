import { Role, Jurisdiction } from '../../auth/types';

export type DesignationCategory =
  | 'CENTRAL_MINISTRY'
  | 'STATE_GOVERNMENT'
  | 'DISTRICT_ADMINISTRATION'
  | 'LAND_ACQUISITION'
  | 'REVENUE'
  | 'REHABILITATION_AND_RESETTLEMENT'
  | 'FINANCE_AND_TREASURY'
  | 'PROJECT_IMPLEMENTING_AGENCY';

export type OfficialAccountStatus =
  | 'PENDING_EMAIL_VERIFICATION'
  | 'PENDING_DOCUMENT_VERIFICATION'
  | 'PENDING_ADMIN_APPROVAL'
  | 'VERIFIED'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'REVOKED';

export interface GovDesignation {
  code: string;
  title: string;
  category: DesignationCategory;
  categoryLabel: string;
  mappedRole: Role;
  mappedRoleLabel: string;
  defaultJurisdictionLevel: Jurisdiction['level'];
}

export interface OfficialOnboardingApplication {
  id: string;
  applicantName: string;
  employeeId: string;
  designationCode: string;
  designationTitle: string;
  department: string;
  ministry: string;
  state: string;
  district: string;
  tehsil?: string;
  govEmail: string;
  officialPhone: string;
  idCardDocName: string;
  digitalSignatureStatus: 'VALIDATED' | 'PENDING' | 'NOT_PROVIDED';
  mappedRole: Role;
  assignedJurisdiction: Jurisdiction;
  status: OfficialAccountStatus;
  submittedAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
}
