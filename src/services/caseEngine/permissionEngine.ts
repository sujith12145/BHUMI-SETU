// ============================================================================
// BHUMI-SETU — ACTION-LEVEL PERMISSION ENGINE
// Granular Action Permissions & Role Boundaries Matrix
// ============================================================================

import { Role } from '../../auth/types';
import { ActionPermission } from '../../types/acquisitionCaseTypes';

export const ROLE_ACTION_PERMISSIONS: Record<Role, ActionPermission[]> = {
  CENTRAL_MINISTRY: [
    'parcel.read',
    'document.upload',
    'document.verify',
    'workflow.advance',
    'workflow.override',
    'audit.read',
  ],
  STATE_ADMIN: [
    'parcel.read',
    'document.upload',
    'document.verify',
    'workflow.advance',
    'workflow.override',
    'access_request.approve',
    'audit.read',
  ],
  DISTRICT_AUTHORITY: [
    'parcel.read',
    'document.upload',
    'document.verify',
    'award.review',
    'award.approve',
    'workflow.advance',
    'workflow.override',
    'access_request.approve',
    'audit.read',
  ],
  LAO: [
    'parcel.read',
    'document.upload',
    'document.verify',
    'objection.create',
    'objection.resolve',
    'hearing.schedule',
    'award.review',
    'workflow.advance',
    'audit.read',
  ],
  REVENUE_OFFICER: [
    'parcel.read',
    'parcel.verify',
    'parcel.correct',
    'document.upload',
    'document.verify',
    'audit.read',
  ],
  RR_OFFICER: [
    'parcel.read',
    'rr.assess',
    'rr.approve',
    'document.upload',
    'audit.read',
  ],
  FINANCE_OFFICER: [
    'parcel.read',
    'compensation.assess',
    'compensation.approve',
    'payment.reconcile',
    'document.upload',
    'audit.read',
  ],
  PROJECT_AGENCY: [
    'parcel.read',
    'document.upload',
    'workflow.advance',
    'audit.read',
  ],
  FIELD_OFFICER: [
    'parcel.read',
    'possession.capture',
    'document.upload',
    'audit.read',
  ],
  AUDITOR: [
    'parcel.read',
    'audit.read',
  ],
  CITIZEN: [
    'parcel.read',
    'objection.create',
  ],
};

export class PermissionEngine {
  /**
   * Check if a role possesses an action-level permission
   */
  public hasPermission(role: Role, permission: ActionPermission): boolean {
    const permissions = ROLE_ACTION_PERMISSIONS[role] || [];
    return permissions.includes(permission);
  }

  /**
   * Check if an actor has jurisdiction to act on an acquisition case
   */
  public hasJurisdiction(
    userRole: Role,
    userJurisdiction: { level?: string; state?: string; district?: string },
    caseLocation: { state: string; district: string }
  ): boolean {
    if (userRole === 'CENTRAL_MINISTRY' || userRole === 'AUDITOR') {
      return true;
    }
    if (userRole === 'STATE_ADMIN') {
      return !userJurisdiction.state || userJurisdiction.state.toLowerCase() === caseLocation.state.toLowerCase();
    }
    // District / Local roles
    if (userJurisdiction.district) {
      return userJurisdiction.district.toLowerCase() === caseLocation.district.toLowerCase();
    }
    return true;
  }
}

export const permissionEngine = new PermissionEngine();
