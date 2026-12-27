import React from 'react';
import {
  LayoutDashboard,
  Building2,
  MapPin,
  Globe,
  BookOpen,
  FileSpreadsheet,
  GitMerge,
  FileCheck2,
  IndianRupee,
  Home,
  CheckSquare,
  AlertTriangle,
  Bell,
  Smartphone,
  Users,
  BarChart3,
  ShieldCheck,
  UserCheck,
  Lock,
  LogOut,
  BrainCircuit,
  Gavel,
  Scale,
  Zap,
  Server,
  Trophy,
  FileText,
  MessageSquare,
  Database,
  Search,
} from 'lucide-react';
import { UserSession } from '../auth/types';
import { ROLE_CONFIG } from '../auth/roleConfig';
import { useLanguage } from '../i18n/LanguageContext';

export type ScreenTab =
  | 'command-center'
  | 'project-twin'
  | 'ai'
  | 'gis-map'
  | 'geo-intelligence'
  | 'policy-intelligence'
  | 'land-records'
  | 'review'
  | 'proposals'
  | 'workflow'
  | 'workflow-designer'
  | 'documents'
  | 'compensation'
  | 'rr-center'
  | 'possession'
  | 'objections'
  | 'sia'
  | 'legal'
  | 'encumbrances'
  | 'readiness'
  | 'leaderboard'
  | 'action-center'
  | 'alerts-center'
  | 'field-pwa'
  | 'citizen'
  | 'analytics'
  | 'admin'
  | 'access-requests'
  | 'adapters'
  | 'digilocker-esign'
  | 'data-catalog'
  | 'reports'
  | 'notifications'
  | 'audit'
  | 'login';

export interface NavGroup {
  groupTitle: string;
  items: Array<{
    id: ScreenTab;
    label: string;
    icon: any;
    badge?: string | null;
    highlight?: boolean;
  }>;
}

