// ============================================================================
// BHUMI-SETU ACQUISITION READINESS CENTER (UI MODULE)
// ============================================================================

import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Building2,
  Clock,
  Download,
  Send,
  Zap,
  Layers,
  ChevronRight,
  AlertCircle,
  FileCheck2,
  X,
  Printer,
  Sparkles,
  BarChart2,
  Scale,
  Users,
  MapPin,
} from 'lucide-react';
import { readinessScoreEngine, ProjectReadinessResult } from '../services/readiness/score';
import { UserSession } from '../auth/types';

interface ReadinessCenterProps {
  projectId?: string;
  user?: UserSession | null;
  onNavigateTab?: (tab: any) => void;
}

export const ReadinessCenter: React.FC<ReadinessCenterProps> = ({
  projectId = 'proj-nh48',
  user,
  onNavigateTab,
}) => {
  const [selectedProjId, setSelectedProjId] = useState<string>(projectId);
  const readiness: ProjectReadinessResult = readinessScoreEngine.computeProjectReadiness(selectedProjId);

  // Modals State
  const [showFastTrackModal, setShowFastTrackModal] = useState(false);
  const [fastTrackNotes, setFastTrackNotes] = useState('');
  const [fastTrackSuccess, setFastTrackSuccess] = useState(false);

  const [showReportPdfModal, setShowReportPdfModal] = useState(false);

  const handleSendFastTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setFastTrackSuccess(true);
    setTimeout(() => {
      setFastTrackSuccess(false);
      setShowFastTrackModal(false);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 font-sans">
      {/* ─── HEADER BANNER & PROJECT SELECTOR ────────────────────────────────── */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/80 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-indigo-800/60 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300 shadow-inner">
              <Zap className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-indigo-300 font-bold tracking-wider uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> RFCTLARR Act Statutory Audit • Executive Decision Support
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                ACQUISITION READINESS SCORE ENGINE
              </h1>
            </div>
          </div>

          {/* Project Selector */}
          <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
            <Building2 className="w-4 h-4 text-indigo-400 ml-2" />
            <select
              value={selectedProjId}
              onChange={(e) => setSelectedProjId(e.target.value)}
              className="bg-slate-900 text-white font-bold text-xs rounded-lg p-2 focus:outline-none focus:border-indigo-500 font-mono"
            >
              <option value="proj-nh48">NH-48 Corridor Expansion (AP)</option>
              <option value="proj-pune-ring">Pune Outer Ring Road (MH)</option>
              <option value="proj-bsrp-01">Bengaluru Suburban Rail (KA)</option>
              <option value="proj-amaravati">Amaravati Seed Axis Corridor (AP)</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
          Automated 6-parameter weighted index evaluating project readiness before formal notification and award declaration. Prevents premature land acquisition delays and cost overruns.
        </p>
      </div>

      {/* ─── MAIN READINESS DASHBOARD BOX (MATCHING SPECIFICATION) ──────────── */}
      <div className="bg-slate-900 border-2 border-indigo-500/80 rounded-2xl p-6 shadow-2xl space-y-6">
        {/* TOP SCORE GAUGE BANNER */}
        <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-950 p-6 rounded-xl border border-slate-800 gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
              ACQUISITION READINESS INDEX ({readiness.projectCode})
            </div>
            <div className="text-3xl sm:text-5xl font-black text-white font-mono tracking-tight flex items-center gap-3">
              <span>{readiness.score}</span>
              <span className="text-lg text-slate-500 font-normal">/ 100</span>
            </div>
          </div>

          <div className="flex flex-col items-center sm:items-end space-y-2">
            <span className={`px-4 py-2 rounded-xl text-sm font-black border font-mono tracking-wider shadow-lg ${readiness.badgeColorClass}`}>
              {readiness.levelLabel}
            </span>
            <div className="text-[11px] text-slate-400 font-mono">
              Last Calculated: {readiness.lastCalculatedAt}
            </div>
          </div>
        </div>

        {/* 6-PARAMETER WEIGHTED BREAKDOWN GRID */}
        <div className="space-y-3">
          <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-indigo-400" />
              STATUTORY 6-PARAMETER BREAKDOWN (100% WEIGHTED SUM)
            </span>
            <span className="text-[10px] font-mono text-amber-400 font-bold">RFCTLARR Sec 4 Guidelines</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
            {/* 1. Ownership Clarity (25%) */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between font-sans">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Ownership Clarity (25%)
                </span>
                <span className="font-mono text-emerald-400 font-bold">{readiness.breakdown.ownership}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${readiness.breakdown.ownership}%` }} />
              </div>
              <div className="text-[10px] text-slate-400 font-sans">Title verification & ownership dispute clearance</div>
            </div>

            {/* 2. Legal Clearance (20%) */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between font-sans">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-indigo-400" /> Legal Clearance (20%)
                </span>
                <span className="font-mono text-indigo-300 font-bold">{readiness.breakdown.legal}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${readiness.breakdown.legal}%` }} />
              </div>
              <div className="text-[10px] text-slate-400 font-sans">Court stay orders & litigation risk score</div>
            </div>

            {/* 3. Data Completeness (20%) */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between font-sans">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-400" /> Data Completeness (20%)
                </span>
                <span className="font-mono text-blue-300 font-bold">{readiness.breakdown.data}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full" style={{ width: `${readiness.breakdown.data}%` }} />
              </div>
              <div className="text-[10px] text-slate-400 font-sans">Geometry, 7/12 RTC documents & owner fields</div>
            </div>

            {/* 4. Compensation Readiness (15%) */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between font-sans">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-amber-400" /> Compensation Ready (15%)
                </span>
                <span className="font-mono text-amber-300 font-bold">{readiness.breakdown.compensation}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${readiness.breakdown.compensation}%` }} />
              </div>
              <div className="text-[10px] text-slate-400 font-sans">Award declared, valuation & sanction status</div>
            </div>

            {/* 5. R&R Readiness (10%) */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between font-sans">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-purple-400" /> R&R Readiness (10%)
                </span>
                <span className="font-mono text-purple-300 font-bold">{readiness.breakdown.rr}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-full rounded-full" style={{ width: `${readiness.breakdown.rr}%` }} />
              </div>
              <div className="text-[10px] text-slate-400 font-sans">Gram Sabha approved plan & family entitlements</div>
            </div>

            {/* 6. Field Verification (10%) */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between font-sans">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-sky-400" /> Field Verification (10%)
                </span>
                <span className="font-mono text-sky-300 font-bold">{readiness.breakdown.field}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-sky-500 h-full rounded-full" style={{ width: `${readiness.breakdown.field}%` }} />
              </div>
              <div className="text-[10px] text-slate-400 font-sans">GPS photo evidence & field survey verification</div>
            </div>
          </div>
        </div>

        {/* BLOCKING ISSUES & RECOMMENDATIONS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Blocking Issues */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-black text-red-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
              <AlertTriangle className="w-4 h-4" /> BLOCKING ISSUES & PRE-CONDITION BOTTLENECKS
            </h4>

            <div className="space-y-2.5 text-xs font-sans">
              {readiness.blockingIssues.map((issue) => (
                <div
                  key={issue.id}
                  className={`p-3.5 rounded-xl border flex items-start space-x-3 ${
                    issue.severity === 'CRITICAL'
                      ? 'bg-red-950/40 border-red-800/80 text-red-200'
                      : 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                  }`}
                >
                  <span className="text-base shrink-0 mt-0.5">
                    {issue.severity === 'CRITICAL' ? '🔴' : '🟠'}
                  </span>
                  <div className="space-y-0.5">
                    <div className="font-bold text-sm">{issue.title}</div>
                    <div className="text-[11px] text-slate-300 leading-relaxed">{issue.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
              <Sparkles className="w-4 h-4" /> RECOMMENDED EXECUTIVE ACTION PLAN
            </h4>

            <div className="space-y-2 text-xs font-sans">
              {readiness.recommendations.map((rec, i) => (
                <div key={i} className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-slate-200 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION BUTTONS */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            onClick={() => setShowFastTrackModal(true)}
            className="px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition"
          >
            <Zap className="w-4 h-4" /> Request Fast-Track Executive Review
          </button>
          <button
            onClick={() => setShowReportPdfModal(true)}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4" /> Download Statutory Readiness Report PDF
          </button>
        </div>
      </div>

      {/* ─── FAST-TRACK REVIEW REQUEST MODAL ─────────────────────────────────── */}
      {showFastTrackModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/80 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black text-white">Request Fast-Track Review</h3>
              </div>
              <button onClick={() => setShowFastTrackModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!fastTrackSuccess ? (
              <form onSubmit={handleSendFastTrack} className="space-y-4 text-xs font-sans">
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Submit an expedited scrutiny request to the District Collectorate for project <strong className="text-white">{readiness.projectName}</strong>.
                </p>

                <div>
                  <label className="block font-bold text-white mb-1">Scrutiny Priority Level</label>
                  <select className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold">
                    <option>HIGH — Collector Special Bench Scrutiny</option>
                    <option>CRITICAL — National Cabinet Committee Priority</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-white mb-1">Executive Notes & Justification</label>
                  <textarea
                    rows={3}
                    value={fastTrackNotes}
                    onChange={(e) => setFastTrackNotes(e.target.value)}
                    placeholder="State justification for fast-tracking readiness review..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                    required
                  ></textarea>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowFastTrackModal(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg shadow"
                  >
                    Dispatch Request
                  </button>
                </div>
              </form>
            ) : (
              <div className="bg-emerald-950/80 border border-emerald-800 p-6 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <div className="font-bold text-white text-sm">FAST-TRACK REVIEW DISPATCHED</div>
                <div className="text-xs text-slate-300">Logged in Collectorate Priority Escalation Queue</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── READINESS REPORT PDF PREVIEW MODAL ─────────────────────────────── */}
      {showReportPdfModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/80 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-emerald-300 font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                  OFFICIAL AUDIT AUD-PDF
                </span>
                <h3 className="text-base font-black text-white mt-1">Acquisition Readiness Certificate</h3>
              </div>
              <button onClick={() => setShowReportPdfModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4 font-mono text-xs">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <div>
                  <div className="font-bold text-white text-sm">{readiness.projectName}</div>
                  <div className="text-slate-400">Code: {readiness.projectCode}</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-amber-300">{readiness.score} / 100</div>
                  <div className="text-[10px] text-emerald-400 font-bold">{readiness.levelLabel}</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-300 uppercase">Parameter Scores:</div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>Ownership Clarity: <strong className="text-emerald-400">{readiness.breakdown.ownership}%</strong></div>
                  <div>Legal Clearance: <strong className="text-indigo-300">{readiness.breakdown.legal}%</strong></div>
                  <div>Data Completeness: <strong className="text-blue-300">{readiness.breakdown.data}%</strong></div>
                  <div>Compensation Ready: <strong className="text-amber-300">{readiness.breakdown.compensation}%</strong></div>
                  <div>R&R Readiness: <strong className="text-purple-300">{readiness.breakdown.rr}%</strong></div>
                  <div>Field Verification: <strong className="text-sky-300">{readiness.breakdown.field}%</strong></div>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-2 leading-relaxed">
                Certified under Section 4(1) of RFCTLARR Act 2013 by Special Land Acquisition Officer. Digitally signed via eSign Gateway.
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowReportPdfModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg text-xs"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print / Save Certificate PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReadinessCenter;
