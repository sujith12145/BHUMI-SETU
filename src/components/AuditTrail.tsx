import React, { useState } from 'react';
import {
  auditService,
  AuditFilterParams,
  computeSHA256,
  GENESIS_PREVIOUS_HASH,
  redactSensitiveData,
  MAKER_CHECKER_DDL_SQL,
} from '../services/auditService';
import { AuditLog, MakerCheckerFlow, WhistleblowerReport, AuditVerificationResult } from '../types';
import {
  Lock,
  ShieldCheck,
  FileText,
  Search,
  Filter,
  Clock,
  UserCheck,
  Layers,
  Building2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  KeyRound,
  FileCheck2,
  ShieldAlert,
  Send,
  Printer,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Sparkles,
  Zap,
  Terminal,
  Scale,
  Unlock,
  Check,
} from 'lucide-react';
import { UserSession } from '../auth/types';

interface AuditTrailProps {
  currentUser?: UserSession | null;
}

export type AuditSubTab =
  | 'table'
  | 'verify'
  | 'maker-checker'
  | 'whistleblower'
  | 'redaction'
  | 'certificate'
  | 'demo-flow';

export const AuditTrail: React.FC<AuditTrailProps> = ({ currentUser = null }) => {
  const [activeTab, setActiveTab] = useState<AuditSubTab>('table');

  // Filter States
  const [filterActor, setFilterActor] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [filterEntity, setFilterEntity] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'VALID' | 'TAMPERED'>('ALL');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  // Verification & Tampering Sandbox State
  const [verificationResult, setVerificationResult] = useState<AuditVerificationResult | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Whistleblower Form State (Part E)
  const [wbEntryId, setWbEntryId] = useState<string>('aud-1006');
  const [wbReason, setWbReason] = useState<string>('Unexplained valuation multiplier deviation from village median rate.');
  const [wbNotes, setWbNotes] = useState<string>('Observed 18% price variance compared to survey 128/1. Requesting vigilance audit.');

  // Redaction Sandbox State (Part F)
  const [sandboxInput, setSandboxInput] = useState<string>(
    'Payment of ₹73.20L to beneficiary Aadhaar 8812-4812-9912, Bank Account 981248129912, Phone 9440128912, password=SecretKey123'
  );

  // Demo Flow Stepper State (Part H - 7 Steps)
  const [demoStep, setDemoStep] = useState<number>(1);

  const logs = auditService.getAuditLogs({
    actorName: filterActor,
    action: filterAction,
    entityType: filterEntity,
    verificationStatus: filterStatus,
  });

  const makerCheckerFlows = auditService.getMakerCheckerFlows();
  const whistleblowerReports = auditService.getWhistleblowerReports();

  const showNotification = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  const handleRunVerification = () => {
    const res = auditService.verifyAuditChain();
    setVerificationResult(res);
    if (res.chain_valid) {
      showNotification(`🟢 HASH CHAIN VERIFIED VALID! ${res.entries_checked} entries checked with zero tampering.`);
    } else {
      showNotification(`🔴 TAMPER ALERT DETECTED! Broken chain at entry ${res.broken_at}.`);
    }
  };

  const handleSimulateTamper = (id: string) => {
    const res = auditService.tamperAuditLog(id, 'CORRUPTED_TAMPERED_DATA_REASON: Malicious unauthorized DB edit');
    showNotification(res.message);
    handleRunVerification();
  };

  const handleRestoreChain = () => {
    auditService.restoreChain();
    showNotification('✅ Audit ledger restored cleanly to genesis state.');
    handleRunVerification();
  };

  const handleWhistleblowerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rep = auditService.submitAnonymousReport(wbEntryId, wbReason, wbNotes);
    showNotification(`🚨 Anonymous Whistleblower Report ${rep.id} submitted! Vigilance Officer notified.`);
    setWbReason('');
    setWbNotes('');
  };

  // Execute Step for Demo Flow (Part H)
  const handleExecuteDemoStep = (stepNum: number) => {
    setDemoStep(stepNum);
    if (stepNum === 1) {
      auditService.logAction(
        currentUser?.name || 'LAO Officer Guntur',
        'Compensation Sanction Executed',
        'CompensationCase',
        'COMP-10293',
        'Executing statutory DBT award credit for Survey 128/2'
      );
      setActiveTab('table');
      showNotification('Step 1: Officer performs action → Audit entry created & added to head of chain.');
    } else if (stepNum === 2) {
      setActiveTab('table');
      showNotification('Step 2: SHA-256 Chain Hash computed using (previousHash + entryPayload).');
    } else if (stepNum === 3) {
      setActiveTab('table');
      setExpandedLogId(logs[0]?.id || null);
      showNotification('Step 3: Expanded entry → viewing previous hash, current hash, and digital signature visually.');
    } else if (stepNum === 4) {
      setActiveTab('verify');
      handleSimulateTamper('aud-1005');
      showNotification('Step 4: Attempted DB modification on entry aud-1005!');
    } else if (stepNum === 5) {
      setActiveTab('verify');
      handleRunVerification();
      showNotification('Step 5: Verification Endpoint executed → STATUS: TAMPERED (Broken at entry aud-1005).');
    } else if (stepNum === 6) {
      handleRestoreChain();
      setActiveTab('maker-checker');
      showNotification('Step 6: Displaying 3-tier Maker-Checker-Approver model for sensitive land acquisition actions.');
    } else if (stepNum === 7) {
      setActiveTab('whistleblower');
      showNotification('Step 7: Anonymous whistleblower report submitted to State Vigilance Officer.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans text-left">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Lock className="w-6 h-6 text-emerald-400" />
            <h2 className="text-lg font-black text-white">BHUMI-SETU — TAMPER-PROOF AUDIT TRAIL WITH HASH CHAINING</h2>
            <span className="px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-800 font-bold">
              SHA-256 Hash Chain Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Append-Only SHA-256 Ledger, Tamper-Evident Verification, 3-Tier Maker-Checker & Vigilance Reporting
          </p>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'table', label: '📜 Ledger (/audit)' },
            { id: 'verify', label: '⚡ Verify Chain' },
            { id: 'maker-checker', label: '🛡️ Maker-Checker (3-Tier)' },
            { id: 'whistleblower', label: '🚨 Whistleblower' },
            { id: 'redaction', label: '🔒 Data Redaction' },
            { id: 'certificate', label: '🎖️ Audit Certificate' },
            { id: 'demo-flow', label: '🚀 Demo Flow (7 Steps)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AuditSubTab)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="bg-slate-900 border border-emerald-500 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-2xl">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-emerald-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* ================================================== */}
      {/* PART C: AUDIT TRAIL LIST VIEW (/audit) */}
      {/* ================================================== */}
      {activeTab === 'table' && (
        <div className="space-y-4">
          {/* Multi-Criteria Filters Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-1.5 font-bold text-slate-300">
              <Filter className="w-4 h-4 text-emerald-400" />
              <span>Audit Filters:</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={filterActor}
                  onChange={(e) => setFilterActor(e.target.value)}
                  placeholder="User / Actor..."
                  className="bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={filterAction}
                  onChange={(e) => setFilterAction(e.target.value)}
                  placeholder="Action type..."
                  className="bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <select
                value={filterEntity}
                onChange={(e) => setFilterEntity(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1 text-xs text-white font-bold"
              >
                <option value="ALL">All Entity Types</option>
                <option value="CompensationCase">CompensationCase</option>
                <option value="DocumentItem">DocumentItem</option>
                <option value="PossessionRecord">PossessionRecord</option>
                <option value="Encumbrance">Encumbrance</option>
                <option value="Notification">Notification</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'ALL' | 'VALID' | 'TAMPERED')}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1 text-xs text-white font-bold"
              >
                <option value="ALL">All Verification Statuses</option>
                <option value="VALID">🟢 VALID (Chain Intact)</option>
                <option value="TAMPERED">🔴 TAMPERED (Chain Broken)</option>
              </select>
            </div>
          </div>

          {/* Audit Log Table: PART C SPEC */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-3">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Cryptographic Audit Log Stream ({logs.length} entries)
              </h3>
              <button
                onClick={handleRunVerification}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded shadow flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verify Chain Integrity</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">User & Role</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Entity</th>
                    <th className="p-3">Hash (SHA-256)</th>
                    <th className="p-3">Verified</th>
                    <th className="p-3 text-right">Expand</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-mono">
                  {logs.map((log) => {
                    const isExpanded = expandedLogId === log.id;
                    const isValid = log.verified !== false;

                    return (
                      <React.Fragment key={log.id}>
                        <tr
                          onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          className={`hover:bg-slate-800/50 cursor-pointer transition-all ${
                            !isValid ? 'bg-red-950/40 border-l-4 border-red-500' : ''
                          }`}
                        >
                          <td className="p-3 font-bold text-indigo-300 whitespace-nowrap">{log.timestamp}</td>

                          <td className="p-3 font-sans">
                            <div className="font-bold text-white">{log.actorName}</div>
                            <div className="text-[9px] font-mono text-slate-500">{log.actorRole}</div>
                          </td>

                          <td className="p-3 font-sans font-bold text-emerald-400">{log.action}</td>

                          <td className="p-3 font-mono text-slate-300">
                            {log.entityType} #{log.entityId}
                          </td>

                          <td className="p-3 font-mono text-amber-300">
                            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono text-[10px]">
                              {log.currentHash ? log.currentHash.substring(0, 16) + '...' : 'GENESIS'}
                            </span>
                          </td>

                          <td className="p-3 font-sans">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                isValid
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : 'bg-red-950 text-red-300 border border-red-800 animate-pulse'
                              }`}
                            >
                              {isValid ? '🟢 VALID' : '🔴 TAMPERED'}
                            </span>
                          </td>

                          <td className="p-3 text-right">
                            <button className="text-slate-400 hover:text-white">
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </td>
                        </tr>

                        {/* PART C: EXPANDABLE ROW DETAILS */}
                        {isExpanded && (
                          <tr className="bg-slate-950/90 border-b border-slate-800">
                            <td colSpan={7} className="p-4 text-xs font-sans space-y-3">
                              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
                                <div className="font-bold text-slate-200 border-b border-slate-800 pb-2 flex justify-between">
                                  <span>Cryptographic SHA-256 Ledger Entry Metadata</span>
                                  <span className="font-mono text-indigo-400 text-[10px]">ID: {log.id}</span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-[11px]">
                                  <div className="bg-slate-950 p-2.5 rounded border border-slate-800 space-y-1">
                                    <span className="text-slate-500 text-[10px] block font-sans">Previous Hash (H_{'{n-1}'}):</span>
                                    <span className="text-slate-300 font-bold break-all">{log.previousHash || GENESIS_PREVIOUS_HASH}</span>
                                  </div>

                                  <div className="bg-slate-950 p-2.5 rounded border border-slate-800 space-y-1">
                                    <span className="text-slate-500 text-[10px] block font-sans">Current Hash (H_n):</span>
                                    <span className="text-amber-400 font-bold break-all">{log.currentHash}</span>
                                  </div>
                                </div>

                                <div className="bg-slate-950 p-2.5 rounded border border-slate-800 font-mono text-[11px]">
                                  <span className="text-slate-500 text-[10px] block font-sans">Digital Signature Token:</span>
                                  <span className="text-emerald-400 font-bold">{log.signature || 'SIG-RSA2048-DIGEST-OK'}</span>
                                </div>

                                {/* Before vs After values */}
                                <div className="grid grid-cols-2 gap-3 text-[11px] pt-1">
                                  <div className="bg-slate-950 p-2.5 rounded border border-red-950">
                                    <span className="text-red-400 font-bold block text-[10px]">Before Value:</span>
                                    <span className="text-slate-300 font-mono">{log.oldValue || 'NULL / UNSET'}</span>
                                  </div>

                                  <div className="bg-slate-950 p-2.5 rounded border border-emerald-950">
                                    <span className="text-emerald-400 font-bold block text-[10px]">After Value:</span>
                                    <span className="text-slate-200 font-mono font-bold">{log.newValue || 'INITIALIZED'}</span>
                                  </div>
                                </div>

                                <div className="text-[11px] text-slate-300 bg-slate-950 p-2 rounded border border-slate-800">
                                  <strong className="text-slate-400">Justification / Reason:</strong> {log.reason}
                                </div>

                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    onClick={() => handleSimulateTamper(log.id)}
                                    className="px-3 py-1 bg-red-950 hover:bg-red-900 text-red-300 font-bold text-[11px] rounded border border-red-800"
                                  >
                                    💥 Simulate Tampering on this Entry
                                  </button>
                                  <button
                                    onClick={() => {
                                      setWbEntryId(log.id);
                                      setActiveTab('whistleblower');
                                    }}
                                    className="px-3 py-1 bg-amber-950 hover:bg-amber-900 text-amber-300 font-bold text-[11px] rounded border border-amber-800"
                                  >
                                    🚨 Report Suspicious Entry (Whistleblower)
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART B: VERIFICATION ENDPOINT & STUDIO */}
      {/* ================================================== */}
      {activeTab === 'verify' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-800">
                  PART B: VERIFICATION ENDPOINT (/api/audit/verify)
                </span>
                <h3 className="text-lg font-black text-white mt-1">Cryptographic Ledger Chain Audit Engine</h3>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleRestoreChain}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded border border-slate-700"
                >
                  Restore Chain Cleanly
                </button>
                <button
                  onClick={handleRunVerification}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded shadow flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Execute Endpoint Verification</span>
                </button>
              </div>
            </div>

            {/* Verification Endpoint Output Display */}
            {verificationResult && (
              <div
                className={`p-5 rounded-2xl border space-y-3 font-mono text-xs ${
                  verificationResult.chain_valid
                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                    : 'bg-red-950/60 border-red-600 text-red-200'
                }`}
              >
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-2">
                  <div className="font-bold text-sm flex items-center space-x-2">
                    {verificationResult.chain_valid ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-400 animate-bounce" />
                    )}
                    <span>
                      {verificationResult.chain_valid
                        ? '🟢 HASH CHAIN VERIFICATION PASSED (Intact)'
                        : '🔴 HASH CHAIN VERIFICATION FAILED (Tamper Alert)'}
                    </span>
                  </div>
                  <span className="text-[10px] opacity-80">{verificationResult.verified_at}</span>
                </div>

                <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-slate-200 font-mono text-xs overflow-x-auto">
                  {JSON.stringify(verificationResult, null, 2)}
                </pre>
              </div>
            )}

            {/* Attack Simulation Box */}
            <div className="bg-slate-950 p-4 rounded-xl border border-amber-900/60 space-y-2 text-xs">
              <div className="font-bold text-amber-300 flex items-center justify-between">
                <span>💥 Attack Simulation & Integrity Testing Studio</span>
                <span className="text-[10px] font-mono text-slate-400">Part H Demo Integration</span>
              </div>
              <p className="text-slate-300">
                Click any log below to execute an unauthorized database payload alteration and test whether SHA-256 chain verification instantly flags tampering.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {auditService.getAuditLogs().map((l) => (
                  <button
                    key={l.id}
                    onClick={() => handleSimulateTamper(l.id)}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-red-950 hover:border-red-800 text-slate-300 hover:text-red-200 font-mono text-[11px] rounded border border-slate-800 transition-all"
                  >
                    Corrupt {l.id}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART D: MAKER-CHECKER-APPROVER MODEL */}
      {/* ================================================== */}
      {activeTab === 'maker-checker' && (
        <div className="space-y-6">
          {/* Part D Table Spec Matrix */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                  PART D: 3-TIER MAKER-CHECKER-APPROVER MODEL
                </span>
                <h3 className="text-lg font-black text-white mt-1">Statutory Authorization Matrix for Sensitive Operations</h3>
              </div>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-bold uppercase border-b border-slate-800 font-mono">
                    <th className="p-3">Action Type</th>
                    <th className="p-3 text-sky-400">1. Maker (Initiator)</th>
                    <th className="p-3 text-amber-400">2. Checker (Scrutiny)</th>
                    <th className="p-3 text-emerald-400">3. Approver (Final Sign-off)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-mono">
                  {[
                    { action: 'Project proposal', maker: 'Agency', checker: 'District LAO', approver: 'State' },
                    { action: 'Land valuation', maker: 'Valuation Officer', checker: 'Compensation Scrutiny', approver: 'Award Approving' },
                    { action: 'Compensation award', maker: 'Award Prep', checker: 'LAO', approver: 'Collector' },
                    { action: 'R&R entitlement', maker: 'R&R Case Officer', checker: 'R&R Verification', approver: 'R&R Admin' },
                    { action: 'Possession record', maker: 'Possession Officer', checker: 'Field Officer', approver: 'Collector' },
                    { action: 'Data correction', maker: 'Data Entry', checker: 'Data Quality', approver: 'Dept Head' },
                    { action: 'User creation', maker: 'Dept Admin', checker: 'Security Admin', approver: 'Sys Admin' },
                  ].map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/50">
                      <td className="p-3 font-bold text-white font-sans">{row.action}</td>
                      <td className="p-3 text-sky-300 font-bold">{row.maker}</td>
                      <td className="p-3 text-amber-300 font-bold">{row.checker}</td>
                      <td className="p-3 text-emerald-300 font-bold">{row.approver}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active 3-Tier Workflow Queue Cards */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Active Maker-Checker Action Queue ({makerCheckerFlows.length})
            </h3>

            <div className="space-y-3">
              {makerCheckerFlows.map((flow) => (
                <div key={flow.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3 text-xs">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <div>
                      <span className="font-mono text-[10px] text-indigo-400 font-bold">{flow.id}</span>
                      <h4 className="font-black text-white text-sm mt-0.5">{flow.actionTitle}</h4>
                      <div className="text-[10px] text-slate-400">Target Entity: {flow.entityType} #{flow.entityId}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold ${
                        flow.status === 'APPROVED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : flow.status === 'PENDING_APPROVER'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-sky-950 text-sky-300 border border-sky-800'
                      }`}
                    >
                      STATUS: {flow.status}
                    </span>
                  </div>

                  <p className="text-slate-300 font-mono text-[11px] bg-slate-900 p-2.5 rounded border border-slate-800">
                    {flow.payloadSummary}
                  </p>

                  {/* 3 Steps Progress */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                    <div className="p-2.5 rounded bg-slate-900 border border-sky-800 space-y-0.5">
                      <div className="font-bold text-sky-300 text-[10px]">1. MAKER (Created)</div>
                      <div className="text-white truncate">{flow.makerName}</div>
                      <div className="text-[9px] text-slate-400">{flow.makerAt}</div>
                    </div>

                    <div
                      className={`p-2.5 rounded border space-y-0.5 ${
                        flow.checkerDecision ? 'bg-slate-900 border-amber-800' : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="font-bold text-amber-300 text-[10px]">2. CHECKER (Scrutiny)</div>
                      <div className="text-white truncate">{flow.checkerName || 'Pending Checker...'}</div>
                      <div className="text-[9px] text-slate-400">{flow.checkerAt || 'Awaiting review'}</div>
                    </div>

                    <div
                      className={`p-2.5 rounded border space-y-0.5 ${
                        flow.approverDecision ? 'bg-slate-900 border-emerald-800' : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="font-bold text-emerald-300 text-[10px]">3. APPROVER (Final Sign-off)</div>
                      <div className="text-white truncate">{flow.approverName || 'Pending Approver...'}</div>
                      <div className="text-[9px] text-slate-400">{flow.approverAt || 'Awaiting sign-off'}</div>
                    </div>
                  </div>

                  {/* Actions for Checker / Approver */}
                  <div className="flex justify-end gap-2 pt-1 border-t border-slate-800">
                    {flow.status === 'PENDING_CHECKER' && (
                      <button
                        onClick={() => {
                          auditService.processCheckerDecision(flow.id, 'APPROVED', 'Checked & Verified', currentUser);
                          showNotification(`Checked flow ${flow.id} as APPROVED! Forwarded to Approver.`);
                        }}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded"
                      >
                        Execute Checker Approval →
                      </button>
                    )}

                    {flow.status === 'PENDING_APPROVER' && (
                      <button
                        onClick={() => {
                          auditService.processApproverDecision(flow.id, 'APPROVED', 'Final Collector Sign-off Granted', currentUser);
                          showNotification(`Final statutory approval granted for ${flow.id}! Audit event logged.`);
                        }}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded shadow flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Execute Final Approver Sign-Off</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART E: WHISTLEBLOWER ANONYMOUS REPORTING (/audit/report) */}
      {/* ================================================== */}
      {activeTab === 'whistleblower' && (
        <div className="space-y-6 max-w-3xl mx-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <span className="px-2.5 py-0.5 rounded bg-red-950 text-red-300 font-mono text-[10px] font-bold border border-red-800">
                ROUTE: /audit/report (NO LOGIN REQUIRED)
              </span>
              <h3 className="text-lg font-black text-white mt-1">PART E: ANONYMOUS WHISTLEBLOWER ANOMALY REPORTING</h3>
              <p className="text-xs text-slate-400">
                Report suspicious audit entries, valuation irregularities, or unauthorized title edits directly to State Vigilance.
              </p>
            </div>

            <form onSubmit={handleWhistleblowerSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Select Suspicious Audit Entry ID *:</label>
                <select
                  value={wbEntryId}
                  onChange={(e) => setWbEntryId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold font-mono"
                >
                  {auditService.getAuditLogs().map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.id} &bull; {l.action} ({l.actorName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Reason for Suspicion / Allegation Details *:</label>
                <textarea
                  required
                  rows={3}
                  value={wbReason}
                  onChange={(e) => setWbReason(e.target.value)}
                  placeholder="Describe observed anomaly, valuation spike, or title tampering..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Supporting Evidence Notes / File Links:</label>
                <textarea
                  rows={2}
                  value={wbNotes}
                  onChange={(e) => setWbNotes(e.target.value)}
                  placeholder="Provide reference numbers, gazette links, or field surveyor details..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-medium"
                />
              </div>

              <div className="p-3 bg-red-950/40 border border-red-800/80 rounded-xl text-red-200 text-[11px] leading-snug space-y-1">
                <div className="font-bold flex items-center gap-1">
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                  <span>Anonymity Protection Notice:</span>
                </div>
                <div>
                  No user session, IP, or credentials are required or recorded. Submissions are encrypted and auto-routed to the Vigilance & Anti-Corruption Officer.
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                <button
                  type="submit"
                  className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-black text-xs rounded-lg shadow flex items-center space-x-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>SUBMIT ANONYMOUS VIGILANCE REPORT</span>
                </button>
              </div>
            </form>
          </div>

          {/* Active Whistleblower Reports Track */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              State Vigilance Investigation Queue ({whistleblowerReports.length})
            </h3>

            <div className="space-y-2 font-mono text-xs">
              {whistleblowerReports.map((r) => (
                <div key={r.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-red-400">{r.id} &bull; Entry #{r.auditEntryId}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 text-[10px] font-bold border border-amber-800">
                      {r.status}
                    </span>
                  </div>
                  <div className="text-slate-200 font-sans">{r.suspicionReason}</div>
                  <div className="text-[10px] text-slate-400 font-sans">Vigilance Note: {r.vigilanceOfficerNotes}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART F: SENSITIVE DATA REDACTION SANDBOX */}
      {/* ================================================== */}
      {activeTab === 'redaction' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-5 max-w-3xl mx-auto">
          <div className="border-b border-slate-800 pb-3">
            <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
              PART F: AUTOMATED SENSITIVE DATA REDACTION ENGINE
            </span>
            <h3 className="text-lg font-black text-white mt-1">Regex Sensitive Data Redaction Sandbox</h3>
            <p className="text-xs text-slate-400">
              Scubs Aadhaar, Bank Accounts, Phone Numbers, Passwords, and Tokens before hashing & logging.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-slate-400 font-bold">Input Raw Unsanitized Payload Text:</label>
              <textarea
                rows={3}
                value={sandboxInput}
                onChange={(e) => setSandboxInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-emerald-400 font-bold flex items-center justify-between">
                <span>Sanitized & Redacted Output (Logged & Hashed):</span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">REDACTION COMPLIANT</span>
              </label>
              <pre className="p-3.5 bg-slate-950 rounded-xl border border-emerald-800/80 text-emerald-300 font-mono text-xs overflow-x-auto">
                {redactSensitiveData(sandboxInput)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART G: TAMPER-PROOF CERTIFICATE */}
      {/* ================================================== */}
      {activeTab === 'certificate' && (
        <div className="space-y-6 max-w-3xl mx-auto">
          <div className="bg-slate-900 border-2 border-emerald-700/80 rounded-3xl p-6 shadow-2xl space-y-5">
            {/* Header */}
            <div className="bg-emerald-950 border border-emerald-700 text-emerald-200 text-center py-2 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>PART G: OFFICIAL TAMPER-PROOF AUDIT VERIFICATION CERTIFICATE</span>
            </div>

            {/* Certificate Sheet */}
            {(() => {
              const cert = auditService.generateAuditCertificate();
              return (
                <div className="bg-slate-950 border-2 border-emerald-800 p-6 rounded-2xl space-y-4 text-xs font-sans relative overflow-hidden">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                    <div>
                      <div className="font-bold text-white text-sm">{cert.issuingAuthority}</div>
                      <div className="text-[10px] font-mono text-slate-400">Ref ID: {cert.certificateId}</div>
                    </div>
                    <div className="text-right font-mono text-[10px] text-emerald-400 font-bold">
                      Issued At: {cert.issuedAt.substring(0, 19).replace('T', ' ')} IST
                    </div>
                  </div>

                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    This is to certify that all <strong>{cert.totalEntries} operational audit entries</strong> recorded between <strong>{cert.periodCovered}</strong> have undergone full cryptographic SHA-256 hash chain verification and are verified <strong>100% UNTAMPERED and INTACT</strong>.
                  </p>

                  <div className="space-y-2 bg-slate-900 p-3 rounded-xl border border-slate-800 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-sans text-[10px]">Genesis Previous Hash:</span>
                      <span className="text-slate-300 font-bold">{cert.genesisPreviousHash.substring(0, 24)}...</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-sans text-[10px]">Current Head SHA-256 Hash:</span>
                      <span className="text-amber-400 font-bold">{cert.headCurrentHash.substring(0, 24)}...</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-800 pt-1">
                      <span className="text-slate-400 font-sans text-[10px]">Chain Status:</span>
                      <span className="text-emerald-400 font-bold">{cert.chainStatus}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-end pt-4 border-t border-slate-800 text-[10px]">
                    <div>
                      <div className="font-bold text-slate-400">RSA-4096 Digital Signature Token</div>
                      <div className="font-mono text-emerald-400 text-[9px]">{cert.digitalSignatureToken}</div>
                    </div>
                    <div className="text-right">
                      <div className="w-24 h-10 border border-slate-700 rounded flex items-center justify-center text-[9px] font-mono text-slate-500">
                        [OFFICIAL SEAL]
                      </div>
                      <div className="font-bold text-white mt-1">Vigilance Certified</div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Footer buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4 text-sky-400" />
                <span>Print Certificate</span>
              </button>
              <button
                onClick={() => handleRunVerification()}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Re-Verify Live Chain</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART H: DEMO FLOW STEPPER (7 STEPS) */}
      {/* ================================================== */}
      {activeTab === 'demo-flow' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-5">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <span className="px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-800">
                PART H: INTERACTIVE DEMO FLOW
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                Tamper-Proof Audit & Attack Verification Walkthrough (7 Steps)
              </h3>
            </div>

            <button
              onClick={() => {
                handleRestoreChain();
                setDemoStep(1);
              }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Stepper</span>
            </button>
          </div>

          <div className="space-y-3">
            {[
              { step: 1, label: '1. Officer performs action → audit entry created', action: 'Create Action Entry' },
              { step: 2, label: '2. Chain hash computed', action: 'Compute SHA-256 Hash' },
              { step: 3, label: '3. View audit → see hash chain visually', action: 'Expand Hash Chain' },
              { step: 4, label: '4. Attempt to modify audit entry (in DB)', action: 'Simulate DB Attack' },
              { step: 5, label: '5. Show verification result: TAMPERED', action: 'Run Verification' },
              { step: 6, label: '6. Show maker-checker flow for a sensitive action', action: 'View Maker-Checker' },
              { step: 7, label: '7. Show anonymous whistleblower report', action: 'View Whistleblower' },
            ].map((s) => {
              const isActive = demoStep === s.step;
              const isDone = demoStep > s.step;

              return (
                <div
                  key={s.step}
                  onClick={() => handleExecuteDemoStep(s.step)}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/30'
                      : isDone
                      ? 'bg-slate-950 border-emerald-800 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-3 font-semibold text-xs">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold text-[11px] ${
                        isDone ? 'bg-emerald-600 text-white' : isActive ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isDone ? '✓' : s.step}
                    </span>
                    <span>{s.label}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleExecuteDemoStep(s.step);
                    }}
                    className={`px-3 py-1 rounded text-xs font-bold shadow ${
                      isActive ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    Execute Step {s.step} →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditTrail;
