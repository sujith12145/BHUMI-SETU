import { UserSession } from './types';
import { DEMO_USERS } from './demoUsers';

let activeSession: UserSession = DEMO_USERS[0]; // Default: Central Officer in Demo Mode

export const authService = {
  /**
   * Get currently authenticated user session
   */
  getCurrentUser(): UserSession {
    return activeSession;
  },

  /**
   * Set active user session
   */
  setCurrentUser(user: UserSession): void {
    activeSession = user;
  },

  /**
   * Check if current session is Real Auth vs Demo
   */
  isRealAuth(user: UserSession = activeSession): boolean {
    return user.authMode === 'REAL';
  },

  /**
   * Check if current session is Demo Mode
   */
  isDemoMode(user: UserSession = activeSession): boolean {
    return user.authMode === 'DEMO';
  },

  /**
   * Login using demo user ID
   */
  loginAsDemoUser(userId: string): UserSession {
    const found = DEMO_USERS.find((u) => u.id === userId);
    if (found) {
      activeSession = { ...found, authMode: 'DEMO' };
      return activeSession;
    }
    return activeSession;
  },

  /**
   * Login by role string
   */
  loginByRole(role: string): UserSession {
    const found = DEMO_USERS.find((u) => u.role === role);
    if (found) {
      activeSession = { ...found, authMode: 'DEMO' };
      return activeSession;
    }
    return activeSession;
  },

  /**
   * Get list of all demo user accounts
   */
  getDemoUsers(): UserSession[] {
    return DEMO_USERS;
  },
};
