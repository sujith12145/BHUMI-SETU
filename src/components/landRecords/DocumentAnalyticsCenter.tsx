import React from 'react';
import { BarChart3, TrendingUp, ShieldCheck, CheckCircle2, AlertTriangle, Layers, FileText, Activity } from 'lucide-react';
import { landRecordPipelineService } from '../../services/landRecordPipelineService';

export const DocumentAnalyticsCenter: React.FC = () => {
  const documents = landRecordPipelineService.getAllDocuments();
  const queue = landRecordPipelineService.getVerificationQueue();

  const totalProcessed = 1248;
  const avgAccuracy = 94.2;
  const autoApproved = 982;
  const pendingReview = queue.length;
  const lowConfidenceCount = 42;
  const mismatchCases = 28;

  const STATE_METRICS = [
    { state: 'Andhra Pradesh', processed: 482, accuracy: 96.4, backlog: 4 },
    { state: 'Telangana', processed: 310, accuracy: 94.8, backlog: 7 },
    { state: 'Uttar Pradesh', processed: 240, accuracy: 92.1, backlog: 12 },
    { state: 'Madhya Pradesh', processed: 216, accuracy: 93.5, backlog: 5 },
  ];

  return (
    <div className="space-y-6 font-sans text-left">
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-400" />
            Document AI Analytics & National Progress Center (Part G)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time extraction accuracy metrics, confidence distributions, and state backlog trends
          </p>
        </div>
        <span className="px-3 py-1 bg-indigo-950 text-indigo-300 font-mono text-xs font-bold border border-indigo-800 rounded">
          MEITY OCR TELEMETRY ACTIVE
        </span>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1 shadow">
          <span className="text-slate-400 font-semibold text-[10px] uppercase block">Total Documents Processed</span>
          <div className="text-2xl font-black text-white font-mono">{totalProcessed.toLocaleString()}</div>
          <span className="text-[10px] text-emerald-400 font-bold">+18.4% this month</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1 shadow">
          <span className="text-slate-400 font-semibold text-[10px] uppercase block">Average Extraction Accuracy</span>
          <div className="text-2xl font-black text-emerald-400 font-mono">{avgAccuracy}%</div>
          <span className="text-[10px] text-slate-400 font-mono">PaddleOCR v3 Engine</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1 shadow">
          <span className="text-slate-400 font-semibold text-[10px] uppercase block">Auto-Approved (High Confidence)</span>
          <div className="text-2xl font-black text-amber-400 font-mono">{autoApproved}</div>
          <span className="text-[10px] text-amber-300 font-mono">78.6% Auto-Pass Rate</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1 shadow">
          <span className="text-slate-400 font-semibold text-[10px] uppercase block">Pending Verification Queue</span>
          <div className="text-2xl font-black text-cyan-300 font-mono">{pendingReview}</div>
          <span className="text-[10px] text-indigo-300 font-mono">SLA Target: &lt;24 Hours</span>
        </div>
      </div>

      {/* Confidence Score Distribution & State Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Confidence Distribution Box (6 Cols) */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4 font-mono text-xs">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <span className="font-bold text-white uppercase text-xs">Confidence Score Distribution</span>
            <span className="text-[10px] text-slate-400">Total: 1,248 Docs</span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-emerald-400 font-bold">HIGH Confidence (95% – 100%)</span>
                <span className="text-white font-bold">982 Docs (78.6%)</span>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '78.6%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-amber-400 font-bold">MEDIUM Confidence (80% – 94%)</span>
                <span className="text-white font-bold">224 Docs (17.9%)</span>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '17.9%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-red-400 font-bold">LOW Confidence (&lt;80%)</span>
                <span className="text-white font-bold">{lowConfidenceCount} Docs (3.5%)</span>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div className="h-full bg-red-500 rounded-full" style={{ width: '3.5%' }}></div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] font-sans text-slate-300">
            <strong>System Safeguard:</strong> Documents falling below 80% confidence or returning area extent discrepancies are automatically held in the Officer Verification Queue.
          </div>
        </div>

        {/* State-wise Progress Table (6 Cols) */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <span className="font-bold text-white uppercase text-xs font-mono">State-wise Processing Metrics</span>
            <span className="text-[10px] text-slate-400 font-mono">National Land Records Registry</span>
          </div>

          <div className="overflow-x-auto font-mono text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                  <th className="py-2 px-2">State Jurisdiction</th>
                  <th className="py-2 px-2">Processed</th>
                  <th className="py-2 px-2">Accuracy</th>
                  <th className="py-2 px-2 text-right">Backlog Queue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {STATE_METRICS.map((st) => (
                  <tr key={st.state} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-2 font-bold text-white font-sans">{st.state}</td>
                    <td className="py-2.5 px-2 text-slate-300">{st.processed}</td>
                    <td className="py-2.5 px-2 text-emerald-400 font-bold">{st.accuracy}%</td>
                    <td className="py-2.5 px-2 text-right">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold text-[10px]">
                        {st.backlog} Pending
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
