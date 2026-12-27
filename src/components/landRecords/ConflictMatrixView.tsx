import React from 'react';
import { Layers, AlertTriangle, CheckCircle2, ShieldCheck, ArrowRight, MapPin } from 'lucide-react';
import { landRecordPipelineService } from '../../services/landRecordPipelineService';

export const ConflictMatrixView: React.FC<{ recordId?: string }> = ({ recordId = 'EXTRACT-DOC-GNT-1242A' }) => {
  const conflicts = landRecordPipelineService.getConflicts(recordId);

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            4-Way Cross-System Data Conflict Comparison Matrix
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Side-by-side validation: Document Deed vs State Land Record (CCLA) vs GIS Cadastral Parcel vs Project Digital Twin
          </p>
        </div>
        <span className="px-3 py-1 bg-indigo-950 text-indigo-300 font-mono text-xs font-bold border border-indigo-800 rounded">
          {conflicts.filter((c) => c.status === 'CONFLICT').length} Field Discrepancy Flagged
        </span>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="overflow-x-auto font-mono text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <th className="py-3 px-3">Field Name</th>
                <th className="py-3 px-3 text-amber-300">1. Extracted Document</th>
                <th className="py-3 px-3 text-sky-300">2. State Land Record (RoR)</th>
                <th className="py-3 px-3 text-emerald-300">3. GIS Cadastral Engine</th>
                <th className="py-3 px-3 text-purple-300">4. Project Digital Twin</th>
                <th className="py-3 px-3 text-right">Conflict Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {conflicts.map((item) => (
                <tr key={item.fieldKey} className="hover:bg-slate-800/40">
                  <td className="py-3 px-3 font-bold text-white font-sans text-xs">{item.fieldLabel}</td>
                  <td className="py-3 px-3 text-amber-300 font-bold">{item.documentValue}</td>
                  <td className="py-3 px-3 text-sky-300">{item.landRecordValue}</td>
                  <td className="py-3 px-3 text-emerald-300">{item.gisValue}</td>
                  <td className="py-3 px-3 text-purple-300">{item.projectValue}</td>
                  <td className="py-3 px-3 text-right">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                        item.status === 'CONFLICT'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
