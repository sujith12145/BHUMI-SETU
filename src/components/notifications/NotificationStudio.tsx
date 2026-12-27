import React, { useState, useEffect } from 'react';
import {
  Bell,
  MessageSquare,
  Smartphone,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Filter,
  Search,
  RefreshCw,
  Plus,
  Edit3,
  Globe,
  Settings,
  Eye,
  RotateCcw,
  CheckCheck,
  ShieldCheck,
  Zap,
  Server,
  ChevronRight,
  X,
  Sliders,
  Radio,
} from 'lucide-react';
import { NotificationService } from '../../services/notifications/notificationService';
import { TemplateService } from '../../services/notifications/templateService';
import {
  NotificationChannel,
  NotificationLogItem,
  NotificationPreference,
  NotificationRecipient,
  NotificationStatus,
  NotificationTemplate,
  RecipientType,
  TemplateCode,
} from '../../services/notifications/notificationTypes';

export const NotificationStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'LOG' | 'TEMPLATES' | 'HEALTH' | 'PREFERENCES'>('LOG');

  // Logs state & filters
  const [logs, setLogs] = useState<NotificationLogItem[]>([]);
  const [channelFilter, setChannelFilter] = useState<NotificationChannel | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<NotificationStatus | 'ALL'>('ALL');
  const [recipientTypeFilter, setRecipientTypeFilter] = useState<RecipientType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLogItem, setSelectedLogItem] = useState<NotificationLogItem | null>(null);

  // Templates state
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testRecipientName, setTestRecipientName] = useState('Ramesh Kumar');
  const [testPhone, setTestPhone] = useState('+91-9876543210');
  const [testEmail, setTestEmail] = useState('ramesh.landowner@gmail.com');
  const [testChannel, setTestChannel] = useState<NotificationChannel>('WHATSAPP');

  // Preferences state
  const [preferences, setPreferences] = useState<NotificationPreference>(
    NotificationService.getPreferences('user-collector-01')
  );

  const refreshAll = () => {
    setLogs(NotificationService.getLogs());
    setTemplates(TemplateService.getTemplates());
  };

  useEffect(() => {
    refreshAll();
  }, []);

  // Filter logs
  const filteredLogs = logs.filter((item) => {
    if (channelFilter !== 'ALL' && item.channel !== channelFilter) return false;
    if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
    if (recipientTypeFilter !== 'ALL' && item.recipientType !== recipientTypeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.recipientName.toLowerCase().includes(q) ||
        item.recipientContact.toLowerCase().includes(q) ||
        item.templateName.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        (item.messageId && item.messageId.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleToggleTemplate = (code: TemplateCode) => {
    TemplateService.toggleActive(code);
    setTemplates(TemplateService.getTemplates());
  };

  const handleSaveTemplate = () => {
    if (selectedTemplate) {
      TemplateService.updateTemplate(selectedTemplate);
      setSelectedTemplate(null);
      setTemplates(TemplateService.getTemplates());
    }
  };

  const handleSendTestNotification = async () => {
    if (!selectedTemplate) return;

    const recipient: NotificationRecipient = {
      id: `test-${Date.now()}`,
      name: testRecipientName,
      phone: testPhone,
      email: testEmail,
      type: 'CITIZEN',
      whatsappOptIn: true,
    };

    const mockParams: Record<string, string | number> = {
      citizen_name: testRecipientName,
      survey_no: '128/2A',
      project_name: 'NH-48 Corridor Expansion',
      objection_id: 'OBJ-2026-0881',
      hearing_date: '25-Sep-2026',
      venue: 'Collectorate Conference Hall Guntur',
      amount: '18,40,000',
      utr_number: 'PFMS2026091299881',
      officer_name: 'K. V. Subba Rao (SLAO)',
      bank_account: 'XXXX5432',
      housing_unit: 'Plot 42, Amaravati Housing Colony',
      rr_amount: '5,00,000',
      rr_approval_id: 'RR-AP-2026-042',
      area_acres: '1.45',
      possession_date: '10-Oct-2026',
      acquiring_dept: 'National Highways Authority of India',
      stage_name: 'Objection Hearing',
      overdue_days: '4',
      case_no: 'WP 1042/2025',
      court_name: 'Andhra Pradesh High Court',
      grievance_id: 'GRV-2026-4421',
      subject_summary: 'Boundary Survey Dispute',
      phone: '+91-9848022334',
    };

    await NotificationService.send({
      templateCode: selectedTemplate.code,
      recipient,
      params: mockParams,
      channels: [testChannel],
      priority: 'HIGH',
    });

    setIsTestModalOpen(false);
    refreshAll();
  };

  const handleSavePreferences = () => {
    NotificationService.updatePreferences(preferences);
    alert('Notification Preferences Updated Successfully!');
  };

  const getChannelBadge = (ch: NotificationChannel) => {
    switch (ch) {
      case 'WHATSAPP':
        return (
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1">
            <MessageSquare className="w-3 h-3 text-emerald-400" /> WhatsApp
          </span>
        );
      case 'SMS':
        return (
          <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] font-bold flex items-center gap-1">
            <Smartphone className="w-3 h-3 text-sky-400" /> MSG91 SMS
          </span>
        );
      case 'EMAIL':
        return (
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold flex items-center gap-1">
            <Mail className="w-3 h-3 text-indigo-400" /> SMTP Email
          </span>
        );
      case 'IN_APP':
        return (
          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1">
            <Bell className="w-3 h-3 text-amber-400" /> In-App Portal
          </span>
        );
      case 'PUSH':
        return (
          <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold flex items-center gap-1">
            <Zap className="w-3 h-3 text-purple-400" /> FCM Push
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-mono font-bold tracking-widest uppercase mb-1">
            <MessageSquare className="w-4 h-4" />
            <span>Multi-Channel Communication & WhatsApp Gateway</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Notification & Transparency Studio
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Automated WhatsApp Cloud API, MSG91 SMS, SMTP Email, & In-App Alerts under RFCTLARR Act 2013.
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className="flex items-center space-x-3 bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800">
          <div className="px-3 py-1 bg-emerald-950/60 border border-emerald-500/30 rounded-xl text-center">
            <div className="text-[10px] font-mono text-emerald-400 uppercase">WhatsApp Delivered</div>
            <div className="text-sm font-bold text-white">99.4%</div>
          </div>
          <div className="px-3 py-1 bg-sky-950/60 border border-sky-500/30 rounded-xl text-center">
            <div className="text-[10px] font-mono text-sky-400 uppercase">Total Messages</div>
            <div className="text-sm font-bold text-white">{logs.length}</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 space-x-2 overflow-x-auto text-sm">
        <button
          onClick={() => setActiveTab('LOG')}
          className={`px-4 py-2.5 rounded-t-2xl font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'LOG'
              ? 'border-emerald-500 text-emerald-400 bg-slate-850'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bell className="w-4 h-4" /> Delivery Audit Log ({filteredLogs.length})
        </button>

        <button
          onClick={() => setActiveTab('TEMPLATES')}
          className={`px-4 py-2.5 rounded-t-2xl font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'TEMPLATES'
              ? 'border-emerald-500 text-emerald-400 bg-slate-850'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-4 h-4" /> Statutory Templates ({templates.length})
        </button>

        <button
          onClick={() => setActiveTab('HEALTH')}
          className={`px-4 py-2.5 rounded-t-2xl font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'HEALTH'
              ? 'border-emerald-500 text-emerald-400 bg-slate-850'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Server className="w-4 h-4" /> Gateway Health & API Adapters
        </button>

        <button
          onClick={() => setActiveTab('PREFERENCES')}
          className={`px-4 py-2.5 rounded-t-2xl font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'PREFERENCES'
              ? 'border-emerald-500 text-emerald-400 bg-slate-850'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings className="w-4 h-4" /> Opt-In & Channel Preferences
        </button>
      </div>

      {/* TAB 1: DELIVERY AUDIT LOG */}
      {activeTab === 'LOG' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search recipient, content, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Channels (WhatsApp, SMS, Email, In-App)</option>
              <option value="WHATSAPP">WhatsApp Cloud API</option>
              <option value="SMS">MSG91 SMS Gateway</option>
              <option value="EMAIL">SMTP Mail Server</option>
              <option value="IN_APP">In-App Portal Bell</option>
              <option value="PUSH">Firebase FCM Push</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Delivery Statuses</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="READ">READ</option>
              <option value="SENT">SENT</option>
              <option value="FAILED">FAILED</option>
            </select>

            <select
              value={recipientTypeFilter}
              onChange={(e) => setRecipientTypeFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Recipient Types</option>
              <option value="CITIZEN">Citizen / Landowner</option>
              <option value="OFFICER">SLAO / District Authority</option>
              <option value="BENEFICIARY">R&R / Compensation Beneficiary</option>
            </select>
          </div>

          {/* Audit Trail Table */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="py-3 px-4">Recipient</th>
                  <th className="py-3 px-4">Channel & Message ID</th>
                  <th className="py-3 px-4">Template</th>
                  <th className="py-3 px-4">Content Preview</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Sent At</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No notification log records match the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-200">{log.recipientName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{log.recipientContact}</div>
                        <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 text-[9px] font-mono">
                          {log.recipientType}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {getChannelBadge(log.channel)}
                        <div className="text-[10px] font-mono text-slate-400 mt-1 truncate max-w-[130px]">
                          {log.messageId || log.id}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-semibold text-sky-400">
                        {log.templateCode}
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="truncate text-slate-300">{log.content}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                            log.status === 'READ'
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                              : log.status === 'DELIVERED'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : log.status === 'SENT'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                              : 'bg-red-500/20 text-red-300 border border-red-500/30'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-slate-400 font-mono text-[10px]">
                        {new Date(log.sentAt).toLocaleTimeString()}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setSelectedLogItem(log)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                          title="Inspect Message Payload"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: STATUTORY TEMPLATES MANAGER */}
      {activeTab === 'TEMPLATES' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Templates Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((tmpl) => (
              <div
                key={tmpl.code}
                className={`p-4 rounded-2xl border transition-all ${
                  tmpl.active
                    ? 'bg-slate-900 border-slate-800 hover:border-emerald-500/50'
                    : 'bg-slate-950/60 border-slate-850 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-mono text-[10px] font-bold">
                      {tmpl.code}
                    </span>
                    <h3 className="font-bold text-slate-100 text-sm mt-1">{tmpl.name}</h3>
                  </div>

                  <button
                    onClick={() => handleToggleTemplate(tmpl.code)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold font-mono transition-colors ${
                      tmpl.active
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {tmpl.active ? 'ACTIVE' : 'PAUSED'}
                  </button>
                </div>

                <p className="text-slate-400 text-xs line-clamp-2 mb-3 leading-relaxed">
                  {tmpl.whatsappBody}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <div className="flex items-center space-x-1 text-[10px] text-slate-500 font-mono">
                    <span>Vars:</span>
                    <span className="text-slate-300 font-bold">{tmpl.variables.length}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setSelectedTemplate(tmpl);
                        setIsTestModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-950/80 text-emerald-300 border border-emerald-700/80 hover:bg-emerald-900 text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <Send className="w-3 h-3" /> Test
                    </button>

                    <button
                      onClick={() => setSelectedTemplate(tmpl)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Template Editor Drawer / Sidebar */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="font-bold text-slate-100 text-sm flex items-center gap-2 border-b border-slate-800 pb-3">
              <Edit3 className="w-4 h-4 text-emerald-400" />
              <span>{selectedTemplate ? `Edit: ${selectedTemplate.code}` : 'Select Template to Edit'}</span>
            </h2>

            {selectedTemplate ? (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1 font-mono">Template Name</label>
                  <input
                    type="text"
                    value={selectedTemplate.name}
                    onChange={(e) => setSelectedTemplate({ ...selectedTemplate, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-mono">Email Subject Line</label>
                  <input
                    type="text"
                    value={selectedTemplate.subject}
                    onChange={(e) => setSelectedTemplate({ ...selectedTemplate, subject: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-emerald-400 mb-1 font-mono flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Message Body (*bold*)
                  </label>
                  <textarea
                    rows={4}
                    value={selectedTemplate.whatsappBody}
                    onChange={(e) => setSelectedTemplate({ ...selectedTemplate, whatsappBody: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-200 font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sky-400 mb-1 font-mono flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5" /> SMS DLT Registered Body
                  </label>
                  <textarea
                    rows={3}
                    value={selectedTemplate.smsBody}
                    onChange={(e) => setSelectedTemplate({ ...selectedTemplate, smsBody: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-200 font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-mono block mb-1">AVAILABLE VARIABLES</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedTemplate.variables.map((v) => (
                      <span key={v} className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 font-mono text-[10px]">
                        {`{${v}}`}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleSaveTemplate}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all"
                >
                  Save Template Changes
                </button>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500 text-xs">
                Click "Edit" on any statutory template to customize multi-channel text variants.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: GATEWAY HEALTH & ADAPTER STATUS */}
      {activeTab === 'HEALTH' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <MessageSquare className="w-6 h-6 text-emerald-400" />
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold font-mono">
                ONLINE (99.8%)
              </span>
            </div>
            <h3 className="font-bold text-slate-100 text-sm">WhatsApp Cloud API</h3>
            <p className="text-slate-400 text-xs">
              Meta Graph API v18.0 / Twilio WhatsApp Business Provider.
            </p>
            <div className="text-[10px] text-slate-500 font-mono pt-2 border-t border-slate-800">
              Endpoint: api.whatsapp.demo/v1/messages/send
            </div>
          </div>

          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <Smartphone className="w-6 h-6 text-sky-400" />
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold font-mono">
                ONLINE (99.9%)
              </span>
            </div>
            <h3 className="font-bold text-slate-100 text-sm">MSG91 SMS Gateway</h3>
            <p className="text-slate-400 text-xs">
              DLT Telecom Approved Header: <code>BHMI-SETU</code>
            </p>
            <div className="text-[10px] text-slate-500 font-mono pt-2 border-t border-slate-800">
              Header ID: DLT-110716-INDIA
            </div>
          </div>

          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <Mail className="w-6 h-6 text-indigo-400" />
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold font-mono">
                ACTIVE
              </span>
            </div>
            <h3 className="font-bold text-slate-100 text-sm">SMTP Email Server</h3>
            <p className="text-slate-400 text-xs">
              Govt NIC Mail / SMTP Relay with SSL/TLS encryption.
            </p>
            <div className="text-[10px] text-slate-500 font-mono pt-2 border-t border-slate-800">
              Relay: smtp.bhumisetu.gov.in:587
            </div>
          </div>

          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <Zap className="w-6 h-6 text-purple-400" />
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold font-mono">
                ACTIVE
              </span>
            </div>
            <h3 className="font-bold text-slate-100 text-sm">Firebase Cloud Messaging</h3>
            <p className="text-slate-400 text-xs">
              Push notification engine for PWA mobile app.
            </p>
            <div className="text-[10px] text-slate-500 font-mono pt-2 border-t border-slate-800">
              FCM Project: bhumisetu-production
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PREFERENCES & OPT-IN */}
      {activeTab === 'PREFERENCES' && (
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 max-w-2xl mx-auto space-y-6 text-xs">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-400" />
              <span>User & Citizen Notification Preferences</span>
            </h2>
            <p className="text-slate-400 mt-1">
              Configure preferred dispatch channels, language, and WhatsApp opt-in consent under DPDP Act 2023.
            </p>
          </div>

          {/* WhatsApp Opt-in Card */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-emerald-950 border border-emerald-700/50">
                <MessageSquare className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="font-bold text-slate-100 text-sm">WhatsApp Status Opt-In Consent</div>
                <div className="text-[11px] text-slate-400">
                  Receive statutory hearing dates and compensation credit slips directly on WhatsApp.
                </div>
              </div>
            </div>

            <button
              onClick={() =>
                setPreferences({ ...preferences, whatsappOptIn: !preferences.whatsappOptIn })
              }
              className={`w-12 h-6 rounded-full p-1 transition-colors ${
                preferences.whatsappOptIn ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  preferences.whatsappOptIn ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Channel Checkboxes */}
          <div className="space-y-2">
            <label className="block text-slate-300 font-bold">Enabled Notification Channels</label>
            <div className="grid grid-cols-2 gap-3">
              {(['WHATSAPP', 'SMS', 'EMAIL', 'IN_APP', 'PUSH'] as NotificationChannel[]).map((ch) => (
                <label
                  key={ch}
                  className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={preferences.channels[ch]}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        channels: { ...preferences.channels, [ch]: e.target.checked },
                      })
                    }
                    className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0"
                  />
                  <span className="font-bold text-slate-200">{ch}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Language Preference */}
          <div>
            <label className="block text-slate-300 font-bold mb-1">Preferred Language</label>
            <select
              value={preferences.language}
              onChange={(e) => setPreferences({ ...preferences, language: e.target.value as any })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </div>

          <button
            onClick={handleSavePreferences}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all"
          >
            Save Notification Preferences
          </button>
        </div>
      )}

      {/* TEST MODAL */}
      {isTestModalOpen && selectedTemplate && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Send className="w-4 h-4 text-emerald-400" />
                <span>Test Template: {selectedTemplate.code}</span>
              </h3>
              <button onClick={() => setIsTestModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Test Recipient Name</label>
                <input
                  type="text"
                  value={testRecipientName}
                  onChange={(e) => setTestRecipientName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Mobile Phone (WhatsApp / SMS)</label>
                <input
                  type="text"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Target Dispatch Channel</label>
                <select
                  value={testChannel}
                  onChange={(e) => setTestChannel(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="WHATSAPP">WhatsApp Cloud API</option>
                  <option value="SMS">MSG91 SMS Gateway</option>
                  <option value="EMAIL">SMTP Email</option>
                  <option value="IN_APP">In-App Bell</option>
                </select>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                <div className="font-bold text-emerald-400 mb-1">Rendered Message Preview:</div>
                <div className="line-clamp-4 font-mono">{selectedTemplate.whatsappBody}</div>
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={() => setIsTestModalOpen(false)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSendTestNotification}
                className="w-1/2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                Send Test Dispatch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INSPECT LOG ITEM MODAL */}
      {selectedLogItem && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Eye className="w-4 h-4 text-sky-400" />
                <span>Message Payload Inspector</span>
              </h3>
              <button onClick={() => setSelectedLogItem(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px]">
                <div>
                  <span className="text-slate-500 block">ID:</span>
                  <span className="text-slate-200">{selectedLogItem.id}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Message ID:</span>
                  <span className="text-emerald-400 font-bold">{selectedLogItem.messageId}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Channel:</span>
                  <span className="text-slate-200">{selectedLogItem.channel}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Status:</span>
                  <span className="text-emerald-400">{selectedLogItem.status}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-mono block mb-1">Full Rendered Content:</span>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-200 font-mono text-xs whitespace-pre-wrap leading-relaxed">
                  {selectedLogItem.content}
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedLogItem(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs"
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
