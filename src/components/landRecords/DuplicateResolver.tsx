import React, { useState } from 'react';
import { Copy, CheckCircle2, XCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { landRecordPipelineService } from '../../services/landRecordPipelineService';

export const DuplicateResolver: React.FC = () => {
  const candidates = landRecordPipelineService.getDuplicateCandidates();
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleConfirm = (id: string) => {
    setToastMsg(`Duplicate record candidate ${id} confirmed. Archiving duplicate deed.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex justify-between items-center">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <Copy className="w-5 h-5 text-purple-400" />
            Automated Duplicate Land Record Candidate Resolver
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Identify potential duplicate deeds based on Survey Number, Village, Khata, and Owner matching
          </p>
        </div>
        <span className="px-3 py-1 bg-purple-950 text-purple-300 font-mono text-xs font-bold border border-purple-800 rounded">
          {candidates.length} Candidate Pair Flagged
        </span>
      </div>

      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="space-y-4">
        {candidates.map((cand) => (
          <div key={cand.id} className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-mono text-[10px] font-bold border border-purple-800">
                  {cand.id} &bull; Match Confidence: {cand.confidencePct}%
                </span>
                <h4 className="text-sm font-bold text-white mt-1">
                  Survey Number {cand.surveyNumber} ({cand.village} Village)
                </h4>
              </div>
              <span className="text-xs font-mono text-slate-400">Status: {cand.status}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Record A (Primary Extracted)</span>
                <div className="font-bold text-white text-sm">{cand.documentTitleA}</div>
                <div className="text-slate-300 text-[11px]">Record ID: {cand.recordIdA}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-purple-900/60 space-y-2">
                <span className="text-[10px] text-purple-300 font-bold uppercase block">Record B (Archive Candidate)</span>
                <div className="font-bold text-white text-sm">{cand.documentTitleB}</div>
                <div className="text-slate-300 text-[11px]">Record ID: {cand.recordIdB}</div>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono flex items-center justify-between">
              <span className="text-slate-400">Matching Fields: <strong className="text-amber-300">{cand.matchingFields.join(', ')}</strong></span>
              <div className="space-x-2">
                <button
                  onClick={() => handleConfirm(cand.id)}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded shadow"
                >
                  Confirm Duplicate
                </button>
                <button className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded border border-slate-700">
                  Not Duplicate
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
