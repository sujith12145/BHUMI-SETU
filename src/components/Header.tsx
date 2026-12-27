import React from 'react';
import { Bell, Search, ShieldCheck, MapPin, ChevronDown, UserCheck, Sparkles, Lock, Globe } from 'lucide-react';
import { UserSession } from '../auth/types';
import { DEMO_USERS } from '../auth/demoUsers';
import { useLanguage } from '../i18n/LanguageContext';
import { SupportedLanguage } from '../i18n/translations';
import { NotificationBell } from './notifications/NotificationBell';

interface HeaderProps {
  user: UserSession;
  onSelectDemoUser: (user: UserSession) => void;
  unreadAlertsCount: number;
  onOpenAlerts: () => void;
  onTabChange?: (tabId: string) => void;
  onOpenSearch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onSelectDemoUser,
  unreadAlertsCount,
  onOpenAlerts,
  onTabChange,
  onOpenSearch,
}) => {
  const { language, setLanguage, t, options, currentLanguageOption } = useLanguage();

  return (
    <header
      role="banner"
      aria-label="Application Header"
      className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-2.5 flex items-center justify-between shadow-lg font-sans"
    >
      {/* Brand & Emblem */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-indigo-600 to-emerald-500 p-0.5 shadow-md shadow-indigo-500/20 shrink-0">
          <div className="w-full h-full bg-slate-900 rounded-[9px] flex items-center justify-center">
            <span className="text-xl font-black text-amber-400">🇮🇳</span>
          </div>
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-1.5">
              {t.appTitle} <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono font-bold">v2.4-PROD</span>
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 font-medium hidden sm:block">{t.appSubtitle}</p>
        </div>
      </div>

      {/* Center Search & Context Scope */}
      <div className="hidden md:flex items-center space-x-3 flex-1 max-w-xl mx-6">
        <div className="relative w-full cursor-pointer" onClick={onOpenSearch}>
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-amber-400" />
          <input
            type="text"
            readOnly
            onClick={onOpenSearch}
            placeholder="Search projects, parcels, documents, notifications... (Ctrl+K)"
            className="w-full bg-slate-800/90 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/80 rounded-xl pl-9 pr-14 py-1.5 text-xs text-slate-200 placeholder-slate-400 cursor-pointer focus:outline-none transition-all font-mono shadow-inner"
          />
          <kbd className="absolute right-2.5 top-2 px-1.5 py-0.5 text-[9px] font-mono font-bold text-amber-300 bg-slate-950 border border-slate-700 rounded shadow">
            Ctrl+K
          </kbd>
        </div>
        <div className="flex items-center text-[11px] text-slate-300 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 whitespace-nowrap">
          <MapPin className="w-3.5 h-3.5 text-amber-400 mr-1.5 shrink-0" />
          <span>Scope: <strong className="text-white font-mono">{user.jurisdiction.displayName}</strong></span>
        </div>
      </div>

      {/* Right Controls: Language Switcher, Notifications & Demo Role Switcher Dropdown */}
      <div className="flex items-center space-x-2.5">
        {/* Language Switcher Dropdown */}
        <div className="relative group">
          <div className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 cursor-pointer transition-all">
            <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="font-mono text-xs font-bold text-white hidden sm:inline">{currentLanguageOption.flag} {currentLanguageOption.nativeName}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>

          <div className="absolute right-0 mt-1.5 w-44 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl py-1.5 hidden group-hover:block z-50 animate-in fade-in-50 duration-150">
            <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 mb-1">
              Select Language (bilingual)
            </div>
            {options.map((opt) => {
              const isSelected = language === opt.code;
              return (
                <button
                  key={opt.code}
                  onClick={() => setLanguage(opt.code as SupportedLanguage)}
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-800 transition-colors ${
                    isSelected ? 'bg-cyan-950/80 text-cyan-300 font-bold' : 'text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{opt.flag}</span>
                    <span>{opt.nativeName}</span>
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase font-mono">{opt.code}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Notification Bell */}
        <NotificationBell onNavigateToNotifications={() => onTabChange && onTabChange('notifications')} />

        {/* User Account Controls: Demo Role Switcher vs Real Auth Static Badge */}
        {user.authMode === 'REAL' ? (
          <div className="flex items-center space-x-2 bg-indigo-950/80 border border-indigo-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-200 shadow">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="text-left leading-tight hidden sm:block">
              <div className="font-bold text-white text-xs truncate max-w-[130px]">{user.name}</div>
              <div className="text-[10px] text-emerald-300 font-mono font-semibold flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" /> REAL SSO (OFFICIAL)
              </div>
            </div>
          </div>
        ) : (
          <div className="relative group">
            <div className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 cursor-pointer transition-all">
              <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-left leading-tight hidden sm:block">
                <div className="font-bold text-white text-xs truncate max-w-[130px]">{user.name}</div>
                <div className="text-[10px] text-amber-300 font-mono font-semibold">{user.badgeLabel}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </div>

            {/* Dropdown Menu (Demo Mode Only) */}
            <div className="absolute right-0 mt-1.5 w-72 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl py-2 hidden group-hover:block z-50 animate-in fade-in-50 duration-150">
              <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" /> {t.header.switchRole}
                  </div>
                  <div className="text-[11px] font-bold text-white mt-0.5">{user.name}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[9px] font-bold border border-amber-800">
                  DEMO MODE
                </span>
              </div>

              <div className="py-1 max-h-72 overflow-y-auto">
                {DEMO_USERS.map((demo) => {
                  const isCurrent = user.id === demo.id;
                  return (
                    <button
                      key={demo.id}
                      onClick={() => onSelectDemoUser(demo)}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-slate-800 transition-colors ${
                        isCurrent ? 'bg-indigo-950/80 text-white font-bold' : 'text-slate-300'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] font-semibold text-slate-200">{demo.roleLabel}</div>
                        <div className="text-[9px] text-slate-400 font-mono">{demo.jurisdiction.displayName}</div>
                      </div>
                      {isCurrent && <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="px-3.5 py-2 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-400" /> Role Switcher enabled for Hackathon
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
