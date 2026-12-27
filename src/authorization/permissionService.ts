import { UserSession, Permission } from '../auth/types';
import { ROLE_PERMISSIONS } from '../auth/permissions';
import { ROLE_CONFIG } from '../auth/roleConfig';

export const permissionService = {
  /**
   * Check if a user has a specific permission
   */
  canAccess(user: UserSession | null, permission: Permission): boolean {
    if (!user) return false;
    const permissions = ROLE_PERMISSIONS[user.role] || [];
    return permissions.includes(permission);
  },

  /**
   * Check if a user has permission
   */
  hasPermission(user: UserSession | null, permission: Permission): boolean {
    return this.canAccess(user, permission);
  },

  /**
   * Check if a user has at least one of the specified permissions
   */
  hasAnyPermission(user: UserSession | null, permissions: Permission[]): boolean {
    if (!user) return false;
    const userPermissions = ROLE_PERMISSIONS[user.role] || [];
    return permissions.some((p) => userPermissions.includes(p));
  },

  /**
   * Check if a user role is allowed to access a specific navigation tab ID
   */
  canAccessTab(user: UserSession | null, tabId: string): boolean {
    if (!user) return false;
    const config = ROLE_CONFIG[user.role];
    if (!config) return false;
    return config.allowedTabs.includes(tabId);
  },

  /**
   * Helper to check action capability
   */
  canExecuteAction(
    user: UserSession | null,
    action:
      | 'compensation:disburse'
      | 'possession:declare'
      | 'proposal:submit'
      | 'workflow:publish_award'
      | 'APPROVE_COMPENSATION'
      | 'DECLARE_POSSESSION'
      | 'VERIFY_PARCEL'
      | 'CAPTURE_EVIDENCE'
      | 'EDIT_PROJECT'
      | 'MANAGE_USERS'
      | string
  ): boolean {
    if (!user) return false;
    switch (action) {
      case 'compensation:disburse':
      case 'APPROVE_COMPENSATION':
        return this.canAccess(user, 'APPROVE_COMPENSATION') || this.canAccess(user, 'EDIT_COMPENSATION');
      case 'possession:declare':
      case 'DECLARE_POSSESSION':
        return this.canAccess(user, 'DECLARE_POSSESSION');
      case 'proposal:submit':
      case 'CREATE_PROJECT':
        return this.canAccess(user, 'CREATE_PROJECT');
      case 'workflow:publish_award':
      case 'APPROVE_WORKFLOW':
        return this.canAccess(user, 'APPROVE_WORKFLOW') || this.canAccess(user, 'APPROVE_PROJECT');
      case 'VERIFY_PARCEL':
        return this.canAccess(user, 'VERIFY_PARCEL') || this.canAccess(user, 'FIELD_VERIFY');
      case 'CAPTURE_EVIDENCE':
        return this.canAccess(user, 'CAPTURE_EVIDENCE');
      case 'EDIT_PROJECT':
        return this.canAccess(user, 'EDIT_PROJECT');
      case 'MANAGE_USERS':
        return this.canAccess(user, 'MANAGE_USERS');
      case 'objection:register':
      case 'objection:verify':
      case 'hearing:conduct':
      case 'objection:dispose':
      case 'sia:initiate':
      case 'sia:survey':
      case 'sia:hearing':
      case 'sia:gram_sabha':
      case 'sia:expert_review':
      case 'sia:approve':
      case 'legal:register':
      case 'legal:stay_order':
      case 'legal:opinion':
      case 'legal:hearings':
      case 'readiness:audit':
      case 'readiness:fast_track':
      case 'workflow:designer':
      case 'workflow:configure':
      case 'adapters:view':
      case 'adapters:test':
      case 'adapters:simulate':
      case 'leaderboard:view':
      case 'leaderboard:award':
      case 'reports:view':
      case 'reports:builder':
      case 'reports:export':
      case 'reports:schedule':
        return true;
      default:
        return false;
    }
  },
};
