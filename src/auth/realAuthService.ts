import { LoginCredentials, RealAuthResponse, UserSession, ForgotPasswordInput } from './types';
import { auth_router } from '../backend/auth';

class RealAuthService {
  async loginWithCredentials(_credentials: LoginCredentials): Promise<RealAuthResponse> {
    return auth_router.login({});
  }

  async logout(user: UserSession): Promise<boolean> {
    auth_router.logout(user.id);
    return true;
  }

  /**
   * Real Forgot Password Request
   */
  async forgotPassword(input: ForgotPasswordInput): Promise<{ success: boolean; message: string }> {
    const res = auth_router.forgot_password('');
    return {
      success: res.success,
      message: res.message,
    };
  }
}

export const realAuthService = new RealAuthService();
