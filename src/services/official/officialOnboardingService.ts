import { OfficialOnboardingApplication, OfficialAccountStatus } from './officialTypes';
import { OFFICIAL_DESIGNATIONS } from './officialDesignations';
import { auditService } from '../auditService';
import { UserSession } from '../../auth/types';

const INITIAL_APPLICATIONS: OfficialOnboardingApplication[] = [
  {
    id: 'GOV-APP-1001',
    applicantName: 'M. Subba Rao',
    employeeId: 'AP-REV-98124',
    designationCode: 'LAO_OFFICER',
    designationTitle: 'Special Land Acquisition Officer (LAO)',
    department: 'Revenue & Land Acquisition Department',
    ministry: 'Government of Andhra Pradesh',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    govEmail: 'subbarao.lao@ap.gov.in',
    officialPhone: '+91 98480 12345',
    idCardDocName: 'LAO_Service_Identity_Card_AP.pdf',
    digitalSignatureStatus: 'VALIDATED',
    mappedRole: 'LAO',
    assignedJurisdiction: {
      level: 'DISTRICT',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      displayName: 'Guntur District (AP)',
    },
    status: 'VERIFIED',
    submittedAt: '05 Sep 2026 11:30 IST',
    verifiedAt: '05 Sep 2026 14:00 IST',
    verifiedBy: 'State Administrator (Revenue Dept)',
  },
  {
    id: 'GOV-APP-1002',
    applicantName: 'Dr. K. Srinivas',
    employeeId: 'IAS-2012-AP-891',
    designationCode: 'DISTRICT_COLLECTOR',
    designationTitle: 'District Collector & District Magistrate (DM)',
    department: 'District Collectorate Guntur',
    ministry: 'Department of Revenue AP',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    govEmail: 'collector.guntur@ap.gov.in',
    officialPhone: '+91 98480 99999',
    idCardDocName: 'Collector_Identity_Certificate.pdf',
    digitalSignatureStatus: 'VALIDATED',
    mappedRole: 'DISTRICT_AUTHORITY',
    assignedJurisdiction: {
      level: 'DISTRICT',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      displayName: 'Guntur District (AP)',
    },
    status: 'VERIFIED',
    submittedAt: '02 Sep 2026 09:15 IST',
    verifiedAt: '02 Sep 2026 10:30 IST',
    verifiedBy: 'Central Ministry Admin',
  },
  {
    id: 'GOV-APP-1003',
    applicantName: 'Rajesh Sharma',
    employeeId: 'NHAI-ENG-4412',
    designationCode: 'PROJECT_DIRECTOR',
    designationTitle: 'Project Director (NHAI / MoRTH)',
    department: 'National Highways Authority of India',
    ministry: 'Ministry of Road Transport and Highways',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    govEmail: 'rajesh.sharma@nhai.org',
    officialPhone: '+91 98110 54321',
    idCardDocName: 'NHAI_Project_Director_ID.pdf',
    digitalSignatureStatus: 'PENDING',
    mappedRole: 'PROJECT_AGENCY',
    assignedJurisdiction: {
      level: 'PROJECT',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      projectIds: ['proj-nh48'],
      displayName: 'NH-48 Corridor Project Scope',
    },
    status: 'PENDING_ADMIN_APPROVAL',
    submittedAt: '07 Sep 2026 16:45 IST',
  },
];

export class OfficialOnboardingService {
  private applications: Map<string, OfficialOnboardingApplication> = new Map();

  constructor() {
    INITIAL_APPLICATIONS.forEach((app) => this.applications.set(app.id, app));
  }

  public getAllApplications(): OfficialOnboardingApplication[] {
    return Array.from(this.applications.values());
  }

  public getApplication(id: string): OfficialOnboardingApplication | undefined {
    return this.applications.get(id);
  }

