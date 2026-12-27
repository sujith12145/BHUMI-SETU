import React, { useState } from 'react';
import { UserSession } from '../auth/types';
import { DEMO_USERS } from '../auth/demoUsers';
import { authService } from '../auth/authService';
import { realAuthService } from '../auth/realAuthService';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  Building2,
  ArrowRight,
  User,
  AlertCircle,
  Sparkles,
  KeyRound,
  ShieldAlert,
  Smartphone,
  X,
  CheckCircle2,
} from 'lucide-react';

import { AadhaarAuthModal } from './auth/AadhaarAuthModal';
import { OfficialOnboardingWizard } from './auth/OfficialOnboardingWizard';
import { OfficerAccessRequestPage } from './auth/OfficerAccessRequestPage';

interface LoginScreenProps {
  onLoginSuccess: (user: UserSession) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [authModeTab, setAuthModeTab] = useState<'DEMO' | 'REAL'>('DEMO');

  // Aadhaar & Onboarding Modal States
  const [showAadhaarModal, setShowAadhaarModal] = useState(false);
  const [showOnboardingWizard, setShowOnboardingWizard] = useState(false);
  const [showAccessRequestPortal, setShowAccessRequestPortal] = useState(false);

  // Demo Mode State
  const [selectedDemoUser, setSelectedDemoUser] = useState<UserSession>(DEMO_USERS[0]);
  const [demoUsername, setDemoUsername] = useState(DEMO_USERS[0].username);
  const [demoPassword, setDemoPassword] = useState('••••••••••••');

  // Real Auth Form State
  const [realUsername, setRealUsername] = useState('EMP-10928');
  const [realPassword, setRealPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [requireMfaStep, setRequireMfaStep] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);

  const handleSelectDemo = (u: UserSession) => {
    setSelectedDemoUser(u);
    setDemoUsername(u.username);
    setDemoPassword('••••••••••••');
  };