interface SidebarProps {
  currentTab: ScreenTab;
  onSelectTab: (tab: ScreenTab) => void;
  criticalAlertCount: number;
  user: UserSession | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  criticalAlertCount,
  user,
}) => {
  const { t } = useLanguage();

  // Strict 10-Domain SIH Alignment Structure (Part 3 & Part 38)
  const navGroups: NavGroup[] = [
    {
      groupTitle: '01 OPERATIONS',
      items: [
        { id: 'command-center', label: t.nav.commandCenter || 'Command Center', icon: LayoutDashboard, badge: null },
        { id: 'project-twin', label: t.nav.projectTwin || 'Projects (Twin)', icon: Building2, badge: 'NH-48' },
        { id: 'workflow', label: t.nav.workflow || 'Acquisition Workflow', icon: GitMerge, badge: '14 Stage' },
        { id: 'proposals', label: t.nav.proposals || 'Statutory Proposals', icon: FileSpreadsheet, badge: 'Score' },
        { id: 'notifications', label: 'Notifications', icon: MessageSquare, badge: 'Gazette' },
        { id: 'objections', label: 'Objections & Hearings', icon: Gavel, badge: 'Sec 15' },
        { id: 'compensation', label: t.nav.compensation || 'Compensation & DBT', icon: IndianRupee, badge: 'Awards' },
        { id: 'rr-center', label: t.nav.rrCenter || 'R&R Management', icon: Home, badge: 'Families' },
        { id: 'possession', label: t.nav.possession || 'Possession & Handover', icon: CheckSquare, badge: 'Gate' },
        { id: 'legal', label: 'Legal Disputes & Stays', icon: Scale, badge: 'Courts' },
        { id: 'sia', label: 'SIA & Consultations', icon: Users, badge: 'Sec 4' },
        { id: 'encumbrances', label: 'Encumbrance & Mortgages', icon: Scale, badge: 'Sec 38' },
      ],
    },
    {
      groupTitle: '02 LAND RECORD INTELLIGENCE',
      items: [
        { id: 'land-records', label: t.nav.landRecords || 'Land Records Studio', icon: FileSpreadsheet, badge: '26018' },
        { id: 'review', label: 'Review Queue & Scrutiny', icon: UserCheck, badge: 'Review' },
      ],
    },
    {
      groupTitle: '03 GEOSPATIAL INTELLIGENCE',
      items: [
        { id: 'gis-map', label: t.nav.gisMap || 'GIS Command Centre', icon: MapPin, badge: 'PostGIS' },
        { id: 'geo-intelligence', label: t.nav.geoIntelligence || 'Geo-Intelligence Studio', icon: Globe, badge: '26015' },
      ],
    },
    {
      groupTitle: '04 AI / PREDICTIVE INTELLIGENCE',
      items: [
        { id: 'ai', label: 'Predictive Delay Risk', icon: BrainCircuit, badge: '25017' },
        { id: 'readiness', label: 'Readiness Engine', icon: Zap, badge: 'Score' },
        {
          id: 'action-center',
          label: t.nav.actionCenter || 'Executive Action Center',
          icon: AlertTriangle,
          badge: criticalAlertCount > 0 ? `${criticalAlertCount}` : null,
          highlight: true,
        },
        {
          id: 'alerts-center',
          label: 'Alerts & Escalations',
          icon: Bell,
          badge: criticalAlertCount > 0 ? `${criticalAlertCount}` : null,
          highlight: criticalAlertCount > 0,
        },
      ],
    },
    {
      groupTitle: '05 DOCUMENT INTELLIGENCE',
      items: [
        { id: 'documents', label: t.nav.documents || 'Document AI & OCR', icon: FileCheck2, badge: 'OCR' },
      ],
    },
    {
      groupTitle: '06 POLICY & RESEARCH INTELLIGENCE',
      items: [
        { id: 'policy-intelligence', label: t.nav.policyIntelligence || 'Policy & Research Hub', icon: BookOpen, badge: '26019' },
      ],
    },
    {
      groupTitle: '07 FIELD OPERATIONS',
      items: [
        { id: 'field-pwa', label: t.nav.fieldPwa || 'Field Operations PWA', icon: Smartphone, badge: 'Offline' },
      ],
    },
    {
      groupTitle: '08 CITIZEN TRANSPARENCY',
      items: [
        { id: 'citizen', label: t.nav.citizen || 'Citizen Public Portal', icon: Users, badge: 'Public' },
      ],
    },
    {
      groupTitle: '09 GOVERNANCE / AUDIT',
      items: [
        { id: 'audit', label: t.nav.audit || 'Immutable Audit Trail', icon: Lock, badge: 'SHA-256' },
        { id: 'reports', label: 'Report Studio & MIS', icon: FileText, badge: 'Studio' },
        { id: 'analytics', label: t.nav.analytics || 'National Analytics', icon: BarChart3, badge: 'MIS' },
        { id: 'data-catalog', label: 'Official Data Catalog', icon: Database, badge: 'Gov' },
      ],
    },
    {
      groupTitle: '10 ADMINISTRATION',
      items: [
        { id: 'admin', label: t.nav.admin || 'RBAC Governance', icon: ShieldCheck, badge: 'Admin' },
        { id: 'access-requests', label: 'Officer Access Requests', icon: UserCheck, badge: 'ID' },
        { id: 'adapters', label: 'Government API Adapters', icon: Server, badge: '7 APIs' },
        { id: 'digilocker-esign', label: 'DigiLocker & e-Sign', icon: FileCheck2, badge: 'PKI' },
        { id: 'workflow-designer', label: 'Workflow Designer', icon: GitMerge, badge: 'Config' },
        { id: 'leaderboard', label: 'Officer Gamification', icon: Trophy, badge: 'Ranks' },
      ],
    },
  ];

  // Filter allowed navigation items dynamically based on User Role config
  const allowedTabIds = user ? ROLE_CONFIG[user.role]?.allowedTabs || [] : [];

  return (
    <aside
      role="navigation"
      aria-label="Main Application Navigation"
      className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 min-h-[calc(100vh-61px)] p-3 font-sans"
    >
      <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-180px)] pr-1">
        <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between border-b border-slate-800/80 pb-1.5">
          <span>Assigned Workspace</span>
          <span className="text-amber-400 font-mono">{user?.badgeLabel || 'ADMIN'}</span>
        </div>

        {navGroups.map((group) => {
          const visibleItems = group.items.filter((item) => allowedTabIds.includes(item.id));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.groupTitle} className="space-y-1">
              <div className="px-3 text-[9px] font-black uppercase tracking-wider text-slate-500 font-mono">
                {group.groupTitle}
              </div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/30'
                        : item.highlight
                        ? 'bg-red-950/40 text-red-300 hover:bg-red-900/60 border border-red-800/40'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                          isActive
                            ? 'text-white'
                            : item.highlight
                            ? 'text-red-400'
                            : 'text-slate-400 group-hover:text-indigo-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0 ${
                          isActive
                            ? 'bg-indigo-700 text-white'
                            : item.highlight
                            ? 'bg-red-500 text-white animate-pulse'
                            : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Footer Info Box */}
      <div className="mt-3 pt-3 border-t border-slate-800 space-y-2">
        <button
          onClick={() => onSelectTab('login')}
          className="w-full flex items-center justify-center space-x-1.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg border border-slate-700 transition-all"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{user?.authMode === 'REAL' ? 'Log Out' : 'Switch Role Session'}</span>
        </button>

        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 text-[11px] text-slate-400">
          <div className="flex items-center justify-between font-bold text-slate-200 mb-0.5">
            <span className="flex items-center gap-1.5">
              <BrainCircuit className="w-3.5 h-3.5 text-amber-400" />
              <span>Jurisdiction Scope</span>
            </span>
            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border bg-emerald-950 text-emerald-300 border-emerald-800">
              {user?.authMode === 'REAL' ? 'GOV SSO' : 'OFFICIAL SESSION'}
            </span>
          </div>
          <p className="text-[10px] text-indigo-300 font-mono truncate">
            {user?.jurisdiction.displayName || 'National Scope'}
          </p>
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
          <span className="flex items-center gap-1">
            <Lock className="w-3 h-3 text-emerald-400" /> RBAC Enforced
          </span>
          <span className="font-mono">v2.4-GOV</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
