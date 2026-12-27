import React, { useState } from 'react';
import {
  alertNotificationService,
  WorkflowAlert,
  AlertSeverity,
  AlertCategory,
  AlertStatus,
} from '../services/alertNotificationService';
import {
  Bell,
  AlertTriangle,
  ShieldAlert,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  ChevronRight,
  X,
  Send,
  Users,
  FileText,
  Zap,
  Filter,
  RefreshCw,
  MessageSquare,
  BarChart3,
} from 'lucide-react';

interface AlertsCenterProps {
  onNavigateTab?: (tab: any) => void;
}

const SEVERITY_STYLES: Record<AlertSeverity, { bg: string; border: string; badge: string; text: string; icon: string }> = {
  CRITICAL: {
    bg: 'bg-red-950/40',
    border: 'border-red-700',
    badge: 'bg-red-600 text-white',
    text: 'text-red-300',
    icon: 'text-red-400',
  },
  HIGH: {
    bg: 'bg-amber-950/30',
    border: 'border-amber-700',
    badge: 'bg-amber-600 text-white',
    text: 'text-amber-300',
    icon: 'text-amber-400',
  },
  MEDIUM: {
    bg: 'bg-yellow-950/20',
    border: 'border-yellow-700/50',
    badge: 'bg-yellow-600 text-white',
    text: 'text-yellow-300',
    icon: 'text-yellow-400',
  },
  LOW: {
    bg: 'bg-blue-950/20',
    border: 'border-blue-700/50',
    badge: 'bg-blue-700 text-white',
    text: 'text-blue-300',
    icon: 'text-blue-400',
  },
  INFO: {
    bg: 'bg-slate-900',
    border: 'border-slate-700',
    badge: 'bg-slate-700 text-slate-200',
    text: 'text-slate-300',
    icon: 'text-slate-400',
  },
};

const STATUS_BADGE: Record<AlertStatus, string> = {
  ACTIVE: 'bg-red-500/20 text-red-300 border-red-700',
  ACKNOWLEDGED: 'bg-amber-500/20 text-amber-300 border-amber-700',
  ESCALATED: 'bg-purple-500/20 text-purple-300 border-purple-700',
  RESOLVED: 'bg-emerald-500/20 text-emerald-300 border-emerald-700',
};

