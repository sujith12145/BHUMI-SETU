import React, { useState } from 'react';
import { Header } from '../Header';
import { Sidebar, ScreenTab } from '../Sidebar';
import { MobileNav } from './MobileNav';
import { Breadcrumb } from './Breadcrumb';
import { UserSession } from '../../auth/types';
import { Menu } from 'lucide-react';

interface GlobalShellProps {
  currentTab: ScreenTab;
  onSelectTab: (tab: ScreenTab) => void;
  currentUser: UserSession;
  onSelectDemoUser: (user: UserSession) => void;
  unreadAlertsCount: number;
  onOpenAlerts: () => void;
  onOpenSearch?: () => void;
  breadcrumbs: string[];
  children: React.ReactNode;
}

export const GlobalShell: React.FC<GlobalShellProps> = ({
  currentTab,
  onSelectTab,
  currentUser,
  onSelectDemoUser,
  unreadAlertsCount,
  onOpenAlerts,
  onOpenSearch,
  breadcrumbs,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <div className="sticky top-0 z-40">
        <Header
          user={currentUser}
          onSelectDemoUser={onSelectDemoUser}
          unreadAlertsCount={unreadAlertsCount}
          onOpenAlerts={onOpenAlerts}
          onOpenSearch={onOpenSearch}
          onTabChange={(tab) => onSelectTab(tab as ScreenTab)}
        />
      </div>

      {/* Mobile Top Toggle Bar */}
      <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex items-center space-x-2 text-xs text-indigo-400 font-bold bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700"
        >
          <Menu className="w-4 h-4" />
          <span>Open Menu Navigation</span>
        </button>
        <span className="text-[10px] font-mono text-slate-400 uppercase">{currentTab}</span>
      </div>

      {/* Main Shell Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <Sidebar
            currentTab={currentTab}
            onSelectTab={onSelectTab}
            criticalAlertCount={unreadAlertsCount}
            user={currentUser}
          />
        </div>

        {/* Mobile Navigation Drawer */}
        <MobileNav
          isOpen={mobileMenuOpen}
          onToggle={() => setMobileMenuOpen(false)}
          currentTab={currentTab}
          onSelectTab={onSelectTab}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-61px)] space-y-4">
          <Breadcrumb items={breadcrumbs} />
          {children}
        </main>
      </div>
    </div>
  );
};
