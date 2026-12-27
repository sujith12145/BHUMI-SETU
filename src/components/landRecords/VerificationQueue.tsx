import React, { useState } from 'react';
import { ShieldCheck, Filter, AlertTriangle, CheckCircle2, XCircle, RefreshCw, ArrowRight, UserCheck, Clock, AlertCircle, Eye, AlertOctagon } from 'lucide-react';
import { landRecordPipelineService } from '../../services/landRecordPipelineService';
import { documentAIService } from '../../services/documentAI/documentAIService';
import { auditService } from '../../services/auditService';
import { VerificationTask } from '../../types/landRecordTypes';

export const VerificationQueue: React.FC<{
  onSelectTask: (docId: string, recordId: string) => void;
}> = ({ onSelectTask }) => {
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [selectedTask, setSelectedTask] = useState<VerificationTask | null>(null);
  const [decisionNotes, setDecisionNotes] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const queue = landRecordPipelineService.getVerificationQueue();

  const filteredQueue = queue.filter((t) => {
    if (filterCategory === 'ALL') return true;
    if (filterCategory === 'LOW_CONFIDENCE') return t.confidenceCategory === 'LOW';
    if (filterCategory === 'ERRORS') return t.errorCount > 0;
    if (filterCategory === 'WARNINGS') return t.warningCount > 0;
    return true;
  });

  const handleAction = (action: 'VERIFY' | 'CORRECT' | 'REJECT' | 'ESCALATE') => {
    if (!selectedTask) return;

    if (action === 'VERIFY') {
      landRecordPipelineService.verifyRecord(selectedTask.id, 'LAO Guntur Division');
      auditService.logEvent({
        eventType: 'LAND_RECORD_VERIFIED' as any,
        module: 'SMART_LAND_RECORDS' as any,
        description: `Task '${selectedTask.id}' verified and approved by officer. Remarks: ${decisionNotes || 'Title confirmed'}`,
        entityId: selectedTask.recordId,
        userRole: 'REVENUE_OFFICER',
        jurisdiction: selectedTask.jurisdiction,
      });
      setToastMsg(`Task '${selectedTask.id}' approved and title verified.`);
    } else if (action === 'REJECT') {
      selectedTask.status = 'REJECTED';
      auditService.logEvent({
        eventType: 'LAND_RECORD_REJECTED' as any,
        module: 'SMART_LAND_RECORDS' as any,
        description: `Task '${selectedTask.id}' rejected by officer. Reason: ${decisionNotes || 'Unreadable scan / fraudulent title'}`,
        entityId: selectedTask.recordId,
        userRole: 'REVENUE_OFFICER',
        jurisdiction: selectedTask.jurisdiction,
      });
      setToastMsg(`Task '${selectedTask.id}' marked as REJECTED.`);
    } else if (action === 'ESCALATE') {
      selectedTask.status = 'ESCALATED' as any;
      selectedTask.assignedOfficer = 'Collector & DM Guntur';
      auditService.logEvent({
        eventType: 'LAND_RECORD_ESCALATED' as any,
        module: 'SMART_LAND_RECORDS' as any,
        description: `Task '${selectedTask.id}' escalated to District Collector. Remarks: ${decisionNotes || 'Area mismatch dispute'}`,
        entityId: selectedTask.recordId,
        userRole: 'REVENUE_OFFICER',
        jurisdiction: selectedTask.jurisdiction,
      });
      setToastMsg(`Task '${selectedTask.id}' escalated to District Collector.`);
    }

    setSelectedTask(null);
    setDecisionNotes('');
    setTimeout(() => setToastMsg(null), 4000);
  };

  return (
    <div className="space-y-6 font-sans text-left">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-400" />
            Officer Human-in-the-Loop Verification Queue (Part D1)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Structured workflow with SLA countdown timers (HIGH 24h, MEDIUM 72h, LOW 7d)
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 bg-amber-950 text-amber-300 font-mono text-xs font-bold border border-amber-800 rounded">
            {queue.filter((q) => q.status === 'PENDING').length} Tasks Pending Review
          </span>
        </div>
      </div>

      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs font-mono">
        {[
          { id: 'ALL', label: 'All Pending Tasks' },
          { id: 'LOW_CONFIDENCE', label: 'Low Confidence (<80%)' },
          { id: 'ERRORS', label: 'Validation Errors' },
          { id: 'WARNINGS', label: 'Warnings & Mismatches' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilterCategory(f.id)}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              filterCategory === f.id
                ? 'bg-amber-500 text-slate-950 shadow font-black'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Verification Queue Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="overflow-x-auto font-mono text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <th className="py-2.5 px-3">Record ID / Document</th>
                <th className="py-2.5 px-3">Jurisdiction</th>
                <th className="py-2.5 px-3">Confidence</th>
                <th className="py-2.5 px-3">Validation Issues</th>
                <th className="py-2.5 px-3">Assigned Officer</th>
                <th className="py-2.5 px-3">SLA Remaining</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredQueue.map((task) => {
                const sla = documentAIService.calculateTaskSLA(task.priority);
                return (
                  <tr key={task.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-3">
                      <div className="font-bold text-white font-sans text-xs">{task.documentTitle}</div>
                      <div className="text-[10px] text-slate-400">{task.id}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-300">{task.jurisdiction}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          task.confidenceCategory === 'HIGH'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                            : task.confidenceCategory === 'MEDIUM'
                            ? 'bg-amber-950 text-amber-300 border-amber-800'
                            : 'bg-red-950 text-red-300 border-red-800'
                        }`}
                      >
                        {task.confidenceScore}% ({task.confidenceCategory})
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {task.errorCount > 0 && <span className="text-red-400 font-bold block">{task.errorCount} Errors</span>}
                      {task.warningCount > 0 && <span className="text-amber-300 block">{task.warningCount} Warnings</span>}
                      {task.errorCount === 0 && task.warningCount === 0 && <span className="text-emerald-400">Clean</span>}
                    </td>
                    <td className="py-3 px-3 text-slate-200">{task.assignedOfficer}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-bold text-white">{sla.hoursRemaining} Hours</span>
                      </div>
                      <div className="text-[9px] text-slate-400">Due: {sla.formattedDueDate}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-300 font-bold">{task.status}</td>
                    <td className="py-3 px-3 text-right space-x-2">
                      <button
                        onClick={() => setSelectedTask(task)}
                        className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] rounded shadow inline-flex items-center gap-1"
                      >
                        <span>Inspect Task</span>
                        <ArrowRight className="w-3 h-3 text-slate-950" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Officer Task Verification Decision Modal (Part D2) */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl font-sans text-left">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-white text-sm uppercase">VERIFICATION TASK #{selectedTask.id}</h3>
              </div>
              <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-sans font-bold block">Document Details</span>
                <div className="font-bold text-white text-xs">{selectedTask.documentTitle}</div>
                <div className="text-indigo-300 text-[10px]">{selectedTask.jurisdiction}</div>
                <div className="text-slate-400 text-[10px]">Assigned: {selectedTask.assignedOfficer}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-sans font-bold block">Confidence & Validation</span>
                <div className="text-amber-400 font-bold">Confidence Score: {selectedTask.confidenceScore}%</div>
                <div className="text-red-400 text-[10px]">Errors: {selectedTask.errorCount} &bull; Warnings: {selectedTask.warningCount}</div>
                <div className="text-emerald-400 text-[10px]">SLA SLA Target: 24 Hours</div>
              </div>
            </div>

            <div>
              <label className="block text-white font-bold text-xs mb-1">Officer Remark / Audit Log Decision Notes</label>
              <textarea
                rows={3}
                value={decisionNotes}
                onChange={(e) => setDecisionNotes(e.target.value)}
                placeholder="Enter statutory notes or reason for correction/rejection..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white text-xs font-sans"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-between items-center pt-3 border-t border-slate-800 gap-2">
              <button
                onClick={() => onSelectTask(selectedTask.documentId, selectedTask.recordId)}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5 text-indigo-400" />
                <span>Open Split-Screen OCR</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleAction('REJECT')}
                  className="px-3.5 py-2 bg-red-800 hover:bg-red-700 text-white font-bold text-xs rounded-xl"
                >
                  REJECT
                </button>
                <button
                  onClick={() => handleAction('ESCALATE')}
                  className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl"
                >
                  ESCALATE
                </button>
                <button
                  onClick={() => handleAction('VERIFY')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow"
                >
                  VERIFY & APPROVE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
