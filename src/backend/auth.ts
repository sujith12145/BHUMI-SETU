import { SEED_AUDIT_LOGS } from './seed';

export class AuthRouter {
  // Archived demo accounts cannot authenticate or issue tokens.
  login(_payload: { username?: string; password?: string }, _clientIp?: string) {
    return { success: false, status_code: 410, detail: 'Use the BhumiSetu staff register to sign in.' };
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

  forgot_password(_emailOrUsername: string) {
    return { success: false, message: 'Contact the staff register administrator to reset access.' };
  }
}

export const auth_router = new AuthRouter();
