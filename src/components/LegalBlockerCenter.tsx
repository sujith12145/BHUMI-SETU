import React, { useState } from 'react';
import {
  Scale,
  CheckCircle2,
  Gavel,
  FileText,
  AlertTriangle,
  Clock,
  Plus,
  Search,
  Filter,
  Play,
  Sparkles,
  MapPin,
  Building2,
  Printer,
  ShieldCheck,
  Award,
  Upload,
  Send,
  Calendar,
  UserCheck,
  CheckSquare,
  ShieldAlert,
  FileCheck,
  ArrowRight,
  TrendingDown,
  DollarSign,
  ChevronRight,
  Eye,
  Lock,
} from 'lucide-react';
import { UserSession } from '../auth/types';
import {
  LegalCase,
  CaseHearing,
  LegalOpinion,
  StayOrder,
  CourtType,
  CaseType,
  InterimOrderType,
  RiskSeverity,
} from '../services/legal/types';
import { legalService } from '../services/legal/legalService';
import { auditService } from '../services/auditService';

interface LegalBlockerCenterProps {
  user: UserSession | null;
}

export const LegalBlockerCenter: React.FC<LegalBlockerCenterProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<
    'blockers' | 'register' | 'lifecycle' | 'hearings' | 'opinions' | 'parcel_legal' | 'project_impact' | 'demo'
  >('blockers');

  const [cases, setCases] = useState<LegalCase[]>(() => legalService.getCases());
  const [opinions, setOpinions] = useState<LegalOpinion[]>(() => legalService.getOpinions());
  const [hearings, setHearings] = useState<CaseHearing[]>(() => legalService.getAllHearings());
  const [selectedCase, setSelectedCase] = useState<LegalCase | null>(cases[0] || null);

  const [searchQuery, setSearchQuery] = useState('');
  const [courtFilter, setCourtFilter] = useState<string>('ALL');

  // Form: Case Registration
  const [regForm, setRegForm] = useState({
    caseNumber: 'WP/2026/91204',
    courtName: 'High Court of Andhra Pradesh' as CourtType,
    caseType: 'Writ Petition' as CaseType,
    petitioner: 'Suryanarayana Raju & 5 Others',
    respondent: 'District Collector Guntur & NHAI Regional Officer',
    filingDate: '2026-08-10',
    affectedParcelIds: ['PARCEL-AP-GNT-104', 'PARCEL-AP-GNT-108'],
    affectedParcelSurveyNumbers: '104/2B, 108/4A',
    affectedProjectIds: ['proj-001'],
    affectedProjectNames: 'NH-48 Highway Expansion (Guntur Sector)',
    description: 'Challenging land acquisition market rate valuation determined under Section 26. Requesting 2.0x commercial rate multiplier.',
    reliefSought: 'Ad-interim stay on physical possession and enhancement of compensation solatium.',
    govtAdvocate: 'Adv. M. V. Subba Rao, Govt Pleader',
    petitionerAdvocate: 'Adv. K. L. N. Swamy',
    estimatedDelayDays: 120,
    costImpactLakhs: 180,
  });

  // Form: Interim Order
  const [orderForm, setOrderForm] = useState({
    orderType: 'STAY_ORDER' as InterimOrderType,
    orderSummary: 'Ad-interim stay on physical dispossession granted pending counter-affidavit filing.',
    scopeDescription: 'Stay on possession for Survey #104/2B and #108/4A along NH-48 corridor.',
  });

  // Form: Schedule Hearing
  const [hearingForm, setHearingForm] = useState({
    hearingDate: '2026-09-28',
    scheduledTime: '10:30 AM',
    assignedAdvocate: 'Adv. M. V. Subba Rao',
    purpose: 'Hearing on Vacate Stay Petition filed by Government Pleader',
  });

  // Form: Legal Opinion
  const [opinionForm, setOpinionForm] = useState({
    opinionBy: 'Shri. P. V. Reddy',
    opinionByRole: 'Additional Advocate General' as const,
    opinionDate: '2026-08-25',
    summary: 'High Court stay can be vacated by producing registered post notice delivery receipts. Case strength is strong.',
    riskAssessment: 'HIGH' as RiskSeverity,
    recommendedAction: 'File counter-affidavit with postal receipts and seek fast-track listing for early disposal.',
  });

  // Demo step state
  const [demoStep, setDemoStep] = useState(0);

  const refreshData = () => {
    const updated = legalService.getCases();
    setCases(updated);
    setOpinions(legalService.getOpinions());
    setHearings(legalService.getAllHearings());
    if (selectedCase) {
      const refreshedCase = legalService.getCaseById(selectedCase.id);
      if (refreshedCase) setSelectedCase(refreshedCase);
    }
  };

  const handleRegisterCase = (e: React.FormEvent) => {
    e.preventDefault();
    const created = legalService.registerCase({
      ...regForm,
      affectedParcelIds: regForm.affectedParcelIds,
      affectedParcelSurveyNumbers: regForm.affectedParcelSurveyNumbers.split(',').map((s) => s.trim()),
      affectedProjectIds: regForm.affectedProjectIds,
      affectedProjectNames: [regForm.affectedProjectNames],
    });
    refreshData();
    setSelectedCase(created);
    setActiveTab('lifecycle');
    alert(`Court Case registered successfully!\nCase ID: ${created.caseIdNumber}\nCase No: ${created.caseNumber}`);
  };

  const handleRecordOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    const officerName = user?.name || 'LAO Legal Officer';
    const updated = legalService.recordInterimOrder(
      selectedCase.id,
      orderForm.orderType,
      orderForm.orderSummary,
      orderForm.scopeDescription,
      officerName
    );
    refreshData();
    setSelectedCase(updated);
    alert(
      `Interim Order recorded!\nType: ${orderForm.orderType}\nPhysical Possession Gate: ${
        orderForm.orderType === 'STAY_ORDER' ? 'AUTO-BLOCKED (LEGAL_HOLD)' : 'ACTIVE'
      }`
    );
  };

  const handleScheduleHearingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    const h = legalService.scheduleHearing({
      caseId: selectedCase.id,
      ...hearingForm,
    });
    refreshData();
    alert(`Court Hearing scheduled for Case ${selectedCase.caseNumber} on ${h.hearingDate} at ${h.courtName}`);
  };

  const handleAddOpinionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    const op = legalService.addOpinion({
      caseId: selectedCase.id,
      caseNumber: selectedCase.caseNumber,
      parcelId: selectedCase.affectedParcelIds[0],
      opinionBy: opinionForm.opinionBy,
      opinionByRole: opinionForm.opinionByRole,
      opinionDate: opinionForm.opinionDate,
      summary: opinionForm.summary,
      riskAssessment: opinionForm.riskAssessment,
      recommendedAction: opinionForm.recommendedAction,
      documentUrl: '#',
    });
    refreshData();
    alert(`Legal Opinion ${op.opinionNumber} issued by ${op.opinionBy} (${op.riskAssessment} Risk)`);
  };

  // Demo step runner
  const runDemoStep = (stepIndex: number) => {
    setDemoStep(stepIndex);
    if (stepIndex === 1) {
      setActiveTab('register');
    } else if (stepIndex === 2) {
      const created = legalService.registerCase({
        caseNumber: 'WP/2026/89412',
        courtName: 'High Court of Andhra Pradesh',
        caseType: 'Writ Petition',
        petitioner: 'Koteswara Rao Naidu',
        respondent: 'District Collector Guntur',
        filingDate: '2026-08-10',
        affectedParcelIds: ['PARCEL-AP-GNT-104', 'p-10293'],
        affectedParcelSurveyNumbers: ['104/2B', '128/2'],
        affectedProjectIds: ['proj-001'],
        affectedProjectNames: ['NH-48 Highway Expansion'],
        description: 'Challenging land valuation multiplier.',
        reliefSought: 'Ad-interim stay on physical possession.',
        govtAdvocate: 'Adv. M. V. Subba Rao',
        petitionerAdvocate: 'Adv. Suresh Kulkarni',
      });
      refreshData();
      setSelectedCase(created);
      setActiveTab('lifecycle');
    } else if (stepIndex === 3) {
      if (selectedCase) {
        legalService.recordInterimOrder(
          selectedCase.id,
          'STAY_ORDER',
          'Ad-interim stay granted on physical possession',
          'Stay on Survey #104/2B and #128/2',
          user?.name || 'Legal Officer'
        );
        refreshData();
      }
    } else if (stepIndex === 4) {
      setActiveTab('parcel_legal');
    } else if (stepIndex === 5) {
      setActiveTab('hearings');
    } else if (stepIndex === 6) {
      setActiveTab('opinions');
    } else if (stepIndex === 7) {
      setActiveTab('project_impact');
    } else if (stepIndex === 8) {
      setActiveTab('blockers');
    }
  };

  const filteredCases = cases.filter((c) => {
    const matchesSearch =
      c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.caseIdNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.petitioner.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourt = courtFilter === 'ALL' || c.courtName === courtFilter;
    return matchesSearch && matchesCourt;
  });

  const stats = legalService.getSummaryStats();
  const projectImpact = legalService.getProjectLegalImpact('proj-001');

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl">
              <Scale className="w-7 h-7 text-rose-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  Legal Blocker Board & Court Case Tracking
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Litigation Risk Engine Active
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                Court litigation, stay orders, judicial hearing calendar, legal opinions & project delay impacts
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('demo')}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-rose-500/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Interactive Legal Demo Tour
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 mt-6 border-b border-slate-800 overflow-x-auto pb-px">
        {[
          { id: 'blockers', label: 'Legal Blocker Board', icon: ShieldAlert, badge: `${stats.criticalStayOrders} Stays` },
          { id: 'register', label: 'Register Court Case', icon: Plus, badge: null },
          { id: 'lifecycle', label: 'Case Status & Orders', icon: Gavel, badge: selectedCase ? selectedCase.caseIdNumber : null },
          { id: 'hearings', label: 'Hearing Calendar', icon: Calendar, badge: `${hearings.length}` },
          { id: 'opinions', label: 'Legal Opinions Repository', icon: FileText, badge: `${opinions.length}` },
          { id: 'parcel_legal', label: 'Parcel Legal Status', icon: Lock, badge: 'Gate' },
          { id: 'project_impact', label: 'Project Delay Impact', icon: TrendingDown, badge: `₹${projectImpact.financialImpactCr}Cr` },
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
                  ? 'border-rose-500 text-rose-400 bg-rose-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-rose-400' : 'text-slate-500'}`} />
              {tab.label}
              {tab.badge && (
                <span
                  className={`ml-1.5 px-2 py-0.5 text-xs rounded-full ${
                    isActive
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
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
        {/* TAB 1: LEGAL BLOCKER BOARD (PART C) */}
        {/* ========================================================================= */}
        {activeTab === 'blockers' && (
          <div className="space-y-6">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Court Cases</div>
                <div className="text-2xl font-extrabold text-white mt-1">{stats.totalCases}</div>
                <div className="text-xs text-slate-400 mt-1">Registered Litigations</div>
              </div>
              <div className="bg-slate-800/80 border border-rose-500/30 bg-rose-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-rose-400 uppercase tracking-wider">🔴 Critical Stay Orders</div>
                <div className="text-2xl font-extrabold text-rose-300 mt-1">{stats.criticalStayOrders}</div>
                <div className="text-xs text-rose-400/80 mt-1">Possession Blocked</div>
              </div>
              <div className="bg-slate-800/80 border border-amber-500/30 bg-amber-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider">🟠 High Risk Pending</div>
                <div className="text-2xl font-extrabold text-amber-300 mt-1">{stats.highRiskCases}</div>
                <div className="text-xs text-amber-400/80 mt-1">No Stay, In Hearing</div>
              </div>
              <div className="bg-slate-800/80 border border-yellow-500/30 bg-yellow-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-yellow-400 uppercase tracking-wider">🟡 Medium Risk</div>
                <div className="text-2xl font-extrabold text-yellow-300 mt-1">{stats.mediumRiskCases}</div>
                <div className="text-xs text-yellow-400/80 mt-1">Compensation Reference</div>
              </div>
              <div className="bg-slate-800/80 border border-purple-500/30 bg-purple-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Parcels Blocked</div>
                <div className="text-2xl font-extrabold text-purple-300 mt-1">{stats.parcelsBlockedTotal}</div>
                <div className="text-xs text-purple-400/80 mt-1">Survey Numbers</div>
              </div>
              <div className="bg-slate-800/80 border border-teal-500/30 bg-teal-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-teal-400 uppercase tracking-wider">Est. Delay Days</div>
                <div className="text-2xl font-extrabold text-teal-300 mt-1">{stats.estimatedTotalDelayDays} Days</div>
                <div className="text-xs text-teal-400/80 mt-1">Acquisition Lag</div>
              </div>
              <div className="bg-slate-800/80 border border-emerald-500/30 bg-emerald-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Financial Impact</div>
                <div className="text-2xl font-extrabold text-emerald-300 mt-1">₹{stats.estimatedFinancialImpactCr} Cr</div>
                <div className="text-xs text-emerald-400/80 mt-1">Interest & Escrow</div>
              </div>
            </div>

            {/* Blocker Categorization Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Critical Blockers List */}
              <div className="bg-slate-800/80 border border-rose-500/30 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-rose-500/30">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
                    <h3 className="font-bold text-white text-base">🔴 Critical Legal Blockers (Stay Orders)</h3>
                  </div>
                  <span className="text-xs text-rose-300 font-bold">{stats.criticalStayOrders} Active</span>
                </div>

                <div className="space-y-3">
                  {cases
                    .filter((c) => c.hasActiveStayOrder)
                    .map((c) => (
                      <div key={c.id} className="p-4 bg-slate-900/80 border border-rose-500/40 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-rose-400 text-sm">{c.caseIdNumber}</span>
                          <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded text-[10px] font-bold">
                            STAY ORDER ACTIVE
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-white">{c.caseNumber} &bull; {c.courtName}</div>
                        <div className="text-xs text-slate-300">Petitioner: {c.petitioner}</div>
                        <div className="text-xs text-purple-300 font-semibold">
                          {c.affectedParcelIds.length} Parcels Blocked ({c.affectedParcelSurveyNumbers.join(', ')})
                        </div>
                        <div className="text-[11px] text-amber-300 flex items-center justify-between pt-1 border-t border-slate-800">
                          <span>Next Hearing: <strong>{c.nextHearingDate || 'Awaiting Listing'}</strong></span>
                          <button
                            onClick={() => {
                              setSelectedCase(c);
                              setActiveTab('lifecycle');
                            }}
                            className="text-xs text-rose-400 underline font-bold"
                          >
                            Inspect & Vacate &rarr;
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* High Risk Pending List */}
              <div className="bg-slate-800/80 border border-amber-500/30 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-amber-500/30">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-500" />
                    <h3 className="font-bold text-white text-base">🟠 High Risk (No Stay, Pending)</h3>
                  </div>
                  <span className="text-xs text-amber-300 font-bold">{stats.highRiskCases} Active</span>
                </div>

                <div className="space-y-3">
                  {cases
                    .filter((c) => !c.hasActiveStayOrder && c.status === 'HEARING')
                    .map((c) => (
                      <div key={c.id} className="p-4 bg-slate-900/80 border border-amber-500/40 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-amber-400 text-sm">{c.caseIdNumber}</span>
                          <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded text-[10px] font-bold">
                            PENDING HEARING
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-white">{c.caseNumber} &bull; {c.courtName}</div>
                        <div className="text-xs text-slate-300">{c.description}</div>
                        <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800 flex justify-between">
                          <span>Advocate: {c.govtAdvocate}</span>
                          <span className="text-amber-400">Est. Delay: {c.estimatedDelayDays}d</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Medium Risk & Financial Cost Column */}
              <div className="bg-slate-800/80 border border-yellow-500/30 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-yellow-500/30">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-yellow-500" />
                    <h3 className="font-bold text-white text-base">🟡 Medium Risk (Compensation Disputes)</h3>
                  </div>
                  <span className="text-xs text-yellow-300 font-bold">{stats.mediumRiskCases} References</span>
                </div>

                <div className="p-4 bg-slate-900/80 border border-yellow-500/40 rounded-xl space-y-3">
                  <div className="text-xs text-slate-300 leading-relaxed">
                    Section 64 statutory reference petitions pending in Land Acquisition Tribunal. No stay on physical possession, but potential escrow interest burden.
                  </div>
                  <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                    <span className="text-slate-400 block">Total Financial Impact:</span>
                    <span className="text-emerald-400 font-bold text-lg">₹{stats.estimatedFinancialImpactCr} Crore</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: COURT CASE REGISTRATION (PART A) */}
        {/* ========================================================================= */}
        {activeTab === 'register' && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-700/60">
              <div className="p-2 bg-rose-500/10 border border-rose-500/30 rounded-lg">
                <Plus className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Register Court Litigation Case</h2>
                <p className="text-xs text-slate-400">
                  Track writ petitions, civil suits, compensation references & judicial stay orders
                </p>
              </div>
            </div>

            <form onSubmit={handleRegisterCase} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Court Case Number</label>
                  <input
                    type="text"
                    value={regForm.caseNumber}
                    onChange={(e) => setRegForm({ ...regForm, caseNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Court Name</label>
                  <select
                    value={regForm.courtName}
                    onChange={(e) => setRegForm({ ...regForm, courtName: e.target.value as CourtType })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="Supreme Court of India">Supreme Court of India</option>
                    <option value="High Court of Andhra Pradesh">High Court of Andhra Pradesh</option>
                    <option value="High Court of Karnataka">High Court of Karnataka</option>
                    <option value="District Court Guntur">District Court Guntur</option>
                    <option value="Land Acquisition Tribunal">Land Acquisition Tribunal</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Case Type</label>
                  <select
                    value={regForm.caseType}
                    onChange={(e) => setRegForm({ ...regForm, caseType: e.target.value as CaseType })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="Writ Petition">Writ Petition</option>
                    <option value="Civil Suit">Civil Suit</option>
                    <option value="Appeal">Appeal</option>
                    <option value="PIL">PIL</option>
                    <option value="Compensation Dispute">Compensation Dispute</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Filing Date</label>
                  <input
                    type="date"
                    value={regForm.filingDate}
                    onChange={(e) => setRegForm({ ...regForm, filingDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Petitioner Name(s)</label>
                  <input
                    type="text"
                    value={regForm.petitioner}
                    onChange={(e) => setRegForm({ ...regForm, petitioner: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Respondent Name(s)</label>
                  <input
                    type="text"
                    value={regForm.respondent}
                    onChange={(e) => setRegForm({ ...regForm, respondent: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Government Advocate Assigned</label>
                  <input
                    type="text"
                    value={regForm.govtAdvocate}
                    onChange={(e) => setRegForm({ ...regForm, govtAdvocate: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Petitioner Advocate</label>
                  <input
                    type="text"
                    value={regForm.petitionerAdvocate}
                    onChange={(e) => setRegForm({ ...regForm, petitionerAdvocate: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Affected Survey Numbers (Comma Separated)</label>
                <input
                  type="text"
                  value={regForm.affectedParcelSurveyNumbers}
                  onChange={(e) => setRegForm({ ...regForm, affectedParcelSurveyNumbers: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Relief Sought & Arguments</label>
                <textarea
                  rows={3}
                  value={regForm.reliefSought}
                  onChange={(e) => setRegForm({ ...regForm, reliefSought: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Register Court Case
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: CASE STATUS & INTERIM ORDERS (PART B) */}
        {/* ========================================================================= */}
        {activeTab === 'lifecycle' && selectedCase && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white">{selectedCase.caseNumber} ({selectedCase.caseIdNumber})</h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      {selectedCase.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {selectedCase.courtName} | Filed: {selectedCase.filingDate}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {selectedCase.hasActiveStayOrder && (
                    <span className="px-3 py-1 bg-rose-500 text-slate-950 font-bold rounded text-xs animate-pulse">
                      STAY ORDER ACTIVE
                    </span>
                  )}
                </div>
              </div>

              {/* Case Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-slate-900/60 rounded-xl text-xs">
                <div>
                  <span className="text-slate-400 block">Petitioner</span>
                  <span className="font-semibold text-white">{selectedCase.petitioner}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Govt Advocate</span>
                  <span className="font-semibold text-amber-400">{selectedCase.govtAdvocate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Case Type</span>
                  <span className="text-slate-300">{selectedCase.caseType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Blocked Parcels</span>
                  <span className="font-semibold text-rose-400">{selectedCase.affectedParcelSurveyNumbers.join(', ')}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Affected Project</span>
                  <span className="text-slate-200">{selectedCase.affectedProjectNames[0]}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Next Hearing</span>
                  <span className="font-bold text-amber-300">{selectedCase.nextHearingDate || 'Awaiting Listing'}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-300 mb-2">Relief Sought</h4>
                <p className="p-3 bg-slate-900/60 border border-slate-700/60 rounded-lg text-xs text-slate-200 leading-relaxed">
                  {selectedCase.reliefSought}
                </p>
              </div>

              {/* Record Interim Order Form */}
              <div className="p-5 bg-slate-900/80 border border-rose-500/40 rounded-xl space-y-4">
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <Gavel className="w-4 h-4 text-rose-400" />
                  Record Judicial Interim Order (e.g. Stay Order)
                </h3>

                <form onSubmit={handleRecordOrderSubmit} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-300 block font-semibold mb-1">Interim Order Type</label>
                      <select
                        value={orderForm.orderType}
                        onChange={(e) => setOrderForm({ ...orderForm, orderType: e.target.value as InterimOrderType })}
                        className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-white font-bold"
                      >
                        <option value="STAY_ORDER">STAY_ORDER (Blocks Dispossession)</option>
                        <option value="STATUS_QUO">STATUS_QUO</option>
                        <option value="INTERIM_COMPENSATION">INTERIM_COMPENSATION</option>
                        <option value="NO_STAY">NO_STAY</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-300 block font-semibold mb-1">Scope of Order</label>
                      <input
                        type="text"
                        value={orderForm.scopeDescription}
                        onChange={(e) => setOrderForm({ ...orderForm, scopeDescription: e.target.value })}
                        className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-white"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-300 block font-semibold mb-1">Judicial Order Summary</label>
                    <textarea
                      rows={2}
                      value={orderForm.orderSummary}
                      onChange={(e) => setOrderForm({ ...orderForm, orderSummary: e.target.value })}
                      className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-white"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    Record Interim Order & Update Possession Gate
                  </button>
                </form>
              </div>
            </div>

            {/* Schedule Hearing & Opinion Column */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 space-y-6">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-400" />
                Schedule Court Hearing
              </h3>

              <form onSubmit={handleScheduleHearingSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-300 block font-semibold mb-1">Hearing Date</label>
                  <input
                    type="date"
                    value={hearingForm.hearingDate}
                    onChange={(e) => setHearingForm({ ...hearingForm, hearingDate: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-white"
                    required
                  />
                </div>

                <div>
                  <label className="text-slate-300 block font-semibold mb-1">Scheduled Time</label>
                  <input
                    type="text"
                    value={hearingForm.scheduledTime}
                    onChange={(e) => setHearingForm({ ...hearingForm, scheduledTime: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-300 block font-semibold mb-1">Advocate Assigned</label>
                  <input
                    type="text"
                    value={hearingForm.assignedAdvocate}
                    onChange={(e) => setHearingForm({ ...hearingForm, assignedAdvocate: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-white"
                    required
                  />
                </div>

                <div>
                  <label className="text-slate-300 block font-semibold mb-1">Hearing Purpose</label>
                  <textarea
                    rows={2}
                    value={hearingForm.purpose}
                    onChange={(e) => setHearingForm({ ...hearingForm, purpose: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-white"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Schedule Court Hearing
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: HEARING CALENDAR (PART E) */}
        {/* ========================================================================= */}
        {activeTab === 'hearings' && (
          <div className="space-y-6">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-amber-400" />
                    Judicial Hearing Calendar & Advocate Preparation
                  </h2>
                  <p className="text-xs text-slate-400">Upcoming court listings with 7-day and 1-day alert reminders</p>
                </div>
                <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-mono font-bold">
                  {hearings.length} Upcoming Listings
                </span>
              </div>

              <div className="space-y-3 mt-6">
                {hearings.map((h) => (
                  <div key={h.id} className="p-4 bg-slate-900/60 border border-slate-700/60 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-amber-400 text-sm">{h.caseNumber}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          {h.courtName}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 mt-1 font-semibold">Purpose: {h.purpose}</div>
                      <div className="text-xs text-slate-400 mt-1">
                        Advocate: <span className="text-white">{h.assignedAdvocate}</span> | Prep Status: <span className="text-emerald-400 font-semibold">{h.preparationStatus}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-sm font-extrabold text-amber-300">{h.hearingDate}</div>
                        <div className="text-xs text-slate-400">{h.scheduledTime}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: LEGAL OPINIONS REPOSITORY (PART F) */}
        {/* ========================================================================= */}
        {activeTab === 'opinions' && (
          <div className="space-y-6">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    Government Advocate Legal Opinion Repository
                  </h2>
                  <p className="text-xs text-slate-400">Formal legal opinions from GP, AAG & Special Counsel</p>
                </div>
                <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-xs font-mono font-bold">
                  {opinions.length} Opinions Recorded
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {opinions.map((op) => (
                  <div key={op.id} className="p-4 bg-slate-900/60 border border-slate-700/60 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-indigo-400 text-xs">{op.opinionNumber}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          op.riskAssessment === 'HIGH'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {op.riskAssessment} RISK
                      </span>
                    </div>

                    <div className="text-xs font-bold text-white">{op.opinionBy} ({op.opinionByRole})</div>
                    <div className="text-xs text-slate-400 font-mono">Case Ref: {op.caseNumber || 'N/A'}</div>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-2.5 rounded border border-slate-800">
                      "{op.summary}"
                    </p>
                    <div className="text-xs text-emerald-400 font-semibold">
                      Recommendation: {op.recommendedAction}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: PARCEL-LEVEL LEGAL STATUS (PART D) */}
        {/* ========================================================================= */}
        {activeTab === 'parcel_legal' && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-rose-400" />
                <h2 className="text-lg font-bold text-white">Parcel Legal Status & Injunction Check</h2>
              </div>
              <span className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full text-xs font-mono font-bold">
                Survey 104/2B
              </span>
            </div>

            <div className="space-y-4 mt-6 text-xs">
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl space-y-2 text-rose-300">
                <div className="font-bold text-sm flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  PHYSICAL POSSESSION GATE: BLOCKED (LEGAL_HOLD)
                </div>
                <p>
                  High Court of Andhra Pradesh ad-interim stay order is ACTIVE on Survey #104/2B (Case: WP/2026/48912). Physical land dispossession is strictly prohibited under Rule 3 Pre-Condition rules.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-900/60 rounded-xl">
                <div>
                  <span className="text-slate-400 block font-semibold">Case Number</span>
                  <span className="font-mono text-amber-400 font-bold">WP/2026/48912</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Court Name</span>
                  <span className="text-white">High Court of AP</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Next Hearing</span>
                  <span className="text-amber-300 font-bold">2026-09-22</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Assigned Advocate</span>
                  <span className="text-slate-200">Adv. M. V. Subba Rao</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: PROJECT IMPACT & MITIGATIONS (PART G) */}
        {/* ========================================================================= */}
        {activeTab === 'project_impact' && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-bold text-white">Project Legal Impact & Cost Mitigation Analysis</h2>
              </div>
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-mono font-bold">
                {projectImpact.projectName}
              </span>
            </div>

            <div className="space-y-4 mt-6 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-900/60 rounded-xl text-center">
                <div className="p-2 bg-slate-800 rounded">
                  <span className="text-slate-400 block text-[11px]">Active Cases</span>
                  <span className="text-xl font-bold text-white">{projectImpact.totalActiveCases}</span>
                </div>
                <div className="p-2 bg-rose-500/10 rounded border border-rose-500/30 text-rose-300">
                  <span className="block text-[11px]">Stay Orders</span>
                  <span className="text-xl font-bold">{projectImpact.stayOrdersCount}</span>
                </div>
                <div className="p-2 bg-amber-500/10 rounded border border-amber-500/30 text-amber-300">
                  <span className="block text-[11px]">Estimated Delay</span>
                  <span className="text-xl font-bold">{projectImpact.estimatedDelayDays} Days</span>
                </div>
                <div className="p-2 bg-emerald-500/10 rounded border border-emerald-500/30 text-emerald-300">
                  <span className="block text-[11px]">Cost Impact</span>
                  <span className="text-xl font-bold">₹{projectImpact.financialImpactCr} Cr</span>
                </div>
              </div>

              <div className="p-4 bg-slate-900/60 border border-slate-700/60 rounded-xl space-y-2">
                <div className="font-bold text-white text-sm">Recommended Mitigation Actions</div>
                <ul className="list-disc list-inside space-y-1.5 text-slate-300">
                  {projectImpact.mitigationActions.map((act, i) => (
                    <li key={i}>{act}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 8: 8-STEP INTERACTIVE DEMO TOUR (PART J) */}
        {/* ========================================================================= */}
        {activeTab === 'demo' && (
          <div className="max-w-4xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-r from-rose-600 to-amber-600 rounded-xl text-white">
                  <Play className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white">8-Step Statutory Legal Blocker Demo Tour</h2>
                  <p className="text-xs text-slate-400">
                    Interactive simulation of court case filing &rarr; stay order &rarr; auto-blocking possession gate &rarr; AI risk score jump &rarr; resolving case
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full text-xs font-mono font-bold">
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
                    s <= demoStep ? 'bg-gradient-to-r from-rose-400 to-amber-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Step Cards */}
            <div className="p-6 bg-slate-900/80 border border-slate-700/80 rounded-xl space-y-4">
              {demoStep === 0 && (
                <div className="text-center py-6 space-y-4">
                  <Sparkles className="w-12 h-12 text-rose-400 mx-auto animate-pulse" />
                  <h3 className="text-lg font-bold text-white">Welcome to BHUMI-SETU Legal Blocker Demo</h3>
                  <p className="text-xs text-slate-300 max-w-lg mx-auto">
                    Click "Start Demo Workflow" to simulate court case registration, stay order issuance, auto-blocking physical possession gate, and AI risk escalation.
                  </p>
                  <button
                    onClick={() => runDemoStep(1)}
                    className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white font-extrabold rounded-xl text-sm transition-all shadow-lg shadow-rose-500/20"
                  >
                    Start Demo Workflow &rarr;
                  </button>
                </div>
              )}

              {demoStep === 1 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-rose-400 uppercase font-bold">Step 1: Case Registration</div>
                  <h3 className="text-base font-bold text-white">1. Legal officer registers High Court Writ Petition</h3>
                  <p className="text-xs text-slate-300">
                    Writ Petition WP/2026/89412 registered for NH-48 parcel Survey #104/2B.
                  </p>
                  <button onClick={() => runDemoStep(2)} className="px-4 py-2 bg-rose-500 text-white font-bold rounded-lg text-xs">
                    Next: Register & Auto-ID &rarr;
                  </button>
                </div>
              )}

              {demoStep === 2 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-rose-400 uppercase font-bold">Step 2: Auto ID Generation</div>
                  <h3 className="text-base font-bold text-white">2. System generates CASE-AP-2026-0045</h3>
                  <p className="text-xs text-slate-300">
                    Links parcel ID, sets estimated delay of 180 days and cost impact of ₹2.4 Cr.
                  </p>
                  <button onClick={() => runDemoStep(3)} className="px-4 py-2 bg-rose-500 text-white font-bold rounded-lg text-xs">
                    Next: Issue Stay Order &rarr;
                  </button>
                </div>
              )}

              {demoStep === 3 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-rose-400 uppercase font-bold">Step 3: Judicial Stay Order</div>
                  <h3 className="text-base font-bold text-white">3. High Court issues ad-interim Stay Order</h3>
                  <p className="text-xs text-slate-300">
                    System marks parcel status as LEGAL_HOLD; AI Risk Score jumps +30 points.
                  </p>
                  <button onClick={() => runDemoStep(4)} className="px-4 py-2 bg-rose-500 text-white font-bold rounded-lg text-xs">
                    Next: Possession Gate Auto-Block &rarr;
                  </button>
                </div>
              )}

              {demoStep === 4 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-rose-400 uppercase font-bold">Step 4: Possession Gate Blocked</div>
                  <h3 className="text-base font-bold text-white">4. Physical possession gate Rule 3 BLOCKED</h3>
                  <p className="text-xs text-slate-300">
                    Possession checklist automatically blocks dispossession until Stay Order is vacated.
                  </p>
                  <button onClick={() => runDemoStep(5)} className="px-4 py-2 bg-rose-500 text-white font-bold rounded-lg text-xs">
                    Next: Schedule Court Hearing &rarr;
                  </button>
                </div>
              )}

              {demoStep === 5 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-rose-400 uppercase font-bold">Step 5: Hearing Calendar</div>
                  <h3 className="text-base font-bold text-white">5. Hearing scheduled & advocate alert set</h3>
                  <p className="text-xs text-slate-300">
                    Govt Pleader assigned for Vacate Stay hearing with 7-day and 1-day reminders.
                  </p>
                  <button onClick={() => runDemoStep(6)} className="px-4 py-2 bg-rose-500 text-white font-bold rounded-lg text-xs">
                    Next: Legal Opinion &rarr;
                  </button>
                </div>
              )}

              {demoStep === 6 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-rose-400 uppercase font-bold">Step 6: Legal Opinion</div>
                  <h3 className="text-base font-bold text-white">6. Additional Advocate General issues opinion</h3>
                  <p className="text-xs text-slate-300">
                    Recommends filing counter-affidavit with registered notice service receipts.
                  </p>
                  <button onClick={() => runDemoStep(7)} className="px-4 py-2 bg-rose-500 text-white font-bold rounded-lg text-xs">
                    Next: Project Delay Impact &rarr;
                  </button>
                </div>
              )}

              {demoStep === 7 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-rose-400 uppercase font-bold">Step 7: Project Impact</div>
                  <h3 className="text-base font-bold text-white">7. Project delay & cost impact calculated</h3>
                  <p className="text-xs text-slate-300">
                    Project dashboard updates delay risk to 180 days & cost impact to ₹2.4 Cr.
                  </p>
                  <button onClick={() => runDemoStep(8)} className="px-4 py-2 bg-rose-500 text-white font-bold rounded-lg text-xs">
                    Next: Return to Legal Blocker Board &rarr;
                  </button>
                </div>
              )}

              {demoStep === 8 && (
                <div className="text-center py-4 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-lg font-bold text-white">Demo Tour Completed Cleanly!</h3>
                  <p className="text-xs text-slate-300">
                    All 8 steps of the legal blocker cycle have been executed and logged in the immutable audit trail.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
