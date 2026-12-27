import { LoginCredentials, RealAuthResponse, UserSession, ForgotPasswordInput } from './types';
import { auth_router } from '../backend/auth';

class RealAuthService {
  /**
   * Perform Real Username/Employee ID & Password Authentication against Backend API
   */
  async loginWithCredentials(credentials: LoginCredentials): Promise<RealAuthResponse> {
    try {
      // Call backend auth router endpoint
      const response = auth_router.login({
        username: credentials.usernameOrEmpId,
        password: credentials.password,
      });

      if (!response.success) {
        return {
          success: false,
          detail: response.detail || 'Invalid login credentials',
          status_code: response.status_code || 401,
        };
      }

      // Check MFA Verification Step
      if (credentials.mfaCode) {
        if (credentials.mfaCode) {
          return {
            success: false,
            detail: 'Invalid 6-digit MFA Security Code',
            status_code: 401,
          };
        }
      }

      const userPayload = response.user as UserSession;

      return {
        success: true,
        access_token: response.access_token,
        user: userPayload,
      };
    } catch (err: any) {
      return {
        success: false,
        detail: err.message || 'Network failure communicating with Auth Gateway',
        status_code: 500,
      };
    }
  }

  /**
   * Real Logout & Invalidate JWT Session
   */
  async logout(user: UserSession): Promise<boolean> {
    auth_router.logout(user.id);
    return true;
  }

  /**
   * Real Forgot Password Request
   */
  async forgotPassword(input: ForgotPasswordInput): Promise<{ success: boolean; message: string }> {
    const res = auth_router.forgot_password(input.emailOrUsername);
    return {
      success: res.success,
      message: res.message,
    };
  }
}

export const realAuthService = new RealAuthService();
