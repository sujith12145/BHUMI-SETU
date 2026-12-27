import React from 'react';
import { ShieldX, Lock, UserCheck, ArrowLeft, KeyRound } from 'lucide-react';
import { UserSession } from '../../auth/types';
import { ScreenTab } from '../Sidebar';

interface Error403Props {
  user: UserSession;
  onNavigateTab: (tab: ScreenTab) => void;
  requiredRole?: string;
  moduleTitle?: string;
}

export const Error403: React.FC<Error403Props> = ({
  user,
  onNavigateTab,
  requiredRole = 'Higher Administrative Authority',
  moduleTitle = 'Restricted Governance Module',
}) => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 max-w-xl w-full text-center shadow-2xl space-y-6 relative overflow-hidden">
        {/* Ambient Red Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* 403 Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-800 text-red-300 text-xs font-mono font-bold">
          <Lock className="w-3.5 h-3.5 text-red-400" />
          <span>HTTP 403 — JURISDICTIONAL ACCESS RESTRICTED</span>
        </div>

        {/* Icon */}
        <div className="w-20 h-20 rounded-3xl bg-slate-950 border border-red-900/60 flex items-center justify-center mx-auto text-red-400 shadow-inner">
          <ShieldX className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            ACCESS RESTRICTED
          </h1>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Your current role <strong className="text-red-300 font-mono">{user.role}</strong> does not possess statutory authorization to inspect or execute actions within <strong className="text-white">{moduleTitle}</strong>.
          </p>
        </div>

        {/* Current Active Role Details */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400 font-bold">Active User Identity:</span>
            <span className="text-white font-bold">{user.name}</span>
          </div>
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400 font-bold">Jurisdiction Level:</span>
            <span className="font-mono text-indigo-400 font-bold">{user.jurisdiction.displayName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-bold">Required Level:</span>
            <span className="text-amber-400 font-bold font-mono">{requiredRole}</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => onNavigateTab('login')}
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center space-x-2 transition-all"
          >
            <KeyRound className="w-4 h-4 text-amber-400" />
            <span>Switch Official User Role</span>
          </button>

          <button
            onClick={() => onNavigateTab('command-center')}
            className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
