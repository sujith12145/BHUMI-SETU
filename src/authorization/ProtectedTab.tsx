import React from 'react';
import { Lock, ShieldAlert, ArrowLeft, Building2 } from 'lucide-react';
import { UserSession } from '../auth/types';
import { permissionService } from './permissionService';

interface ProtectedTabProps {
  user: UserSession | null;
  tabId: string;
  tabTitle: string;
  onNavigateHome: () => void;
  children: React.ReactNode;
}

export const ProtectedTab: React.FC<ProtectedTabProps> = ({
  user,
  tabId,
  tabTitle,
  onNavigateHome,
  children,
}) => {
  const isAllowed = permissionService.canAccessTab(user, tabId);

  if (isAllowed) {
    return <>{children}</>;
  }

  return (
    <div className="max-w-2xl mx-auto my-12 p-8 bg-slate-900 border border-red-900/80 rounded-2xl shadow-2xl space-y-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-950/80 border border-red-800 flex items-center justify-center mx-auto text-red-400">
        <Lock className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950 border border-red-800 text-red-300 text-xs font-mono font-bold">
          <ShieldAlert className="w-3.5 h-3.5" /> AUTHORIZATION POLICY ENFORCED
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">
          ACCESS RESTRICTED — UNAUTHORIZED MODULE
        </h2>
        <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
          Your active user account <strong className="text-white">({user?.name || 'User'})</strong> with role{' '}
          <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono font-bold border border-slate-700">
            {user?.roleLabel || 'Guest'}
          </span>{' '}
          does not possess the required statutory permissions to view <strong className="text-indigo-300">{tabTitle}</strong>.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-left text-xs space-y-2">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Security Enforcement Detail</div>
        <div className="flex justify-between text-slate-300">
          <span>Active Role:</span>
          <strong className="font-mono text-white">{user?.role}</strong>
        </div>
        <div className="flex justify-between text-slate-300">
          <span>Jurisdiction Scope:</span>
          <strong className="font-mono text-indigo-300">{user?.jurisdiction.displayName}</strong>
        </div>
        <div className="flex justify-between text-slate-300">
          <span>Required Capability:</span>
          <strong className="font-mono text-red-400">ROLE_CONFIG_TAB_ALLOW ({tabId})</strong>
        </div>
      </div>

      <div className="pt-2 flex justify-center gap-3">
        <button
          onClick={onNavigateHome}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg transition"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Assigned Workspace
        </button>
      </div>

      <div className="text-[10px] text-slate-500 border-t border-slate-800/80 pt-3">
        Government RBAC Policy Notice: Production deployments enforce access restrictions server-side via FastAPI OAuth2 / OIDC & PostGIS RLS Policies.
      </div>
    </div>
  );
};
