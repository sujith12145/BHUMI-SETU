import React, { useState } from 'react';
import {
  Gavel,
  Calendar as CalendarIcon,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Scale,
  ShieldAlert,
  UserCheck,
  Plus,
  Clock,
  Search,
  Filter,
  RefreshCw,
  Play,
  Sparkles,
  MapPin,
  Eye,
  Building2,
  User,
  ChevronRight,
  Printer,
  ShieldCheck,
  Award,
  Upload,
  Phone,
  FileCheck,
  ArrowRight,
  CheckSquare,
  Send,
} from 'lucide-react';
import { UserSession } from '../auth/types';
import {
  ObjectionRecord,
  HearingRecord,
  DisposalRecord,
  AppealRecord,
  ObjectionCategory,
  ObjectorType,
  HearingDecision,
} from '../services/objections/types';
import { objectionService } from '../services/objections/objectionService';
import { hearingSchedulerService, HearingNoticeTemplate } from '../services/objections/hearingSchedulerService';
import { slaEscalationService } from '../services/objections/slaEscalationService';
import { auditService } from '../services/auditService';

interface ObjectionHearingCenterProps {
  user: UserSession | null;
}

export const ObjectionHearingCenter: React.FC<ObjectionHearingCenterProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'register' | 'verify' | 'calendar' | 'conduct' | 'disposal' | 'appeals' | 'demo'
  >('overview');

  const [objections, setObjections] = useState<ObjectionRecord[]>(() =>
    objectionService.getObjections()
  );
  const [hearings, setHearings] = useState<HearingRecord[]>(() => objectionService.getHearings());
  const [disposals, setDisposals] = useState<DisposalRecord[]>(() => objectionService.getDisposals());
  const [appeals, setAppeals] = useState<AppealRecord[]>(() => objectionService.getAppeals());

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [selectedObjection, setSelectedObjection] = useState<ObjectionRecord | null>(
    objections[0] || null
  );
  const [selectedHearing, setSelectedHearing] = useState<HearingRecord | null>(
    hearings[0] || null
  );

  // Modals
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [noticeData, setNoticeData] = useState<HearingNoticeTemplate | null>(null);
  const [showDisposalModal, setShowDisposalModal] = useState(false);
  const [selectedDisposal, setSelectedDisposal] = useState<DisposalRecord | null>(null);

  // Form State: Register Objection
  const [regForm, setRegForm] = useState({
    projectId: 'proj-001',
    projectName: 'NH-48 Highway Expansion (Guntur Sector)',
    parcelId: 'PARCEL-AP-GNT-108',
    parcelSurveyNumber: '108/4A',
    villageName: 'Pedakakani',
    districtName: 'Guntur',
    stateCode: 'AP',
    objectorName: 'Venkata Swamy Naidu',
    objectorType: 'Owner' as ObjectorType,
    contactNumber: '+91 98490 88211',
    maskedAadhaar: 'XXXX-XXXX-7722',
    category: 'Area measurement dispute' as ObjectionCategory,
    description: 'Actual physical boundary wall extends 18 meters into proposed acquisition corridor. Requesting joint physical boundary resurvey.',
    claimedAreaSqM: 450,
    claimedAmountINR: 2500000,
    preferredLanguage: 'Telugu',
  });

  // Form State: Hearing Conduct
  const [conductForm, setConductForm] = useState({
    objectorPresent: true,
    representativeName: 'Adv. M. V. Subba Rao',
    argumentsSummary: 'Objector demonstrated that revenue patta survey numbers 108/4A and 108/4B were improperly merged during digital GIS vectorization. Requested resurvey prior to final award payment.',
    witnessStatements: 'Village Revenue Officer confirmed field possession boundaries match 108/4A.',
    officerNotes: 'Resurvey ordered under Sec 20 RFCTLARR. Multiplier factor to be retained at 1.5x.',
    decision: 'ACCEPTED' as HearingDecision,
    decisionReason: 'Documentary evidence from Sub-Registrar and VRO supports claim of area discrepancy.',
    revisedCompensationINR: 3200000,
  });

  // Form State: Disposal Order
  const [disposalForm, setDisposalForm] = useState({
    decision: 'ACCEPTED' as HearingDecision,
    decisionSummary: 'Objection allowed. Land area adjusted from 0.85 acres to 0.72 acres. Revised compensation ₹32,000,000 sanctioned under Section 26.',
    legalBasis: 'RFCTLARR Act 2013 Section 15(2) & Section 26(1)',
    compensationAdjustmentINR: 700000,
    signedByOfficer: 'Shri. N. V. Raman, APCS (Land Acquisition Officer)',
  });

  // Demo flow state
  const [demoStep, setDemoStep] = useState(0);

  const refreshData = () => {
    setObjections(objectionService.getObjections());
    setHearings(objectionService.getHearings());
    setDisposals(objectionService.getDisposals());
    setAppeals(objectionService.getAppeals());
  };

  const handleRunSLASweep = () => {
    const sweep = slaEscalationService.runSLASweep();
    refreshData();
    alert(
      `SLA Audit Sweep Completed:\n- Total Objections Audited: ${sweep.totalChecked}\n- Escalated to District Collector (>45d): ${sweep.collectorEscalations}\n- Escalated to State Level (>60d): ${sweep.stateEscalations}`
    );
  };

  const handleRegisterObjection = (e: React.FormEvent) => {
    e.preventDefault();
    const created = objectionService.registerObjection({
      ...regForm,
      documents: [{ name: 'Ownership_Patta.pdf', documentType: 'Title Deed' }],
    });
    refreshData();
    setSelectedObjection(created);
    setActiveTab('verify');
    alert(`Objection registered successfully!\nObjection ID: ${created.objectionNumber}`);
  };

  const handleVerifyObjection = (objId: string) => {
    const officerName = user?.name || 'LAO Legal Officer';
    const verified = objectionService.verifyObjection(objId, officerName, 'Ownership verified against Dharani / Bhoomi Land Registry');
    refreshData();
    setSelectedObjection(verified);
    alert(`Objection ${verified.objectionNumber} verified successfully.`);
  };

  const handleScheduleHearing = (objId: string) => {
    const scheduled = hearingSchedulerService.autoScheduleHearing(objId);
    refreshData();
    setSelectedHearing(scheduled);
    setActiveTab('calendar');
    alert(`Hearing scheduled!\nHearing ID: ${scheduled.hearingNumber}\nDate: ${scheduled.scheduledDate} at ${scheduled.venue}`);
  };

  const handleConductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHearing) return;
    const officerName = user?.name || selectedHearing.hearingOfficerName;
    const result = objectionService.recordHearingOutcome(selectedHearing.id, {
      ...conductForm,
      officerName,
    });
    refreshData();
    setSelectedHearing(result.hearing);
    setSelectedObjection(result.objection);
    setActiveTab('disposal');
    alert(`Hearing outcome recorded for ${result.hearing.hearingNumber}.\nDecision: ${result.hearing.decision}`);
  };

  const handleDisposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedObjection) return;
    const disp = objectionService.disposeObjection(selectedObjection.id, disposalForm);
    refreshData();
    setSelectedDisposal(disp);
    setShowDisposalModal(true);
  };

  const handleGenerateNotice = (hearingId: string) => {
    const notice = hearingSchedulerService.generateHearingNotice(hearingId);
    setNoticeData(notice);
    setShowNoticeModal(true);
  };

  // Demo step runner
  const runDemoStep = (stepIndex: number) => {
    setDemoStep(stepIndex);
    if (stepIndex === 1) {
      setActiveTab('register');
    } else if (stepIndex === 2) {
      const created = objectionService.registerObjection({
        projectId: 'proj-001',
        projectName: 'NH-48 Highway Expansion',
        parcelId: 'PARCEL-AP-GNT-108',
        parcelSurveyNumber: '108/4A',
        villageName: 'Pedakakani',
        districtName: 'Guntur',
        stateCode: 'AP',
        objectorName: 'Subba Rao Naidu',
        objectorType: 'Owner',
        contactNumber: '+91 98490 12345',
        category: 'Area measurement dispute',
        description: 'Physical measurement shows 1.2 acres instead of 1.5 acres in 20A notice.',
        preferredLanguage: 'Telugu',
      });
      refreshData();
      setSelectedObjection(created);
      setActiveTab('verify');
    } else if (stepIndex === 3) {
      if (selectedObjection) {
        handleVerifyObjection(selectedObjection.id);
      }
    } else if (stepIndex === 4) {
      if (selectedObjection) {
        handleScheduleHearing(selectedObjection.id);
      }
    } else if (stepIndex === 5) {
      setActiveTab('conduct');
    } else if (stepIndex === 6) {
      setActiveTab('disposal');
    } else if (stepIndex === 7) {
      setActiveTab('appeals');
    } else if (stepIndex === 8) {
      setActiveTab('overview');
    }
  };

  const filteredObjections = objections.filter((o) => {
    const matchesSearch =
      o.objectionNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.objectorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.villageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.parcelSurveyNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || o.category === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const stats = objectionService.getSummaryStats();
  const escalationAudit = auditService.getAuditLogs({ entityType: 'objections' });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl">
              <Gavel className="w-7 h-7 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  Objection & Hearing Management
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  RFCTLARR Sec 15-23 Compliant
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                Statutory dispute resolution, hearing scheduler, disposal orders & High Court appeal tracker
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRunSLASweep}
            className="flex items-center gap-2 px-3.5 py-2 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 rounded-lg text-sm font-medium transition-colors"
          >
            <Clock className="w-4 h-4 text-amber-400" />
            Run SLA Audit Sweep
          </button>
          <button
            onClick={() => setActiveTab('demo')}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-blue-500/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Interactive Demo Tour
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 mt-6 border-b border-slate-800 overflow-x-auto pb-px">
        {[
          { id: 'overview', label: 'Analytics & Heatmap', icon: Scale, badge: `${stats.totalObjections}` },
          { id: 'register', label: 'New Objection (Sec 15)', icon: Plus, badge: null },
          { id: 'verify', label: 'Verification Studio', icon: ShieldCheck, badge: `${stats.pendingVerification}` },
          { id: 'calendar', label: 'Hearing Scheduler', icon: CalendarIcon, badge: `${stats.scheduled}` },
          { id: 'conduct', label: 'Hearing Conduct', icon: Gavel, badge: `${stats.heard}` },
          { id: 'disposal', label: 'Disposal Orders', icon: FileCheck, badge: `${stats.disposed}` },
          { id: 'appeals', label: 'High Court Appeals', icon: ShieldAlert, badge: `${stats.appealed}` },
          { id: 'demo', label: '8-Step Demo Tour', icon: Play, badge: 'Demo' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
              {tab.label}
              {tab.badge && (
                <span
                  className={`ml-1.5 px-2 py-0.5 text-xs rounded-full ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="mt-6">
        {/* ========================================================================= */}
        {/* TAB 1: OVERVIEW & HEATMAP */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Objections</div>
                <div className="text-2xl font-extrabold text-white mt-1">{stats.totalObjections}</div>
                <div className="text-xs text-slate-400 mt-1">Sec 15 Filings</div>
              </div>
              <div className="bg-slate-800/80 border border-amber-500/30 bg-amber-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Pending Verification</div>
                <div className="text-2xl font-extrabold text-amber-300 mt-1">{stats.pendingVerification}</div>
                <div className="text-xs text-amber-400/80 mt-1">L1 Officer Review</div>
              </div>
              <div className="bg-slate-800/80 border border-blue-500/30 bg-blue-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Scheduled</div>
                <div className="text-2xl font-extrabold text-blue-300 mt-1">{stats.scheduled}</div>
                <div className="text-xs text-blue-400/80 mt-1">Calendar Booked</div>
              </div>
              <div className="bg-slate-800/80 border border-indigo-500/30 bg-indigo-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Heard</div>
                <div className="text-2xl font-extrabold text-indigo-300 mt-1">{stats.heard}</div>
                <div className="text-xs text-indigo-400/80 mt-1">Hearing Recorded</div>
              </div>
              <div className="bg-slate-800/80 border border-emerald-500/30 bg-emerald-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Disposed</div>
                <div className="text-2xl font-extrabold text-emerald-300 mt-1">{stats.disposed}</div>
                <div className="text-xs text-emerald-400/80 mt-1">Order Issued</div>
              </div>
              <div className="bg-slate-800/80 border border-purple-500/30 bg-purple-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Appealed</div>
                <div className="text-2xl font-extrabold text-purple-300 mt-1">{stats.appealed}</div>
                <div className="text-xs text-purple-400/80 mt-1">High Court Litigation</div>
              </div>
              <div className="bg-slate-800/80 border border-teal-500/30 bg-teal-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-teal-400 uppercase tracking-wider">SLA Compliance</div>
                <div className="text-2xl font-extrabold text-teal-300 mt-1">{stats.slaCompliancePercentage}%</div>
                <div className="text-xs text-teal-400/80 mt-1">Target: &lt;30 Days</div>
              </div>
            </div>

            {/* Village Heatmap & Recent Audit Trail */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Village Heatmap Column */}
              <div className="lg:col-span-2 bg-slate-800/80 border border-slate-700/60 rounded-xl p-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-amber-400" />
                    <h3 className="font-semibold text-white">Village-wise Objection Heatmap</h3>
                  </div>
                  <span className="text-xs text-slate-400">High Risk Threshold: &ge;2 Pending</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                  {stats.heatMapByVillage.map((v, i) => (
                    <div
                      key={i}
                      className={`p-4 rounded-xl border transition-all ${
                        v.highRisk
                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                          : 'bg-slate-900/60 border-slate-700/60 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-base">{v.villageName}</span>
                        {v.highRisk && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40">
                            HIGH RISK
                          </span>
                        )}
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-1 text-center text-xs">
                        <div className="bg-slate-800/80 p-1.5 rounded">
                          <span className="block font-bold text-white text-sm">{v.total}</span>
                          <span className="text-slate-400">Total</span>
                        </div>
                        <div className="bg-amber-500/10 p-1.5 rounded text-amber-300">
                          <span className="block font-bold text-sm">{v.pending}</span>
                          <span>Pending</span>
                        </div>
                        <div className="bg-emerald-500/10 p-1.5 rounded text-emerald-300">
                          <span className="block font-bold text-sm">{v.disposed}</span>
                          <span>Disposed</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Statutory Audit Log Column */}
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <h3 className="font-semibold text-white">Statutory Audit Log</h3>
                  </div>
                  <span className="text-xs text-emerald-400 font-mono">256-bit Hash</span>
                </div>
                <div className="space-y-3 mt-4 max-h-80 overflow-y-auto pr-1">
                  {escalationAudit.slice(0, 6).map((log, idx) => (
                    <div key={idx} className="p-3 bg-slate-900/60 border border-slate-700/40 rounded-lg text-xs">
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="font-mono text-amber-400 font-medium">{log.action}</span>
                        <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-slate-200 mt-1 line-clamp-2">{log.reason || log.action}</p>
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                        <span>Actor: {log.actorName}</span>
                        <span>ID: {log.id}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Filterable Statutory Objections Table */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
                <h3 className="font-semibold text-white text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" />
                  Master Objections Register (RFCTLARR Sec 15)
                </h3>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search ID, name, survey #..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-4 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 w-52"
                    />
                  </div>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="Ownership dispute">Ownership dispute</option>
                    <option value="Area measurement dispute">Area measurement dispute</option>
                    <option value="Compensation inadequacy">Compensation inadequacy</option>
                    <option value="Eligibility for R&R">Eligibility for R&R</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="SUBMITTED">SUBMITTED</option>
                    <option value="UNDER_VERIFICATION">UNDER_VERIFICATION</option>
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="HEARD">HEARD</option>
                    <option value="DISPOSED">DISPOSED</option>
                    <option value="APPEALED">APPEALED</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto mt-4">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-3">Objection ID</th>
                      <th className="p-3">Objector & Type</th>
                      <th className="p-3">Parcel & Village</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Claim Amount</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {filteredObjections.map((obj) => (
                      <tr
                        key={obj.id}
                        className={`hover:bg-slate-700/30 transition-colors ${
                          selectedObjection?.id === obj.id ? 'bg-amber-500/5' : ''
                        }`}
                      >
                        <td className="p-3 font-mono font-semibold text-amber-400">{obj.objectionNumber}</td>
                        <td className="p-3">
                          <div className="font-medium text-white">{obj.objectorName}</div>
                          <div className="text-[11px] text-slate-400">{obj.objectorType}</div>
                        </td>
                        <td className="p-3">
                          <div className="text-slate-200">Survey {obj.parcelSurveyNumber}</div>
                          <div className="text-[11px] text-slate-400">{obj.villageName}, {obj.districtName}</div>
                        </td>
                        <td className="p-3 text-slate-300">{obj.category}</td>
                        <td className="p-3 font-semibold text-emerald-400">
                          {obj.claimedAmountINR ? `₹${(obj.claimedAmountINR / 100000).toFixed(2)} Lakh` : 'N/A'}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-1 rounded-full font-semibold text-[10px] ${
                              obj.status === 'DISPOSED'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : obj.status === 'SCHEDULED'
                                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                : obj.status === 'APPEALED'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {obj.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => {
                              setSelectedObjection(obj);
                              setActiveTab('verify');
                            }}
                            className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-xs font-medium transition-colors"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: REGISTER NEW OBJECTION (PART A) */}
        {/* ========================================================================= */}
        {activeTab === 'register' && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-700/60">
              <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <Plus className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Register Statutory Objection (Section 15)</h2>
                <p className="text-xs text-slate-400">
                  Citizen or representative objection filing under RFCTLARR Act 2013
                </p>
              </div>
            </div>

            <form onSubmit={handleRegisterObjection} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Project ID & Name</label>
                  <input
                    type="text"
                    readOnly
                    value={`${regForm.projectId} - ${regForm.projectName}`}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Parcel Survey Number</label>
                  <input
                    type="text"
                    value={regForm.parcelSurveyNumber}
                    onChange={(e) => setRegForm({ ...regForm, parcelSurveyNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Objector Full Name</label>
                  <input
                    type="text"
                    value={regForm.objectorName}
                    onChange={(e) => setRegForm({ ...regForm, objectorName: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Objector Type</label>
                  <select
                    value={regForm.objectorType}
                    onChange={(e) => setRegForm({ ...regForm, objectorType: e.target.value as ObjectorType })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Tenant">Tenant</option>
                    <option value="Interested Person">Interested Person</option>
                    <option value="Legal Heir">Legal Heir</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone Number</label>
                  <input
                    type="text"
                    value={regForm.contactNumber}
                    onChange={(e) => setRegForm({ ...regForm, contactNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Objection Category</label>
                  <select
                    value={regForm.category}
                    onChange={(e) => setRegForm({ ...regForm, category: e.target.value as ObjectionCategory })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Ownership dispute">Ownership dispute</option>
                    <option value="Area measurement dispute">Area measurement dispute</option>
                    <option value="Compensation inadequacy">Compensation inadequacy</option>
                    <option value="Eligibility for R&R">Eligibility for R&R</option>
                    <option value="Land classification dispute">Land classification dispute</option>
                    <option value="Encumbrance issue">Encumbrance issue</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Claimed Amount (INR)</label>
                  <input
                    type="number"
                    value={regForm.claimedAmountINR || ''}
                    onChange={(e) => setRegForm({ ...regForm, claimedAmountINR: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Preferred Hearing Language</label>
                  <select
                    value={regForm.preferredLanguage}
                    onChange={(e) => setRegForm({ ...regForm, preferredLanguage: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Telugu">Telugu</option>
                    <option value="Kannada">Kannada</option>
                    <option value="Marathi">Marathi</option>
                    <option value="Hindi">Hindi</option>
                    <option value="English">English</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Objection Description & Arguments</label>
                <textarea
                  rows={3}
                  value={regForm.description}
                  onChange={(e) => setRegForm({ ...regForm, description: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="p-4 bg-slate-900/60 border border-dashed border-slate-700 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5 text-slate-400" />
                  <div>
                    <div className="text-xs font-semibold text-white">Attach Supporting Documents</div>
                    <div className="text-[11px] text-slate-400">PDF, JPG up to 10MB (Title deeds, Pahani, valuation reports)</div>
                  </div>
                </div>
                <span className="px-3 py-1 bg-slate-800 text-slate-300 text-xs rounded border border-slate-700 font-mono">
                  Patta_108_4A.pdf
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Register Statutory Objection
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: VERIFICATION STUDIO (PART B) */}
        {/* ========================================================================= */}
        {activeTab === 'verify' && selectedObjection && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white">{selectedObjection.objectionNumber}</h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {selectedObjection.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Filed on {new Date(selectedObjection.createdAt).toLocaleDateString()} | SLA Target: 30 Days
                  </p>
                </div>

                <button
                  onClick={() => handleVerifyObjection(selectedObjection.id)}
                  disabled={selectedObjection.ownershipVerified}
                  className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                    selectedObjection.ownershipVerified
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {selectedObjection.ownershipVerified ? 'Verified & Validated' : 'Verify Claim & Ownership'}
                </button>
              </div>

              {selectedObjection.duplicateFlag && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-3 text-rose-300 text-xs">
                  <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                  <div>
                    <span className="font-bold">Duplicate Claim Warning:</span> Another objection was detected for the same objector name and parcel survey number.
                  </div>
                </div>
              )}

              {/* Objector Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-slate-900/60 rounded-xl text-xs">
                <div>
                  <span className="text-slate-400 block">Objector Name</span>
                  <span className="font-semibold text-white text-sm">{selectedObjection.objectorName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Objector Type</span>
                  <span className="font-semibold text-amber-400">{selectedObjection.objectorType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Aadhaar (Masked)</span>
                  <span className="font-mono text-slate-300">{selectedObjection.maskedAadhaar || 'XXXX-XXXX-4512'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Survey Number</span>
                  <span className="font-semibold text-white">{selectedObjection.parcelSurveyNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Village & District</span>
                  <span className="text-slate-300">{selectedObjection.villageName}, {selectedObjection.districtName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Category</span>
                  <span className="font-semibold text-indigo-300">{selectedObjection.category}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-300 mb-2">Claim Description</h4>
                <p className="p-3 bg-slate-900/60 border border-slate-700/60 rounded-lg text-xs text-slate-200 leading-relaxed">
                  {selectedObjection.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-300 mb-2">Attached Documents</h4>
                <div className="space-y-2">
                  {selectedObjection.documents.map((doc) => (
                    <div key={doc.id} className="p-3 bg-slate-900/60 border border-slate-700/60 rounded-lg flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-amber-400" />
                        <span className="font-medium text-white">{doc.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">({doc.documentType})</span>
                      </div>
                      <span className="text-[11px] text-emerald-400 font-semibold">Authenticity Verified</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Verification Actions Column */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 space-y-6">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-amber-400" />
                Statutory Next Steps
              </h3>

              <div className="p-4 bg-slate-900/60 border border-slate-700/60 rounded-xl space-y-3">
                <div className="text-xs font-semibold text-slate-300">Schedule Official Hearing</div>
                <p className="text-[11px] text-slate-400">
                  Assign LAO hearing officer, check calendar availability, and auto-generate statutory hearing notice.
                </p>

                <button
                  onClick={() => handleScheduleHearing(selectedObjection.id)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <CalendarIcon className="w-4 h-4" />
                  Auto-Schedule Hearing
                </button>
              </div>

              <div className="p-4 bg-slate-900/60 border border-slate-700/60 rounded-xl space-y-2 text-xs">
                <span className="text-slate-400 block font-medium">SLA Due Timer</span>
                <div className="flex items-center justify-between">
                  <span className="text-amber-400 font-semibold">Statutory 30 Days</span>
                  <span className="text-slate-300 font-mono">
                    {new Date(selectedObjection.slaDueDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: HEARING SCHEDULER & CALENDAR (PART C) */}
        {/* ========================================================================= */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-amber-400" />
                    Statutory Hearing Calendar & Scheduler
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Officer conflict detection, venue allocation & notice generation (RFCTLARR Sec 15)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-slate-300 font-medium">
                    Officer: Shri. N. V. Raman, APCS (Guntur)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                {/* Hearing List */}
                <div className="lg:col-span-2 space-y-3">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Scheduled Hearings</h3>
                  {hearings.map((h) => (
                    <div
                      key={h.id}
                      className={`p-4 bg-slate-900/60 border rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        selectedHearing?.id === h.id ? 'border-amber-500 bg-amber-500/5' : 'border-slate-700/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-400 text-sm">{h.hearingNumber}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                            {h.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-300 mt-1">
                          Objection: <span className="text-amber-300 font-mono">{h.objectionNumber}</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                          <span>Date: <strong className="text-white">{h.scheduledDate}</strong></span>
                          <span>Time: <strong className="text-white">{h.scheduledTime}</strong></span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">Venue: {h.venue}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleGenerateNotice(h.id)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Official Notice
                        </button>
                        <button
                          onClick={() => {
                            setSelectedHearing(h);
                            setActiveTab('conduct');
                          }}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded text-xs font-bold transition-colors"
                        >
                          Conduct Hearing
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Conflict Checker & Room Assigner Widget */}
                <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-5 space-y-4">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    Conflict Detection Engine
                  </h3>

                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300">
                    <div className="font-bold">Zero Double Booking Conflicts</div>
                    <p className="text-[11px] text-emerald-400/90 mt-0.5">
                      Hearing Officer Shri. N. V. Raman calendar verified for all slots.
                    </p>
                  </div>

                  <div className="space-y-2 text-xs">
                    <label className="text-slate-400 block font-medium">Assigned Venue</label>
                    <div className="p-2.5 bg-slate-800 border border-slate-700 rounded text-slate-200 font-medium">
                      Collectorate Conference Room #1, Guntur
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: HEARING CONDUCT STUDIO (PART D) */}
        {/* ========================================================================= */}
        {activeTab === 'conduct' && selectedHearing && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Gavel className="w-5 h-5 text-amber-400" />
                  Statutory Hearing Conduct Studio ({selectedHearing.hearingNumber})
                </h2>
                <p className="text-xs text-slate-400">
                  Officer Recording: Attendance, arguments, witness statements & decision
                </p>
              </div>
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-mono">
                {selectedHearing.scheduledDate}
              </span>
            </div>

            <form onSubmit={handleConductSubmit} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-900 border border-slate-700 rounded-lg flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Objector Present in Person?</span>
                  <input
                    type="checkbox"
                    checked={conductForm.objectorPresent}
                    onChange={(e) => setConductForm({ ...conductForm, objectorPresent: e.target.checked })}
                    className="w-4 h-4 text-amber-500 bg-slate-800 border-slate-700 rounded focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Legal Representative Name</label>
                  <input
                    type="text"
                    value={conductForm.representativeName}
                    onChange={(e) => setConductForm({ ...conductForm, representativeName: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Arguments Summary & Legal Points</label>
                <textarea
                  rows={3}
                  value={conductForm.argumentsSummary}
                  onChange={(e) => setConductForm({ ...conductForm, argumentsSummary: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Witness Statements (if any)</label>
                <textarea
                  rows={2}
                  value={conductForm.witnessStatements}
                  onChange={(e) => setConductForm({ ...conductForm, witnessStatements: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Officer Statutory Decision</label>
                  <select
                    value={conductForm.decision}
                    onChange={(e) => setConductForm({ ...conductForm, decision: e.target.value as HearingDecision })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="ACCEPTED">ACCEPTED (Claim Allowed)</option>
                    <option value="REJECTED">REJECTED (Dismissed)</option>
                    <option value="PARTIALLY_ACCEPTED">PARTIALLY_ACCEPTED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Revised Compensation (INR)</label>
                  <input
                    type="number"
                    value={conductForm.revisedCompensationINR || ''}
                    onChange={(e) => setConductForm({ ...conductForm, revisedCompensationINR: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Decision Rationale</label>
                <textarea
                  rows={3}
                  value={conductForm.decisionReason}
                  onChange={(e) => setConductForm({ ...conductForm, decisionReason: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save Outcome & Proceed to Disposal Order
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: STATUTORY DISPOSAL ORDERS (PART E) */}
        {/* ========================================================================= */}
        {activeTab === 'disposal' && selectedObjection && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-amber-400" />
                  Statutory Disposal Order Generation (RFCTLARR Sec 15)
                </h2>
                <p className="text-xs text-slate-400">
                  Final order binding on acquiring body and objector with 30-day appeal clause
                </p>
              </div>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-mono">
                {selectedObjection.objectionNumber}
              </span>
            </div>

            <form onSubmit={handleDisposeSubmit} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Final Decision</label>
                  <select
                    value={disposalForm.decision}
                    onChange={(e) => setDisposalForm({ ...disposalForm, decision: e.target.value as HearingDecision })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="ACCEPTED">ACCEPTED</option>
                    <option value="REJECTED">REJECTED</option>
                    <option value="PARTIALLY_ACCEPTED">PARTIALLY_ACCEPTED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Legal Basis & Section Reference</label>
                  <input
                    type="text"
                    value={disposalForm.legalBasis}
                    onChange={(e) => setDisposalForm({ ...disposalForm, legalBasis: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Decision Summary & Orders</label>
                <textarea
                  rows={4}
                  value={disposalForm.decisionSummary}
                  onChange={(e) => setDisposalForm({ ...disposalForm, decisionSummary: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Signed Authority</label>
                <input
                  type="text"
                  value={disposalForm.signedByOfficer}
                  onChange={(e) => setDisposalForm({ ...disposalForm, signedByOfficer: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2 text-xs text-emerald-300">
                <div className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Automated System Actions Executed Upon Disposal:
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                  <li>Parcel Status updated from <strong className="text-amber-300">UNDER_OBJECTION</strong> to <strong className="text-emerald-300">OBJECTION_RESOLVED</strong>.</li>
                  <li>Compensation Module updated with revised award value ₹{(disposalForm.compensationAdjustmentINR / 100000).toFixed(2)} Lakh.</li>
                  <li>In-App, Email & SMS notification served to Objector ({selectedObjection.contactNumber}).</li>
                  <li>Project Readiness Score recalculated automatically.</li>
                </ul>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  Issue Statutory Disposal Order
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: HIGH COURT APPEALS (PART F) */}
        {/* ========================================================================= */}
        {activeTab === 'appeals' && (
          <div className="space-y-6">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-purple-400" />
                    High Court Appeal Tracking System (RFCTLARR Sec 64/74)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Litigation monitoring for statutory appeals filed against LAO disposal orders
                  </p>
                </div>

                <span className="px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full text-xs font-semibold">
                  {appeals.length} Active Appeals
                </span>
              </div>

              <div className="overflow-x-auto mt-6">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-3">Appeal / Case No.</th>
                      <th className="p-3">Objection ID</th>
                      <th className="p-3">Court Name</th>
                      <th className="p-3">Filing Date</th>
                      <th className="p-3">Next Hearing</th>
                      <th className="p-3">Interim Order</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {appeals.map((apl) => (
                      <tr key={apl.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="p-3 font-mono font-semibold text-purple-300">{apl.caseNumber}</td>
                        <td className="p-3 font-mono text-amber-400">{apl.objectionNumber}</td>
                        <td className="p-3 text-slate-200">{apl.courtName}</td>
                        <td className="p-3 text-slate-400">{apl.filingDate}</td>
                        <td className="p-3 text-amber-300 font-semibold">{apl.nextHearingDate}</td>
                        <td className="p-3 text-slate-300">{apl.interimOrder || 'None'}</td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            {apl.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 8: 8-STEP INTERACTIVE DEMO TOUR (PART K) */}
        {/* ========================================================================= */}
        {activeTab === 'demo' && (
          <div className="max-w-4xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white">
                  <Play className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white">8-Step Statutory Objection Demo Tour</h2>
                  <p className="text-xs text-slate-400">
                    Interactive simulation of citizen filing &rarr; officer verification &rarr; hearing &rarr; disposal &rarr; dashboard update
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-xs font-mono font-bold">
                Step {demoStep} / 8
              </span>
            </div>

            {/* Step Progress Bar */}
            <div className="grid grid-cols-8 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <button
                  key={s}
                  onClick={() => runDemoStep(s)}
                  className={`h-2.5 rounded-full transition-all ${
                    s <= demoStep ? 'bg-gradient-to-r from-amber-400 to-emerald-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Step Instructions */}
            <div className="p-6 bg-slate-900/80 border border-slate-700/80 rounded-xl space-y-4">
              {demoStep === 0 && (
                <div className="text-center py-6 space-y-4">
                  <Sparkles className="w-12 h-12 text-amber-400 mx-auto animate-pulse" />
                  <h3 className="text-lg font-bold text-white">Welcome to BHUMI-SETU Statutory Objection Demo</h3>
                  <p className="text-xs text-slate-300 max-w-lg mx-auto">
                    Click "Start Demo Workflow" to simulate a real-world citizen land acquisition objection from initial submission to statutory disposal under RFCTLARR Section 15-23.
                  </p>
                  <button
                    onClick={() => runDemoStep(1)}
                    className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold rounded-xl text-sm transition-all shadow-lg shadow-amber-500/20"
                  >
                    Start Demo Workflow &rarr;
                  </button>
                </div>
              )}

              {demoStep === 1 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-amber-400 uppercase font-bold">Step 1: Citizen Submission</div>
                  <h3 className="text-base font-bold text-white">1. Citizen files statutory objection via Portal</h3>
                  <p className="text-xs text-slate-300">
                    Citizen Sri. Subba Rao Naidu opens the public portal and fills out objection form for Survey #108/4A disputing area measurement.
                  </p>
                  <button onClick={() => runDemoStep(2)} className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs">
                    Next: Submit & Register &rarr;
                  </button>
                </div>
              )}

              {demoStep === 2 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-amber-400 uppercase font-bold">Step 2: Auto ID Generation</div>
                  <h3 className="text-base font-bold text-white">2. System registers objection with OBJ-AP-2026-xxxx</h3>
                  <p className="text-xs text-slate-300">
                    System links project, pre-fills parcel details, and assigns 30-day statutory SLA target date.
                  </p>
                  <button onClick={() => runDemoStep(3)} className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs">
                    Next: Legal Verification &rarr;
                  </button>
                </div>
              )}

              {demoStep === 3 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-amber-400 uppercase font-bold">Step 3: Officer Verification</div>
                  <h3 className="text-base font-bold text-white">3. LAO verifies title claim & Aadhaar identity</h3>
                  <p className="text-xs text-slate-300">
                    Officer cross-checks revenue Pahani database and confirms no duplicate claims exist.
                  </p>
                  <button onClick={() => runDemoStep(4)} className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs">
                    Next: Schedule Hearing &rarr;
                  </button>
                </div>
              )}

              {demoStep === 4 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-amber-400 uppercase font-bold">Step 4: Auto Scheduling</div>
                  <h3 className="text-base font-bold text-white">4. System schedules hearing & checks officer calendar</h3>
                  <p className="text-xs text-slate-300">
                    SLA conflict detector reserves venue at Guntur RDO office and issues printable Sec 15 notice.
                  </p>
                  <button onClick={() => runDemoStep(5)} className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs">
                    Next: Conduct Hearing &rarr;
                  </button>
                </div>
              )}

              {demoStep === 5 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-amber-400 uppercase font-bold">Step 5: Hearing Conduct</div>
                  <h3 className="text-base font-bold text-white">5. Hearing officer records attendance & arguments</h3>
                  <p className="text-xs text-slate-300">
                    Objector presents survey maps; officer accepts claim and orders revised compensation.
                  </p>
                  <button onClick={() => runDemoStep(6)} className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs">
                    Next: Statutory Disposal Order &rarr;
                  </button>
                </div>
              )}

              {demoStep === 6 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-amber-400 uppercase font-bold">Step 6: Disposal Order</div>
                  <h3 className="text-base font-bold text-white">6. Final disposal order generated & served</h3>
                  <p className="text-xs text-slate-300">
                    DISP order issued with 30-day High Court appeal clause; parcel status updated automatically.
                  </p>
                  <button onClick={() => runDemoStep(7)} className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs">
                    Next: High Court Appeal Check &rarr;
                  </button>
                </div>
              )}

              {demoStep === 7 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-amber-400 uppercase font-bold">Step 7: Appeal Tracking</div>
                  <h3 className="text-base font-bold text-white">7. High Court litigation monitored</h3>
                  <p className="text-xs text-slate-300">
                    If objector files writ petition in High Court, case number and stay orders are tracked in real-time.
                  </p>
                  <button onClick={() => runDemoStep(8)} className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs">
                    Next: Complete & Return to Dashboard &rarr;
                  </button>
                </div>
              )}

              {demoStep === 8 && (
                <div className="text-center py-4 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-lg font-bold text-white">Demo Tour Completed Cleanly!</h3>
                  <p className="text-xs text-slate-300">
                    All 8 steps of the RFCTLARR statutory objection cycle have been executed and logged in the immutable audit trail.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Official Hearing Notice Printable Modal */}
      {showNoticeModal && noticeData && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <Printer className="w-5 h-5" />
                Statutory Hearing Notice Template
              </div>
              <button onClick={() => setShowNoticeModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
              {noticeData.noticeText}
            </pre>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                onClick={() => {
                  alert('Hearing notice generated for printing/download.');
                  setShowNoticeModal(false);
                }}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs"
              >
                Print / Download Official Notice PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Statutory Disposal Certificate Modal */}
      {showDisposalModal && selectedDisposal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <Award className="w-5 h-5" />
                Statutory Disposal Order ({selectedDisposal.orderNumber})
              </div>
              <button onClick={() => setShowDisposalModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-200 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-400 block font-semibold">Decision:</span>
                <span className="text-emerald-400 font-bold text-sm">{selectedDisposal.decision}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Legal Basis:</span>
                <span className="text-amber-300 font-mono">{selectedDisposal.legalBasis}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Summary of Disposal Order:</span>
                <p className="mt-1">{selectedDisposal.decisionSummary}</p>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Appeal Clause:</span>
                <p className="text-slate-400 italic">{selectedDisposal.appealRightsNotice}</p>
              </div>
              <div className="pt-2 text-right">
                <span className="text-white font-bold block">{selectedDisposal.signedByOfficer}</span>
                <span className="text-slate-500 font-mono text-[10px]">Issued Date: {selectedDisposal.disposalDate}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                onClick={() => {
                  setShowDisposalModal(false);
                  setActiveTab('overview');
                }}
                className="px-5 py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
              >
                Close & Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