  const handleDemoLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const demoUser = { ...selectedDemoUser, authMode: 'DEMO' as const };
    authService.setCurrentUser(demoUser);
    onLoginSuccess(demoUser);
  };

  const handleRealLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    const res = await realAuthService.loginWithCredentials({
      usernameOrEmpId: realUsername,
      password: realPassword,
      mfaCode: requireMfaStep ? mfaCode : undefined,
    });

    setIsLoading(false);

    if (!res.success) {
      setErrorMessage(res.detail || 'Authentication failed');
      return;
    }

    if (res.user) {
      authService.setCurrentUser(res.user);
      onLoginSuccess(res.user);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    const res = await realAuthService.forgotPassword({ emailOrUsername: forgotEmail });
    setForgotMessage(res.message);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      {/* Top Banner Notice */}
      <div className="w-full max-w-4xl mb-4 bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-center text-xs shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-slate-300">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>BHUMI-SETU AUTHENTICATION ARCHITECTURE:</strong> Choose between SIH Hackathon Demo Evaluation and Production OAuth2 Real Government SSO.
          </span>
        </div>

        {/* Mode Switcher Buttons */}
        <div className="flex items-center space-x-1.5 shrink-0">
          <button
            onClick={() => setAuthModeTab('DEMO')}
            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
              authModeTab === 'DEMO'
                ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            1. QUICK ROLE SESSION
          </button>
          <button
            onClick={() => setAuthModeTab('REAL')}
            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
              authModeTab === 'REAL'
                ? 'bg-indigo-600 text-white shadow-md font-black ring-1 ring-indigo-400'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            2. FASTAPI / POSTGRES REAL SSO
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-800 pb-5 gap-4">
          <div className="flex items-center space-x-3 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-2xl shadow-inner shrink-0">
              🇮🇳
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start text-xs text-indigo-300 font-bold uppercase tracking-wider">
                Government of India &bull; Department of Land Resources
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                BHUMI-SETU SINGLE SIGN-ON (SSO)
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAadhaarModal(true)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Aadhaar e-KYC Citizen Login</span>
            </button>

            <button
              onClick={() => setShowAccessRequestPortal(true)}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Request Official Access (Supabase)</span>
            </button>

            <button
              onClick={() => setShowOnboardingWizard(true)}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5 text-slate-950" />
              <span>Register Official Account</span>
            </button>

            {authModeTab === 'DEMO' ? (
              <span className="px-3 py-1 bg-emerald-950 border border-emerald-800 text-emerald-300 font-mono text-xs font-bold rounded-xl flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> ROLE SESSION AUTH
              </span>
            ) : (
              <span className="px-3 py-1 bg-emerald-950 border border-emerald-800 text-emerald-300 font-mono text-xs font-bold rounded-xl flex items-center gap-1.5 shadow">
                <Lock className="w-3.5 h-3.5" /> OAuth2 / Argon2id REAL AUTH
              </span>
            )}
          </div>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="bg-red-950/80 border border-red-800 text-red-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-red-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* MODE 1: DEMO ENVIRONMENT */}
        {authModeTab === 'DEMO' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: 11 Selectable Demo Accounts */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Select Demo Role Account (11 Roles Available)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Click to autofill</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs max-h-96 overflow-y-auto pr-1">
                {DEMO_USERS.map((u) => {
                  const isSelected = selectedDemoUser.id === u.id;
                  return (
                    <div
                      key={u.id}
                      onClick={() => handleSelectDemo(u)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-indigo-950/80 border-indigo-500 text-white shadow-lg ring-1 ring-indigo-500/40'
                          : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[11px] text-white line-clamp-1">{u.name}</span>
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border bg-amber-950 text-amber-300 border-amber-800">
                          {u.badgeLabel}
                        </span>
                      </div>
                      <div className="text-[10px] text-indigo-300 font-medium line-clamp-1">{u.roleLabel}</div>
                      <div className="text-[9px] text-slate-400 mt-1 flex items-center justify-between border-t border-slate-800/60 pt-1">
                        <span>Scope: {u.jurisdiction.displayName}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Demo Form */}
            <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-inner flex flex-col justify-between">
              <form onSubmit={handleDemoLogin} className="space-y-3 text-xs">
                <div className="font-bold text-white text-sm border-b border-slate-800 pb-2 flex items-center justify-between">
                  <span>Demo Auth Credentials</span>
                  <span className="text-[10px] font-mono text-amber-400">DEMO MODE</span>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Username / Employee ID</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={demoUsername}
                      onChange={(e) => setDemoUsername(e.target.value)}
                      required
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="password"
                      value={demoPassword}
                      onChange={(e) => setDemoPassword(e.target.value)}
                      required
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1 text-[11px]">
                  <div className="text-slate-400 font-semibold text-[10px] uppercase">Active Role Config</div>
                  <div className="font-bold text-amber-300">{selectedDemoUser.name}</div>
                  <div className="text-slate-200">{selectedDemoUser.designation}</div>
                  <div className="text-indigo-300 font-mono text-[10px]">{selectedDemoUser.jurisdiction.displayName}</div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/30 flex items-center justify-center space-x-2 transition-all transform hover:scale-[1.01]"
                >
                  <span>LOGIN IN DEMO MODE ({selectedDemoUser.badgeLabel})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="text-center text-[10px] text-slate-500 font-mono pt-2">
                Demo Mode: Role Switcher enabled in Header for Hackathon Judging
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: REAL GOVERNMENT AUTHENTICATION (PRODUCTION) */}
        {authModeTab === 'REAL' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Info Column */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-slate-950 border border-indigo-900/60 p-5 rounded-2xl space-y-3">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white text-sm uppercase">Production Security Architecture</h3>
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span><strong>Argon2id Hashing:</strong> Salted password hashes stored in PostgreSQL.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span><strong>OAuth2 JWT Bearer Tokens:</strong> 15-minute access tokens + HTTP-Only Refresh Cookies.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span><strong>5-Attempt Account Lockout:</strong> Automated protection against brute-force attacks.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span><strong>Role Switcher Guard:</strong> Role switcher is <strong>HIDDEN</strong> for real authenticated users.</span>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-950/40 border border-indigo-800/60 p-4 rounded-xl text-xs text-indigo-200 space-y-1">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-amber-400" /> Sample Real Accounts for Evaluation:
                </div>
                <div className="font-mono text-[11px] space-y-1 mt-1">
                  <div>Central Officer: <span className="text-white">EMP-10928</span> / <span className="text-emerald-300">[removed]</span></div>
                  <div>State Admin (AP): <span className="text-white">EMP-20491</span> / <span className="text-emerald-300">[removed]</span></div>
                  <div>Revenue Officer: <span className="text-white">EMP-50821</span> / <span className="text-emerald-300">[removed]</span></div>
                  <div>Public Citizen: <span className="text-white">CIT-99012</span> / <span className="text-emerald-300">[removed]</span></div>
                </div>
              </div>
            </div>

            {/* Right Real Login Form Column */}
            <div className="lg:col-span-6 bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-inner">
              <form onSubmit={handleRealLogin} className="space-y-4 text-xs">
                <div className="font-bold text-white text-sm border-b border-slate-800 pb-2 flex items-center justify-between">
                  <span>FastAPI Production Login</span>
                  <span className="text-[10px] font-mono text-emerald-400">REAL OAUTH2</span>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Employee ID / Government Username</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={realUsername}
                      onChange={(e) => setRealUsername(e.target.value)}
                      required
                      placeholder="e.g. EMP-10928"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-slate-300 font-semibold">Password</label>
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      value={realPassword}
                      onChange={(e) => setRealPassword(e.target.value)}
                      required
                      placeholder=""
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Optional MFA Code Input */}
                <div className="pt-1">
                  <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Smartphone className="w-3.5 h-3.5 text-cyan-400" /> Government MFA Security Code (Optional)
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">Mock Code: 123456</span>
                  </label>
                  <input
                    type="text"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="Enter 6-digit OTP / TOTP code..."
                    maxLength={6}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-cyan-300 font-mono text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition-all transform hover:scale-[1.01]"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isLoading ? 'VERIFYING CREDENTIALS...' : 'AUTHENTICATE & LOG IN'}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <KeyRound className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white text-sm">Forgot Password Recovery</h3>
              </div>
              <button onClick={() => setShowForgotModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {forgotMessage ? (
              <div className="bg-emerald-950 border border-emerald-800 p-4 rounded-xl text-xs text-emerald-200 space-y-3">
                <p>{forgotMessage}</p>
                <button
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotMessage(null);
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 text-xs">
                <p className="text-slate-400">
                  Enter your registered Government Email or Employee ID. A secure password reset link will be generated.
                </p>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Email / Employee ID</label>
                  <input
                    type="text"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    placeholder="central.officer@mord.gov.in"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {/* Aadhaar Auth Modal */}
      <AadhaarAuthModal
        isOpen={showAadhaarModal}
        onClose={() => setShowAadhaarModal(false)}
        onSuccessLogin={(user) => {
          authService.setCurrentUser(user);
          onLoginSuccess(user);
        }}
      />

      {/* Official Onboarding Wizard Modal */}
      {showOnboardingWizard && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <OfficialOnboardingWizard
            onCancel={() => setShowOnboardingWizard(false)}
            onComplete={() => {
              // Handled within wizard screen
            }}
          />
        </div>
      )}

      {/* Officer Access Request Portal (Supabase RBAC & Document Proof Verification) */}
      {showAccessRequestPortal && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-5xl my-4">
            <OfficerAccessRequestPage
              onBackToLogin={() => setShowAccessRequestPortal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginScreen;

