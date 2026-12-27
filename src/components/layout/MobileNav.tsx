import React from 'react';
import { Menu, X, ShieldCheck } from 'lucide-react';
import { ScreenTab } from '../Sidebar';

interface MobileNavProps {
  isOpen: boolean;
  onToggle: () => void;
  currentTab: ScreenTab;
  onSelectTab: (tab: ScreenTab) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  isOpen,
  onToggle,
  currentTab,
  onSelectTab,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md md:hidden flex flex-col">
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-xl">🇮🇳</span>
          <span className="font-bold text-white text-sm">BHUMI-SETU MOBILE</span>
        </div>
        <button onClick={onToggle} className="p-1 rounded-lg bg-slate-800 text-slate-300">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 space-y-2 overflow-y-auto flex-1">
        {[
          { id: 'command-center', label: 'Command Center' },
          { id: 'project-twin', label: 'Project Digital Twin' },
          { id: 'gis-map', label: 'GIS Land Intelligence' },
          { id: 'proposals', label: 'Proposal Wizard' },
          { id: 'workflow', label: 'Acquisition Workflow' },
          { id: 'documents', label: 'Smart Document AI' },
          { id: 'compensation', label: 'Compensation Center' },
          { id: 'rr-center', label: 'R&R Management' },
          { id: 'possession', label: 'Possession Checklist' },
          { id: 'action-center', label: 'Action Center & AI' },
          { id: 'field-pwa', label: 'Field Operations PWA' },
          { id: 'citizen', label: 'Citizen Portal' },
          { id: 'analytics', label: 'Analytics & MIS' },
          { id: 'admin', label: 'RBAC Governance' },
          { id: 'audit', label: 'Immutable Audit Log' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => {
              onSelectTab(item.id as ScreenTab);
              onToggle();
            }}
            className={`w-full text-left p-3 rounded-xl text-xs font-bold transition-all ${
              currentTab === item.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};
