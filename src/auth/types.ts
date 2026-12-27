export type Role =
  | 'CENTRAL_MINISTRY'
  | 'STATE_ADMIN'
  | 'DISTRICT_AUTHORITY'
  | 'LAO'
  | 'REVENUE_OFFICER'
  | 'RR_OFFICER'
  | 'FINANCE_OFFICER'
  | 'PROJECT_AGENCY'
  | 'FIELD_OFFICER'
  | 'AUDITOR'
  | 'CITIZEN';

export type Permission =
  | 'VIEW_NATIONAL_DASHBOARD'
  | 'VIEW_STATE_DASHBOARD'
  | 'VIEW_DISTRICT_DASHBOARD'
  | 'CREATE_PROJECT'
  | 'EDIT_PROJECT'
  | 'APPROVE_PROJECT'
  | 'VIEW_PARCELS'
  | 'EDIT_PARCELS'
  | 'VERIFY_PARCEL'
  | 'VIEW_COMPENSATION'
  | 'EDIT_COMPENSATION'
  | 'APPROVE_COMPENSATION'
  | 'VIEW_RR'
  | 'EDIT_RR'
  | 'APPROVE_RR'
  | 'VIEW_DOCUMENTS'
  | 'UPLOAD_DOCUMENT'
  | 'VERIFY_DOCUMENT'
  | 'VIEW_WORKFLOW'
  | 'APPROVE_WORKFLOW'
  | 'ESCALATE_WORKFLOW'
  | 'VIEW_AI'
  | 'RUN_SIMULATION'
  | 'FIELD_VERIFY'
  | 'CAPTURE_EVIDENCE'
  | 'DECLARE_POSSESSION'
  | 'VIEW_AUDIT'
  | 'MANAGE_USERS'
  | 'MANAGE_WORKFLOW_CONFIGURATION';

export type JurisdictionLevel = 'NATIONAL' | 'STATE' | 'DISTRICT' | 'PROJECT' | 'PUBLIC';

export interface Jurisdiction {
  level: JurisdictionLevel;
  state?: string;
  district?: string;
  projectIds?: string[];
  displayName: string;
}

export interface UserSession {
  id: string;
  username: string;
  employeeId?: string;
  name: string;
  email: string;
  role: Role;
  roleLabel: string;
  badgeLabel: string;
  jurisdiction: Jurisdiction;
  organization: string;
  designation: string;
  authMode: 'DEMO' | 'REAL';
  defaultTab?: string;
}

export interface LoginCredentials {
  usernameOrEmpId: string;
  password: string;
  mfaCode?: string;
}

export interface RealAuthResponse {
  success: boolean;
  access_token?: string;
  user?: UserSession;
  detail?: string;
  mfaRequired?: boolean;
  status_code?: number;
}

export interface ForgotPasswordInput {
  emailOrUsername: string;
}

export type DashboardType =
  | 'NATIONAL'
  | 'STATE'
  | 'DISTRICT'
  | 'LAO'
  | 'REVENUE'
  | 'RR'
  | 'FINANCE'
  | 'FIELD'
  | 'AUDITOR'
  | 'CITIZEN';

export interface RoleNavigationConfig {
  role: Role;
  roleLabel: string;
  badgeLabel: string;
  defaultTab: string;
  dashboardType: DashboardType;
  allowedTabs: string[];
}
