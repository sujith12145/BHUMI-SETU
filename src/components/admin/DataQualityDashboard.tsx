import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  X,
  Play,
  RefreshCw,
  Download,
  Filter,
  Users,
  Clock,
  Sliders,
  CheckCircle,
  Sparkles,
  FileSpreadsheet,
  ArrowRight,
  Shield,
  Layers,
  Wrench,
  UserCheck,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import {
  dataQualityEngine,
  QualityMetricSummary,
  CorrectionRequest,
  ValidationRule,
  RequestStatus,
  DataFreshnessItem,
} from '../../services/dataQualityEngine';

export const DataQualityDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'requests' | 'rules' | 'freshness'
  >('overview');

  const [metrics, setMetrics] = useState<QualityMetricSummary>(dataQualityEngine.calculateMetrics());
  const [requests, setRequests] = useState<CorrectionRequest[]>(dataQualityEngine.getCorrectionRequests());
  const [rules, setRules] = useState<ValidationRule[]>(dataQualityEngine.getValidationRules());
  const [freshness, setFreshness] = useState<DataFreshnessItem[]>(dataQualityEngine.getDataFreshnessQueue());

  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'ALL'>('ALL');
  const [selectedRequest, setSelectedRequest] = useState<CorrectionRequest | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [assignedOfficerInput, setAssignedOfficerInput] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [demoStep, setDemoStep] = useState<number>(1);

  const handleRunDailyJob = () => {
    const res = dataQualityEngine.runAutomatedQualityChecks();
    setRequests(dataQualityEngine.getCorrectionRequests());
    setMetrics(dataQualityEngine.calculateMetrics());
    setToastMsg(`Automated Daily Audit Executed! Generated ${res.newRequestsCount} new correction request.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleAssignOfficerSubmit = (reqId: string, officerName: string) => {
    dataQualityEngine.assignOfficer(reqId, officerName || 'GIS Surveyor (Assigned)');
    setRequests(dataQualityEngine.getCorrectionRequests());
    setMetrics(dataQualityEngine.calculateMetrics());
    setToastMsg(`Assigned correction request ${reqId} to ${officerName}!`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    dataQualityEngine.resolveCorrectionRequest(
      selectedRequest.id,
      resolutionNote || 'Verified and corrected per statutory data guidelines.',
      assignedOfficerInput || 'GIS Officer'
    );

    setRequests(dataQualityEngine.getCorrectionRequests());
    setMetrics(dataQualityEngine.calculateMetrics());
    setSelectedRequest(null);
    setResolutionNote('');
    setAssignedOfficerInput('');
    setToastMsg(`Resolved correction request "${selectedRequest.issueTitle}"! Quality score recalculated.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleAutoFix = (reqId: string) => {
    dataQualityEngine.autoFixIssue(reqId);
    setRequests(dataQualityEngine.getCorrectionRequests());
    setMetrics(dataQualityEngine.calculateMetrics());
    setToastMsg(`Auto-fix applied successfully! Format and arithmetic corrections saved.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleToggleRule = (ruleId: string) => {
    const updated = dataQualityEngine.toggleValidationRule(ruleId);
    setRules(updated);
    setMetrics(dataQualityEngine.calculateMetrics());
  };

  const handleExportReport = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({ metrics, requests, rules }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `bhumi_setu_data_quality_report_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setToastMsg('Data Quality Audit Report exported successfully!');
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Part I 10-Step Interactive Demo Stepper Handler
  const runDemoStep = (step: number) => {
    setDemoStep(step);
    if (step === 1 || step === 2) {
      setActiveTab('overview');
    } else if (step === 3 || step === 4) {
      setActiveTab('overview');
    } else if (step === 5 || step === 6 || step === 7) {
      setActiveTab('requests');
      setStatusFilter('PENDING');
    } else if (step === 8) {
      setActiveTab('requests');
      const targetReq = requests.find((r) => r.status === 'PENDING') || requests[0];
      if (targetReq) setSelectedRequest(targetReq);
    } else if (step === 9 || step === 10) {
      if (selectedRequest) {
        dataQualityEngine.resolveCorrectionRequest(selectedRequest.id, 'Demo: Verified GIS Parcel Geometry & Boundary Map', 'GIS Officer');
        setSelectedRequest(null);
      }
      setRequests(dataQualityEngine.getCorrectionRequests());
      setMetrics(dataQualityEngine.calculateMetrics());
      setActiveTab('overview');
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (statusFilter === 'ALL') return true;
    return r.status === statusFilter;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* 1. Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h2 className="text-lg font-black text-white uppercase tracking-wider">
              DATA QUALITY COMMAND CENTER & CORRECTION WORKFLOW (/admin/data-quality)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Completeness & Consistency Monitoring &bull; 10 Statutory Validation Rules &bull; Automated Daily Audit Jobs &bull; Correction Requests Queue
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleRunDailyJob}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl border border-slate-700 flex items-center space-x-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            <span>Run Daily Audit Job</span>
          </button>

          <button
            onClick={handleExportReport}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs rounded-xl border border-slate-700 flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export Quality Report</span>
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Part I Interactive Demo Stepper Bar */}
      <div className="bg-slate-900 border border-amber-900/80 rounded-xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-800/40 pb-2 gap-2">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px] font-mono">
              PART I &bull; DEMO WORKFLOW STEPPER
            </span>
            <h3 className="text-xs font-bold text-white uppercase">10-Step Quality Auditing & Resolution Walkthrough</h3>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold text-amber-400">Step {demoStep} of 10</span>
            <button
              disabled={demoStep === 10}
              onClick={() => runDemoStep(demoStep + 1)}
              className="px-3 py-1 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs rounded-lg shadow"
            >
              Next Step &rarr;
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-1.5 text-center text-[9px] font-mono font-bold">
          {[
            '1. Dashboard',
            '2. Score 78%',
            '3. Parcels (72%)',
            '4. Top Issue',
            '5. Gen Request',
            '6. Assign GIS',
            '7. Officer Task',
            '8. Auto-Fix / Edit',
            '9. Resolve',
            '10. Score Boost',
          ].map((st, i) => (
            <div
              key={i}
              onClick={() => runDemoStep(i + 1)}
              className={`p-1.5 rounded cursor-pointer border transition ${
                demoStep === i + 1
                  ? 'bg-amber-600 text-white border-amber-400 shadow scale-105 font-black'
                  : demoStep > i + 1
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              {st}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Sub-Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 text-xs font-bold font-mono overflow-x-auto">
        {[
          { id: 'overview', label: '1. Quality Overview & Score' },
          { id: 'requests', label: `2. Correction Requests Queue (${metrics.totalOpenRequests} Open)` },
          { id: 'rules', label: `3. Statutory Validation Rules (${rules.length} Active)` },
          { id: 'freshness', label: `4. Data Freshness Tracker (${freshness.filter((f) => f.isStale).length} Stale)` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-amber-500 text-slate-950 font-black shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: QUALITY OVERVIEW & SCORE (Part A & B) */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Main KPI Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Overall Score Gauge Card */}
            <div className="bg-slate-900 border border-emerald-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">OVERALL QUALITY SCORE</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-800">
                  NATIONAL SLA TARGET: 85%
                </span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-5xl font-black text-white font-mono">{metrics.overallScore}</span>
                <span className="text-xl font-bold text-slate-400 font-mono">/ 100</span>
              </div>
              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-gradient-to-r from-amber-500 via-emerald-500 to-cyan-400 h-full transition-all duration-500"
                  style={{ width: `${metrics.overallScore}%` }}
                ></div>
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                Calculated across 1,450 entities &bull; Last Audit: {metrics.lastValidatedAt.replace('T', ' ').slice(0, 19)}
              </div>
            </div>

            {/* Total Open Requests */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-2">
              <div className="text-xs font-bold text-slate-400 uppercase">Open Correction Tasks</div>
              <div className="text-3xl font-black text-amber-400 font-mono">{metrics.totalOpenRequests} Tasks</div>
              <p className="text-[11px] text-slate-400">Assigned to Mandal & District Revenue Officers</p>
            </div>

            {/* Total Resolved */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-2">
              <div className="text-xs font-bold text-slate-400 uppercase">Resolved Corrections</div>
              <div className="text-3xl font-black text-emerald-400 font-mono">{metrics.totalResolvedRequests} Fixed</div>
              <p className="text-[11px] text-slate-400">Verified & updated in master PostgreSQL index</p>
            </div>

            {/* Active Rules Count */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-2">
              <div className="text-xs font-bold text-slate-400 uppercase">Statutory Rules Active</div>
              <div className="text-3xl font-black text-indigo-400 font-mono">{rules.filter((r) => r.active).length} Rules</div>
              <p className="text-[11px] text-slate-400">RFCTLARR 2013 & Cadastral Format Validators</p>
            </div>
          </div>

          {/* Breakdown by Entity & Breakdown by State */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Breakdown by Entity */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
                <Layers className="w-4 h-4 text-cyan-400" /> Completeness Score By Entity Type
              </h3>

              <div className="space-y-3 font-mono text-xs">
                {[
                  { key: 'PROJECT', label: 'Projects', val: metrics.byEntity.PROJECT },
                  { key: 'PARCEL', label: 'Land Parcels', val: metrics.byEntity.PARCEL },
                  { key: 'COMPENSATION', label: 'Compensation Awards', val: metrics.byEntity.COMPENSATION },
                  { key: 'RR', label: 'R&R Entitlements', val: metrics.byEntity.RR },
                  { key: 'DOCUMENT', label: 'Documents & Deeds', val: metrics.byEntity.DOCUMENT },
                ].map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span className="font-bold">{item.label}</span>
                      <span className="font-bold text-amber-300">{item.val}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full ${
                          item.val >= 85 ? 'bg-emerald-500' : item.val >= 70 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${item.val}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Breakdown by State */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
                <Shield className="w-4 h-4 text-indigo-400" /> Data Quality Score By State Jurisdiction
              </h3>

              <div className="space-y-3 font-mono text-xs">
                {Object.entries(metrics.byState).map(([stName, val]) => (
                  <div key={stName} className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span className="font-bold">{stName}</span>
                      <span className="font-bold text-emerald-400">{val}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="bg-indigo-500 h-full"
                        style={{ width: `${val}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Critical Issues List */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
              <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" /> Top Data Completeness & Consistency Issues
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {metrics.topIssues.map((iss) => (
                <div key={iss.id} className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                      {iss.severity} &bull; {iss.count} Entities Affected
                    </span>
                    <h4 className="text-xs font-bold text-white mt-1">{iss.text}</h4>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('requests');
                      setStatusFilter('PENDING');
                    }}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-mono font-bold rounded border border-slate-700 shrink-0"
                  >
                    View Queue &rarr;
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CORRECTION REQUESTS QUEUE (Part C) */}
      {activeTab === 'requests' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-400" />
                  Statutory Data Correction Requests Queue (/admin/data-quality/requests)
                </h3>
                <p className="text-xs text-slate-400">Assigned task tickets for revenue officers & GIS surveyors</p>
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center space-x-1 font-mono text-xs">
                {(['ALL', 'PENDING', 'IN_PROGRESS', 'RESOLVED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded text-[10px] font-bold transition ${
                      statusFilter === st
                        ? 'bg-amber-500 text-slate-950 shadow font-black'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Requests Table */}
            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950 font-mono text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Request ID & Entity</th>
                    <th className="p-3">Issue Title & Description</th>
                    <th className="p-3">Assigned Officer</th>
                    <th className="p-3">Severity</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Due Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-900/60">
                      <td className="p-3">
                        <div className="font-bold text-amber-300">{req.id}</div>
                        <div className="text-[10px] text-slate-400 font-sans">{req.entityType} ({req.entityId})</div>
                      </td>

                      <td className="p-3 font-sans">
                        <div className="font-bold text-white text-xs">{req.issueTitle}</div>
                        {req.resolutionNotes && (
                          <div className="text-[10px] text-emerald-400 font-mono mt-0.5">Notes: {req.resolutionNotes}</div>
                        )}
                      </td>

                      <td className="p-3 font-sans">
                        <div className="text-slate-200 font-semibold">{req.assignedTo || 'Unassigned'}</div>
                        <button
                          onClick={() => {
                            const newOff = prompt('Assign to officer:', req.assignedTo);
                            if (newOff) handleAssignOfficerSubmit(req.id, newOff);
                          }}
                          className="text-[9px] text-indigo-400 underline font-mono hover:text-white"
                        >
                          Reassign
                        </button>
                      </td>

                      <td className="p-3 font-sans">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            req.severity === 'CRITICAL'
                              ? 'bg-red-950 text-red-300 border border-red-800'
                              : req.severity === 'HIGH'
                              ? 'bg-amber-950 text-amber-300 border border-amber-800'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {req.severity}
                        </span>
                      </td>

                      <td className="p-3 font-sans">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            req.status === 'RESOLVED'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : req.status === 'IN_PROGRESS'
                              ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                              : 'bg-red-950 text-red-300 border border-red-800'
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>

                      <td className="p-3 text-[11px] text-slate-300">{req.dueDate}</td>

                      <td className="p-3 text-right font-sans">
                        <div className="flex items-center justify-end space-x-1.5">
                          {req.status !== 'RESOLVED' && (
                            <>
                              <button
                                onClick={() => handleAutoFix(req.id)}
                                className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded flex items-center gap-1 shadow"
                                title="Apply automatic format/arithmetic correction"
                              >
                                <Sparkles className="w-3 h-3 text-amber-300" /> Auto-Fix
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedRequest(req);
                                  setAssignedOfficerInput(req.assignedTo);
                                }}
                                className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] rounded shadow"
                              >
                                Resolve
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: VALIDATION RULES MANAGER (Part E) */}
      {activeTab === 'rules' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  Statutory Data Validation Rules Engine (10 Rules Configured)
                </h3>
                <p className="text-xs text-slate-400">Configurable data validation expressions, severity ratings & auto-fix flags</p>
              </div>
              <span className="px-2.5 py-0.5 bg-cyan-950 text-cyan-300 font-mono text-[10px] font-bold border border-cyan-800 rounded">
                RULES ENGINE ACTIVE
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950 font-mono text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Rule ID & Name</th>
                    <th className="p-3">Entity & Target Field</th>
                    <th className="p-3">Rule Expression</th>
                    <th className="p-3">Severity</th>
                    <th className="p-3">Auto-Fix</th>
                    <th className="p-3 text-right">Status / Toggle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {rules.map((rl) => (
                    <tr key={rl.id} className="hover:bg-slate-900/50">
                      <td className="p-3">
                        <div className="font-bold text-cyan-300">{rl.ruleId}</div>
                        <div className="text-white font-sans text-xs font-bold">{rl.ruleName}</div>
                        <div className="text-[10px] text-slate-400 font-sans line-clamp-1">{rl.description}</div>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-amber-300 text-[10px] font-bold rounded">
                          {rl.entityType}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">Field: {rl.fieldName}</div>
                      </td>

                      <td className="p-3">
                        <code className="text-emerald-300 bg-slate-900 px-2 py-1 rounded text-[10px] border border-slate-800 block">
                          {rl.ruleExpression}
                        </code>
                      </td>

                      <td className="p-3 font-sans">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            rl.severity === 'CRITICAL'
                              ? 'bg-red-950 text-red-300 border border-red-800'
                              : 'bg-amber-950 text-amber-300 border border-amber-800'
                          }`}
                        >
                          {rl.severity}
                        </span>
                      </td>

                      <td className="p-3">
                        {rl.autoFix ? (
                          <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 text-[10px] font-bold rounded border border-indigo-800">
                            YES (Auto-Fix)
                          </span>
                        ) : (
                          <span className="text-slate-500 text-[10px]">NO</span>
                        )}
                      </td>

                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleToggleRule(rl.id)}
                          className={`px-3 py-1 text-[10px] font-bold rounded flex items-center gap-1 ml-auto ${
                            rl.active
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-slate-800 text-slate-500 border border-slate-700'
                          }`}
                        >
                          {rl.active ? <ToggleRight className="w-4 h-4 text-emerald-400" /> : <ToggleLeft className="w-4 h-4" />}
                          <span>{rl.active ? 'ACTIVE' : 'DISABLED'}</span>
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

      {/* SUB-TAB 4: DATA FRESHNESS TRACKER (Part F) */}
      {activeTab === 'freshness' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  Data Freshness & Stale Entity Tracker (&gt; 30 Days Audit)
                </h3>
                <p className="text-xs text-slate-400">Identifies un-updated land acquisition files requiring field re-validation</p>
              </div>
              <span className="px-2.5 py-0.5 bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800 rounded">
                STALE THRESHOLD: 30 DAYS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
              {freshness.map((fr) => (
                <div
                  key={fr.id}
                  className={`bg-slate-950 p-4 rounded-xl border space-y-2 ${
                    fr.isStale ? 'border-amber-800/80 bg-amber-950/10' : 'border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 bg-slate-900 text-cyan-300 text-[10px] font-bold rounded border border-slate-800">
                      {fr.entityType}
                    </span>
                    {fr.isStale && (
                      <span className="px-2 py-0.5 bg-amber-950 text-amber-300 text-[10px] font-bold rounded border border-amber-800">
                        STALE DATA ({fr.daysSinceUpdate} days)
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-white text-xs">{fr.title}</h4>
                  <div className="text-[10px] text-slate-400">Last Updated: {fr.lastUpdated.slice(0, 10)}</div>
                  <div className="text-[10px] text-slate-400">Assigned: {fr.assignedOfficer}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Resolution Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-amber-300 font-bold px-2 py-0.5 rounded bg-amber-950 border border-amber-800">
                  STATUTORY RESOLUTION FORM
                </span>
                <h3 className="text-base font-black text-white mt-1">Resolve Issue: {selectedRequest.issueTitle}</h3>
              </div>
              <button onClick={() => setSelectedRequest(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleResolveSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block font-bold text-white mb-1">Resolving Officer Name</label>
                <input
                  type="text"
                  value={assignedOfficerInput}
                  onChange={(e) => setAssignedOfficerInput(e.target.value)}
                  placeholder="e.g. M. Subba Rao (Tahsildar)"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-white mb-1">Official Resolution Notes & Field Evidence</label>
                <textarea
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="e.g. Field verification completed with Mandal Revenue Register & updated PostGIS geometry."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-xs"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg shadow"
                >
                  Confirm Resolution & Update Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
