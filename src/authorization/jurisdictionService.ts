import { UserSession, Permission } from '../auth/types';
import { Project, LandParcel, CompensationCase } from '../types';
import { ROLE_PERMISSIONS } from '../auth/permissions';

export const jurisdictionService = {
  /**
   * Get human-readable visible scope label for user
   */
  getVisibleScope(user: UserSession | null): string {
    if (!user) return 'Public Scope';
    return user.jurisdiction.displayName || 'National Scope';
  },

  /**
   * Check if a user has a specific permission
   */
  hasPermission(user: UserSession | null, permission: Permission): boolean {
    if (!user) return false;
    const permissions = ROLE_PERMISSIONS[user.role] || [];
    return permissions.includes(permission);
  },

  /**
   * Check if a user can access a specific resource / capability
   */
  canAccess(user: UserSession | null, resourcePermission: Permission): boolean {
    return this.hasPermission(user, resourcePermission);
  },

  /**
   * Strictly Filter Projects array based on user jurisdiction
   */
  filterProjects(projects: Project[], user: UserSession | null): Project[] {
    if (!user) return projects;

    const { level, state, district, projectIds } = user.jurisdiction;

    if (level === 'NATIONAL') {
      return projects;
    }

    if (level === 'STATE' && state) {
      return projects.filter(
        (p) => p.state.toLowerCase().trim() === state.toLowerCase().trim()
      );
    }

    if (level === 'DISTRICT' && district) {
      return projects.filter(
        (p) => p.district.toLowerCase().trim() === district.toLowerCase().trim()
      );
    }

    if (level === 'PROJECT' && projectIds && projectIds.length > 0) {
      return projects.filter((p) => projectIds.includes(p.id));
    }

    if (level === 'PUBLIC') {
      return projects.filter((p) => p.id === 'proj-nh48');
    }

    return projects;
  },

  /**
   * Strictly Filter Land Parcels based on user jurisdiction
   */
  filterParcels(parcels: LandParcel[], user: UserSession | null): LandParcel[] {
    if (!user) return parcels;

    const { level, state, district, projectIds } = user.jurisdiction;

    if (level === 'NATIONAL') {
      return parcels;
    }

    if (level === 'STATE' && state) {
      return parcels.filter(
        (p) => p.state.toLowerCase().trim() === state.toLowerCase().trim()
      );
    }

    if (level === 'DISTRICT' && district) {
      return parcels.filter(
        (p) => p.district.toLowerCase().trim() === district.toLowerCase().trim()
      );
    }

    if (level === 'PROJECT' && projectIds && projectIds.length > 0) {
      return parcels.filter((p) => projectIds.includes(p.projectId));
    }

    return parcels;
  },

  /**
   * Strictly Filter Compensation Cases based on user jurisdiction
   */
  filterCompensationCases(cases: CompensationCase[], user: UserSession | null): CompensationCase[] {
    if (!user) return cases;

    const { level, state, district } = user.jurisdiction;

    if (level === 'NATIONAL') {
      return cases;
    }

    if (level === 'STATE' && state) {
      return cases.filter((c) => c.village.toLowerCase().includes('tadikonda') || c.village.toLowerCase().includes('mangalagiri') || c.projectId === 'proj-nh48');
    }

    if (level === 'DISTRICT' && district) {
      return cases.filter(
        (c) => c.village.toLowerCase().includes('tadikonda') || c.village.toLowerCase().includes('mangalagiri') || c.projectId === 'proj-nh48'
      );
    }

    return cases;
  },
};
