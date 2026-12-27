import { SEED_USERS, SEED_AUDIT_LOGS } from './seed';
import { AuditLog } from './models';

export class AuthRouter {
  login(payload: { username?: string; password?: string }, clientIp: string = '127.0.0.1') {
    const usernameOrEmp = (payload.username || '').trim();
    const password = payload.password || '';

    const user = SEED_USERS.find(
      (u) => u.username === usernameOrEmp || u.employee_id === usernameOrEmp
    );

    if (!user) {
      SEED_AUDIT_LOGS.unshift({
        id: `aud-${SEED_AUDIT_LOGS.length + 1}`,
        actor_id: 'UNKNOWN',
        actor_name: usernameOrEmp,
        action: 'LOGIN_FAILURE',
        resource: '/auth/login',
        result: 'FAILURE',
        ip_address: clientIp,
        created_at: new Date().toISOString(),
      });
      return { success: false, status_code: 401, detail: 'Invalid Employee ID / Username or Password' };
    }

    if (user.status === 'LOCKED') {
      return { success: false, status_code: 403, detail: 'Account locked due to 5 consecutive failed attempts.' };
    }

    if (!user.password_hash || password !== user.password_hash) {
      user.failed_login_attempts += 1;
      if (user.failed_login_attempts >= 5) {
        user.status = 'LOCKED';
      }
      return {
        success: false,
        status_code: 401,
        detail: `Invalid password. ${5 - user.failed_login_attempts} attempt(s) remaining before account lockout.`,
      };
    }

    user.failed_login_attempts = 0;
    user.last_login_at = new Date().toISOString();

    const roleMap: Record<string, any> = {
      'usr-central-01': { code: 'CENTRAL_MINISTRY', label: 'Central Ministry Officer', badge: 'CENTRAL_MINISTRY', defaultTab: 'command-center' },
      'usr-state-ap-01': { code: 'STATE_ADMIN', label: 'State Admin (AP)', badge: 'STATE_ADMIN', defaultTab: 'analytics' },
      'usr-district-gnt-01': { code: 'DISTRICT_AUTHORITY', label: 'District Collector (Guntur)', badge: 'DISTRICT_AUTHORITY', defaultTab: 'action-center' },
      'usr-lao-gnt-01': { code: 'LAO', label: 'Land Acquisition Officer', badge: 'LAO', defaultTab: 'workflow' },
      'usr-revenue-01': { code: 'REVENUE_OFFICER', label: 'Revenue Officer (Tahsildar)', badge: 'REVENUE_OFFICER', defaultTab: 'land-records' },
      'usr-rr-01': { code: 'RR_OFFICER', label: 'R&R Specialist Officer', badge: 'RR_OFFICER', defaultTab: 'rr' },
      'usr-finance-01': { code: 'FINANCE_OFFICER', label: 'Finance & Treasury Officer', badge: 'FINANCE_OFFICER', defaultTab: 'compensation' },
      'usr-agency-01': { code: 'PROJECT_AGENCY', label: 'Project Executing Agency', badge: 'PROJECT_AGENCY', defaultTab: 'projects' },
      'usr-field-01': { code: 'FIELD_OFFICER', label: 'Field Verification Officer', badge: 'FIELD_OFFICER', defaultTab: 'field' },
      'usr-auditor-01': { code: 'AUDITOR', label: 'Independent Auditor', badge: 'AUDITOR', defaultTab: 'audit' },
      'usr-citizen-01': { code: 'CITIZEN', label: 'Public Citizen', badge: 'CITIZEN', defaultTab: 'citizen' },
    };

    const roleInfo = roleMap[user.id] || { code: 'CENTRAL_MINISTRY', label: 'Central Officer', badge: 'CENTRAL_MINISTRY', defaultTab: 'command-center' };

    const jurMap: Record<string, any> = {
      'usr-central-01': { level: 'NATIONAL', displayName: 'INDIA (National Scope)' },
      'usr-state-ap-01': { level: 'STATE', state: 'Andhra Pradesh', displayName: 'Andhra Pradesh' },
      'usr-district-gnt-01': { level: 'DISTRICT', state: 'Andhra Pradesh', district: 'Guntur', displayName: 'Guntur, Andhra Pradesh' },
      'usr-lao-gnt-01': { level: 'DISTRICT', state: 'Andhra Pradesh', district: 'Guntur', projectIds: ['proj-nh48'], displayName: 'Guntur Sector, Andhra Pradesh' },
      'usr-revenue-01': { level: 'DISTRICT', state: 'Andhra Pradesh', district: 'Guntur', displayName: 'Guntur (Tadikonda & Mangalagiri)' },
      'usr-rr-01': { level: 'DISTRICT', state: 'Andhra Pradesh', district: 'Guntur', displayName: 'Guntur R&R Sector, AP' },
      'usr-finance-01': { level: 'DISTRICT', state: 'Andhra Pradesh', district: 'Guntur', displayName: 'Guntur District Treasury' },
      'usr-agency-01': { level: 'PROJECT', state: 'Andhra Pradesh', district: 'Guntur', projectIds: ['proj-nh48'], displayName: 'NH-48 Project Sector' },
      'usr-field-01': { level: 'DISTRICT', state: 'Andhra Pradesh', district: 'Guntur', displayName: 'Guntur Field Squad' },
      'usr-auditor-01': { level: 'NATIONAL', displayName: 'CAG India (Audit Scope)' },
      'usr-citizen-01': { level: 'PUBLIC', displayName: 'PUBLIC Portal' },
    };

    const jur = jurMap[user.id] || { level: 'NATIONAL', displayName: 'National Scope' };

    SEED_AUDIT_LOGS.unshift({
      id: `aud-${SEED_AUDIT_LOGS.length + 1}`,
      actor_id: user.id,
      actor_name: user.full_name,
      action: 'LOGIN_SUCCESS',
      resource: '/auth/login',
      result: 'SUCCESS',
      ip_address: clientIp,
      created_at: new Date().toISOString(),
    });

    return {
      success: true,
      access_token: `jwt-bearer-${Date.now()}-${user.id}`,
      user: {
        id: user.id,
        username: user.username,
        employeeId: user.employee_id,
        name: user.full_name,
        email: user.email,
        role: roleInfo.code,
        roleLabel: roleInfo.label,
        badgeLabel: roleInfo.badge,
        jurisdiction: jur,
        organization: user.organization_id,
        designation: 'Government Officer',
        authMode: 'REAL',
        defaultTab: roleInfo.defaultTab,
      },
    };
  }

  logout(userId: string) {
    SEED_AUDIT_LOGS.unshift({
      id: `aud-${SEED_AUDIT_LOGS.length + 1}`,
      actor_id: userId,
      actor_name: 'Authenticated User',
      action: 'LOGOUT',
      resource: '/auth/logout',
      result: 'SUCCESS',
      ip_address: '127.0.0.1',
      created_at: new Date().toISOString(),
    });
    return { success: true };
  }

  forgot_password(emailOrUsername: string) {
    SEED_AUDIT_LOGS.unshift({
      id: `aud-${SEED_AUDIT_LOGS.length + 1}`,
      actor_id: 'SYSTEM',
      actor_name: emailOrUsername,
      action: 'FORGOT_PASSWORD_REQUEST',
      resource: '/auth/forgot-password',
      result: 'SUCCESS',
      ip_address: '127.0.0.1',
      created_at: new Date().toISOString(),
    });
    return {
      success: true,
      message: 'If a matching account exists, a secure password reset link has been dispatched to the registered government email.',
    };
  }
}

export const auth_router = new AuthRouter();