export const AlertsCenter: React.FC<AlertsCenterProps> = ({ onNavigateTab }) => {
  const [alerts, setAlerts] = useState<WorkflowAlert[]>(alertNotificationService.getAllAlerts());
  const [selectedAlert, setSelectedAlert] = useState<WorkflowAlert | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ACTIVE');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'alerts' | 'escalation' | 'summary'>('alerts');

  const refresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setAlerts(alertNotificationService.getAllAlerts());
      setIsRefreshing(false);
    }, 500);
  };

  const handleAcknowledge = (id: string) => {
    alertNotificationService.acknowledgeAlert(id, 'Current Officer');
    setAlerts(alertNotificationService.getAllAlerts());
    if (selectedAlert?.id === id) {
      setSelectedAlert(alertNotificationService.getAlertById(id) || null);
    }
  };

  const handleResolve = (id: string) => {
    alertNotificationService.resolveAlert(id);
    setAlerts(alertNotificationService.getAllAlerts());
    setSelectedAlert(null);
  };

  const handleEscalate = (id: string) => {
    alertNotificationService.escalateAlert(id);
    setAlerts(alertNotificationService.getAllAlerts());
    if (selectedAlert?.id === id) {
      setSelectedAlert(alertNotificationService.getAlertById(id) || null);
    }
  };

  const filteredAlerts = alerts.filter((a) => {
    const matchSeverity = filterSeverity === 'ALL' || a.severity === filterSeverity;
    const matchStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'ACTIVE' && (a.status === 'ACTIVE' || a.status === 'ESCALATED')) ||
      a.status === filterStatus;
    const matchCategory = filterCategory === 'ALL' || a.category === filterCategory;
    return matchSeverity && matchStatus && matchCategory;
  });

  const criticalCount = alerts.filter((a) => a.severity === 'CRITICAL' && a.status !== 'RESOLVED').length;
  const activeCount = alerts.filter((a) => a.status === 'ACTIVE' || a.status === 'ESCALATED').length;
  const escalatedCount = alerts.filter((a) => a.status === 'ESCALATED').length;
  const resolvedToday = alerts.filter((a) => a.status === 'RESOLVED').length;

  return (
    <div className="space-y-5 font-sans">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="w-6 h-6 text-amber-400" />
            <h1 className="text-xl font-black text-white uppercase tracking-tight">
              AUTOMATED ALERTS & ESCALATION CENTER
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            SLA breach detection · Auto-escalation routing · Multi-channel notifications · Real-time workflow governance
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="text-center bg-red-950/50 border border-red-800 rounded-lg px-3 py-1.5">
            <div className="text-xl font-black text-red-300">{criticalCount}</div>
            <div className="text-[10px] text-red-400 font-mono">CRITICAL</div>
          </div>
          <div className="text-center bg-amber-950/40 border border-amber-800 rounded-lg px-3 py-1.5">
            <div className="text-xl font-black text-amber-300">{activeCount}</div>
            <div className="text-[10px] text-amber-400 font-mono">ACTIVE</div>
          </div>
          <div className="text-center bg-purple-950/40 border border-purple-800 rounded-lg px-3 py-1.5">
            <div className="text-xl font-black text-purple-300">{escalatedCount}</div>
            <div className="text-[10px] text-purple-400 font-mono">ESCALATED</div>
          </div>
          <div className="text-center bg-emerald-950/40 border border-emerald-800 rounded-lg px-3 py-1.5">
            <div className="text-xl font-black text-emerald-300">{resolvedToday}</div>
            <div className="text-[10px] text-emerald-400 font-mono">RESOLVED</div>
          </div>
          <button
            onClick={refresh}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 text-slate-400 hover:text-white transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 text-xs font-mono">
        {(['alerts', 'escalation', 'summary'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg font-bold transition-all capitalize ${
              activeTab === tab
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab === 'alerts' ? '1. Live Alert Feed' : tab === 'escalation' ? '2. Escalation Matrix' : '3. Summary & Stats'}
          </button>
        ))}
      </div>

      {activeTab === 'alerts' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Alert List */}
          <div className="lg:col-span-3 space-y-3">
            {/* Filters */}
            <div className="flex flex-wrap gap-2 items-center text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-300 rounded px-2 py-1 text-xs"
              >
                <option value="ALL">All Severity</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-300 rounded px-2 py-1 text-xs"
              >
                <option value="ACTIVE">Active + Escalated</option>
                <option value="ALL">All Status</option>
                <option value="ACKNOWLEDGED">Acknowledged</option>
                <option value="RESOLVED">Resolved</option>
              </select>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-300 rounded px-2 py-1 text-xs"
              >
                <option value="ALL">All Categories</option>
                <option value="SLA_BREACH">SLA Breach</option>
                <option value="SLA_WARNING">SLA Warning</option>
                <option value="AWARD_OVERDUE">Award Overdue</option>
                <option value="COURT_INJUNCTION">Court Injunction</option>
                <option value="COMPENSATION_PENDING">Compensation</option>
                <option value="TITLE_DISPUTE">Title Dispute</option>
                <option value="POSSESSION_BLOCKED">Possession Blocked</option>
                <option value="RISK_ESCALATION">Risk Escalation</option>
              </select>
              <span className="ml-auto text-slate-500 font-mono">{filteredAlerts.length} alerts</span>
            </div>

            {filteredAlerts.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-sm">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                No alerts match selected filters.
              </div>
            ) : (
              filteredAlerts.map((alert) => {
                const s = SEVERITY_STYLES[alert.severity];
                return (
                  <button
                    key={alert.id}
                    onClick={() => setSelectedAlert(alert)}
                    className={`w-full text-left p-4 rounded-xl border ${s.bg} ${s.border} hover:ring-1 hover:ring-white/10 transition-all ${
                      selectedAlert?.id === alert.id ? 'ring-2 ring-white/20' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${s.badge}`}>
                            {alert.severity}
                          </span>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${STATUS_BADGE[alert.status]}`}>
                            {alert.status}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {alertNotificationService.getCategoryLabel(alert.category)}
                          </span>
                        </div>
                        <p className={`text-sm font-bold ${s.text} leading-tight`}>{alert.title}</p>
                        <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{alert.description}</p>
                        <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-500">
                          <span>{alert.projectName}</span>
                          {alert.slaDaysOverdue !== undefined && alert.slaDaysOverdue > 0 && (
                            <span className="text-red-400 font-bold">
                              +{alert.slaDaysOverdue}d OVERDUE
                            </span>
                          )}
                          {alert.affectedCount && (
                            <span>
                              {alert.affectedCount} {alert.affectedUnit}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-600 shrink-0 mt-1" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Alert Detail Panel */}
          <div className="lg:col-span-2">
            {selectedAlert ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 sticky top-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${SEVERITY_STYLES[selectedAlert.severity].badge}`}>
                      {selectedAlert.severity}
                    </span>
                    <span className={`ml-2 text-[10px] font-mono px-2 py-0.5 rounded border ${STATUS_BADGE[selectedAlert.status]}`}>
                      {selectedAlert.status}
                    </span>
                  </div>
                  <button onClick={() => setSelectedAlert(null)} className="text-slate-500 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <h3 className="text-sm font-black text-white leading-tight">{selectedAlert.title}</h3>
                  <p className="text-xs text-slate-400 mt-2">{selectedAlert.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-950 rounded-lg p-2">
                    <div className="text-[10px] text-slate-500 mb-0.5">Project</div>
                    <div className="text-slate-200 font-medium text-[11px] leading-tight">{selectedAlert.projectName}</div>
                  </div>
                  <div className="bg-slate-950 rounded-lg p-2">
                    <div className="text-[10px] text-slate-500 mb-0.5">District</div>
                    <div className="text-slate-200 font-medium">{selectedAlert.district}</div>
                  </div>
                  {selectedAlert.slaDaysOverdue !== undefined && (
                    <div className="bg-red-950/40 border border-red-800 rounded-lg p-2">
                      <div className="text-[10px] text-red-400 mb-0.5">SLA Overdue</div>
                      <div className="text-red-300 font-bold">+{selectedAlert.slaDaysOverdue} days</div>
                    </div>
                  )}
                  {selectedAlert.affectedCount && (
                    <div className="bg-slate-950 rounded-lg p-2">
                      <div className="text-[10px] text-slate-500 mb-0.5">Affected</div>
                      <div className="text-amber-300 font-bold">
                        {selectedAlert.affectedCount} {selectedAlert.affectedUnit}
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 rounded-lg p-3">
                  <div className="text-[10px] text-slate-500 font-mono mb-1">ESCALATION TARGET (Level {selectedAlert.escalationLevel})</div>
                  <div className="text-xs text-purple-300 font-bold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {selectedAlert.escalationTarget}
                  </div>
                </div>

                <div className="bg-amber-950/30 border border-amber-800/50 rounded-lg p-3">
                  <div className="text-[10px] text-amber-400 font-mono mb-1 flex items-center gap-1">
                    <Zap className="w-3 h-3" /> RECOMMENDED ACTION
                  </div>
                  <p className="text-xs text-slate-300">{selectedAlert.actionRecommended}</p>
                </div>

                <div className="text-[10px] text-slate-500 flex flex-wrap gap-2">
                  {selectedAlert.notificationChannels.map((ch) => (
                    <span key={ch} className="bg-slate-800 px-2 py-0.5 rounded font-mono border border-slate-700">
                      {ch}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                {selectedAlert.status !== 'RESOLVED' && (
                  <div className="flex flex-wrap gap-2">
                    {selectedAlert.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleAcknowledge(selectedAlert.id)}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                        Acknowledge
                      </button>
                    )}
                    <button
                      onClick={() => handleEscalate(selectedAlert.id)}
                      className="flex-1 py-2 bg-purple-900/50 hover:bg-purple-800/50 text-purple-200 text-xs font-bold rounded-lg border border-purple-700 flex items-center justify-center gap-1.5"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      Escalate
                    </button>
                    <button
                      onClick={() => handleResolve(selectedAlert.id)}
                      className="flex-1 py-2 bg-emerald-900/50 hover:bg-emerald-800/50 text-emerald-200 text-xs font-bold rounded-lg border border-emerald-700 flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolve
                    </button>
                  </div>
                )}
                {selectedAlert.status === 'RESOLVED' && (
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    Resolved {selectedAlert.resolvedAt ? new Date(selectedAlert.resolvedAt).toLocaleString() : ''}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-sm">
                <Bell className="w-10 h-10 mx-auto mb-3 text-slate-700" />
                <p className="font-medium text-slate-400">Select an alert to view details</p>
                <p className="text-[11px] mt-1">All alerts require acknowledgement or escalation within defined SLA windows</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'escalation' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <ArrowUpRight className="w-4 h-4 text-purple-400" />
            Government Escalation Hierarchy Matrix
          </h2>
          <p className="text-xs text-slate-400">
            Automated escalation rules for each alert category. When an alert exceeds its SLA window, it auto-escalates
            to the next officer tier.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Category</th>
                  <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Level 1</th>
                  <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Level 2</th>
                  <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Level 3</th>
                  <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Level 4</th>
                  <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Escalate After</th>
                </tr>
              </thead>
              <tbody>
                {alertNotificationService.getEscalationRules().map((rule) => (
                  <tr key={rule.category} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-mono text-amber-300 text-[10px]">
                      {alertNotificationService.getCategoryLabel(rule.category as AlertCategory)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{rule.level1Target}</td>
                    <td className="py-2.5 px-3 text-slate-300">{rule.level2Target}</td>
                    <td className="py-2.5 px-3 text-slate-300">{rule.level3Target}</td>
                    <td className="py-2.5 px-3 text-red-300 font-bold">{rule.level4Target}</td>
                    <td className="py-2.5 px-3">
                      <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-slate-300 font-mono">
                        {rule.escalateAfterDays}d
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
            {[
              { level: 1, label: 'Field Officer', color: 'blue', desc: 'Land Acquisition / Revenue Officer' },
              { level: 2, label: 'District Level', color: 'amber', desc: 'District Collector / Special Collector' },
              { level: 3, label: 'State Level', color: 'orange', desc: 'Revenue Commissioner / AG Office' },
              { level: 4, label: 'Secretariat', color: 'red', desc: 'Chief Secretary / Principal Secretary' },
            ].map((l) => (
              <div key={l.level} className={`bg-${l.color}-950/30 border border-${l.color}-800/50 rounded-xl p-3`}>
                <div className={`text-[10px] font-mono font-bold text-${l.color}-400 mb-1`}>
                  LEVEL {l.level} — {l.label}
                </div>
                <p className="text-[11px] text-slate-400">{l.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'summary' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* By Category */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-black text-white uppercase flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              Alerts by Category
            </h3>
            {[
              { cat: 'AWARD_OVERDUE', label: 'Award Overdue' },
              { cat: 'COURT_INJUNCTION', label: 'Court Injunction' },
              { cat: 'COMPENSATION_PENDING', label: 'Compensation Pending' },
              { cat: 'SLA_BREACH', label: 'SLA Breach' },
              { cat: 'TITLE_DISPUTE', label: 'Title Dispute' },
              { cat: 'RISK_ESCALATION', label: 'Risk Escalation' },
              { cat: 'POSSESSION_BLOCKED', label: 'Possession Blocked' },
              { cat: 'SLA_WARNING', label: 'SLA Warning' },
            ].map(({ cat, label }) => {
              const count = alerts.filter((a) => a.category === cat).length;
              const pct = Math.round((count / alerts.length) * 100);
              return (
                <div key={cat}>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>{label}</span>
                    <span className="font-mono font-bold text-white">{count}</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* By Project */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-black text-white uppercase flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              Alerts by Project
            </h3>
            {Object.entries(
              alerts.reduce<Record<string, number>>((acc, a) => {
                acc[a.projectName] = (acc[a.projectName] || 0) + 1;
                return acc;
              }, {})
            )
              .sort((a, b) => b[1] - a[1])
              .map(([project, count]) => (
                <div key={project} className="bg-slate-950 rounded-lg p-3 flex items-center justify-between">
                  <div className="text-[11px] text-slate-300 truncate flex-1">{project}</div>
                  <span className="ml-2 text-[11px] font-mono font-black text-amber-300 shrink-0">{count} alerts</span>
                </div>
              ))}
          </div>

          {/* Notification Channel Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 col-span-full space-y-3">
            <h3 className="text-xs font-black text-white uppercase flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              Notification Channel Coverage (All Active Alerts)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(['DASHBOARD', 'EMAIL', 'SMS', 'WHATSAPP'] as const).map((ch) => {
                const cnt = alerts.filter((a) => a.notificationChannels.includes(ch) && a.status !== 'RESOLVED').length;
                return (
                  <div key={ch} className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-center">
                    <div className="text-2xl font-black text-white">{cnt}</div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{ch}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertsCenter;