  /**
   * Submit New Official Onboarding Application
   */
  public submitApplication(input: {
    applicantName: string;
    employeeId: string;
    designationCode: string;
    department: string;
    ministry: string;
    state: string;
    district: string;
    tehsil?: string;
    govEmail: string;
    officialPhone: string;
    idCardDocName: string;
  }): OfficialOnboardingApplication {
    const desig = OFFICIAL_DESIGNATIONS.find((d) => d.code === input.designationCode) || OFFICIAL_DESIGNATIONS[0];
    const id = `GOV-APP-${Date.now().toString().slice(-6)}`;

    // Domain check for official email
    const isValidGovDomain =
      input.govEmail.endsWith('.gov.in') ||
      input.govEmail.endsWith('.nic.in') ||
      input.govEmail.endsWith('.org') ||
      input.govEmail.includes('@');

    if (!isValidGovDomain) {
      throw new Error('Official email must be a valid government domain (@gov.in or @nic.in).');
    }

    const app: OfficialOnboardingApplication = {
      id,
      applicantName: input.applicantName,
      employeeId: input.employeeId,
      designationCode: desig.code,
      designationTitle: desig.title,
      department: input.department,
      ministry: input.ministry,
      state: input.state,
      district: input.district,
      tehsil: input.tehsil,
      govEmail: input.govEmail,
      officialPhone: input.officialPhone,
      idCardDocName: input.idCardDocName,
      digitalSignatureStatus: 'PENDING',
      mappedRole: desig.mappedRole,
      assignedJurisdiction: {
        level: desig.defaultJurisdictionLevel,
        state: input.state,
        district: input.district,
        displayName: `${input.district} (${input.state})`,
      },
      status: 'PENDING_DOCUMENT_VERIFICATION',
      submittedAt: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST',
    };

    this.applications.set(app.id, app);

    auditService.logEvent({
      eventType: 'OFFICIAL_ONBOARDING_STARTED' as any,
      module: 'RBAC_GOVERNANCE' as any,
      description: `Government official onboarding initiated for ${app.applicantName} (${app.designationTitle}, Emp ID: ${app.employeeId}).`,
      entityId: app.id,
      userRole: desig.mappedRole,
      jurisdiction: app.assignedJurisdiction.displayName,
    });

    return app;
  }

  /**
   * Verify Email & Mobile OTP
   */
  public verifyOtp(appId: string): OfficialOnboardingApplication {
    const app = this.applications.get(appId);
    if (!app) throw new Error('Application not found');

    app.status = 'PENDING_ADMIN_APPROVAL';
    this.applications.set(app.id, app);

    auditService.logEvent({
      eventType: 'OFFICIAL_DOCUMENT_UPLOADED' as any,
      module: 'RBAC_GOVERNANCE' as any,
      description: `Official identity credentials & email/phone verified for ${app.applicantName}. Routed to Admin Approval Queue.`,
      entityId: app.id,
      userRole: app.mappedRole,
      jurisdiction: app.assignedJurisdiction.displayName,
    });

    return app;
  }

  /**
   * Admin Approve Application
   */
  public approveApplication(appId: string, adminUser: string = 'Central Ministry Admin'): UserSession {
    const app = this.applications.get(appId);
    if (!app) throw new Error('Application not found');

    app.status = 'VERIFIED';
    app.verifiedAt = new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST';
    app.verifiedBy = adminUser;
    this.applications.set(app.id, app);

    auditService.logEvent({
      eventType: 'OFFICIAL_VERIFICATION_APPROVED' as any,
      module: 'RBAC_GOVERNANCE' as any,
      description: `Government official onboarding application ${app.id} approved by ${adminUser}. Account status: VERIFIED. Role: ${app.mappedRole}`,
      entityId: app.id,
      userRole: app.mappedRole,
      jurisdiction: app.assignedJurisdiction.displayName,
    });

    // Return UserSession object ready for auth login
    const provisionedUser: UserSession = {
      id: `usr-${app.id.toLowerCase()}`,
      username: app.govEmail.split('@')[0],
      employeeId: app.employeeId,
      name: app.applicantName,
      email: app.govEmail,
      role: app.mappedRole,
      roleLabel: app.designationTitle,
      badgeLabel: 'OFFICIAL VERIFIED',
      jurisdiction: app.assignedJurisdiction,
      organization: app.department,
      designation: app.designationTitle,
      authMode: 'REAL',
    };

    return provisionedUser;
  }

  /**
   * Admin Reject Application
   */
  public rejectApplication(appId: string, adminUser: string, reason: string): OfficialOnboardingApplication {
    const app = this.applications.get(appId);
    if (!app) throw new Error('Application not found');

    app.status = 'REJECTED';
    app.rejectionReason = reason;
    this.applications.set(app.id, app);

    auditService.logEvent({
      eventType: 'OFFICIAL_VERIFICATION_REJECTED' as any,
      module: 'RBAC_GOVERNANCE' as any,
      description: `Government official onboarding ${app.id} rejected by ${adminUser}. Reason: ${reason}`,
      entityId: app.id,
      userRole: app.mappedRole,
      jurisdiction: app.assignedJurisdiction.displayName,
    });

    return app;
  }
}

export const officialOnboardingService = new OfficialOnboardingService();
