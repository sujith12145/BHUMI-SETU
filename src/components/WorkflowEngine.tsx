import React, { useState } from 'react';
import {
  workflowService,
  WorkflowItem,
  WorkflowStageConfig,
  WorkflowAuditEvent,
  DEFAULT_ACQUISITION_STAGES,
} from '../services/workflowService';
import {
  GitMerge,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  UserCheck,
  ArrowRight,
  Send,
  X,
  FileText,
  RotateCcw,
  UserPlus,
  MessageSquare,
  AlertCircle,
  History,
  Building2,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

import { permissionService } from '../authorization/permissionService';
import { UserSession } from '../auth/types';

interface WorkflowEngineProps {
  onNavigateTab: (tab: any) => void;
  currentUser?: UserSession | null;
}

const SEEDED_WORKFLOW_ITEMS: WorkflowItem[] = [
  {
    id: 'wf-001',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    currentStageCode: 'AWARD',
    currentStageName: '10. Award Declaration Sec 20F',
    assignedOfficerName: 'District Revenue Officer (Guntur)',
    assignedRole: 'District Collector / Authority',
    startDate: '2026-08-20',
    slaDeadline: '2026-09-09',
    slaDaysTotal: 14,
    slaDaysRemaining: 2,
    slaStatus: 'DUE_SOON',
    documentsCount: '8 / 8 Uploaded',
    requiredDocumentsList: ['Award Order 20F', 'Solatium Calculation', 'Gazette Sec 20A Notice', 'SIA Clearance'],
    validationStatus: 'Passed Automated Verification',
    dependencies: ['Valuation Approval', 'Gram Sabha Hearing'],
    blockers: ['18 Title Partition Disputes in Guntur Tribunal'],
    comments: [
      {
        id: 'cmt-101',
        author: 'District Collector',
        role: 'District Collector / Authority',
        timestamp: '2026-09-06 15:30',
        text: 'Final review underway. Verification of solatium 100% calculation complete.',
      },
    ],
    status: 'PENDING',
  },
  {
    id: 'wf-002',
    projectId: 'proj-004',
    projectName: 'Bhogapuram International Airport Phase I',
    state: 'Andhra Pradesh',
    district: 'Vizianagaram',
    currentStageCode: 'NOTIFICATION',
    currentStageName: '06. Section 20A Gazette Notification',
    assignedOfficerName: 'Special Collector (Vizianagaram)',
    assignedRole: 'Land Acquisition Officer',
    startDate: '2026-08-01',
    slaDeadline: '2026-09-03',
    slaDaysTotal: 21,
    slaDaysRemaining: -4, // SLA Breached
    slaStatus: 'BREACHED',
    documentsCount: '6 / 6 Uploaded',
    requiredDocumentsList: ['Gazette Draft 20A', 'Public Notice Proof'],
    validationStatus: 'High Court Stay Injunction Flagged',
    dependencies: ['Legal Verification'],
    blockers: ['High Court Interim Stay Order CC-2026/89 on 12 parcels'],
    comments: [
      {
        id: 'cmt-102',
        author: 'Special Collector',
        role: 'Land Acquisition Officer',
        timestamp: '2026-09-03 10:00',
        text: 'Counter affidavit submitted in High Court. Awaiting next hearing date.',
      },
    ],
    status: 'ESCALATED',
  },
  {
    id: 'wf-003',
    projectId: 'proj-003',
    projectName: 'Ultra Mega Solar Park Phase II (Kurnool)',
    state: 'Andhra Pradesh',
    district: 'Kurnool',
    currentStageCode: 'RR',
    currentStageName: '12. R&R Settlement & Housing',
    assignedOfficerName: 'Project Director (R&R Kurnool)',
    assignedRole: 'R&R Officer',
    startDate: '2026-08-15',
    slaDeadline: '2026-09-15',
    slaDaysTotal: 30,
    slaDaysRemaining: 8,
    slaStatus: 'ON_TRACK',
    documentsCount: '12 / 12 Uploaded',
    requiredDocumentsList: ['R&R Card', 'Gram Sabha Panchayat Certification', 'Housing Plot Orders'],
    validationStatus: 'Gram Sabha Protocol Certified',
    dependencies: ['Compensation Disbursed'],
    blockers: [],
    comments: [],
    status: 'IN_PROGRESS',
  },
];

export const WorkflowEngine: React.FC<WorkflowEngineProps> = ({ onNavigateTab, currentUser = null }) => {
  const [workflows, setWorkflows] = useState<WorkflowItem[]>(SEEDED_WORKFLOW_ITEMS);
  const [activeWf, setActiveWf] = useState<WorkflowItem>(SEEDED_WORKFLOW_ITEMS[0]);
  const [auditLogs, setAuditLogs] = useState<WorkflowAuditEvent[]>([]);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  // Modal states
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [newOfficerName, setNewOfficerName] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const stages = workflowService.getStages();

  const handleApprove = () => {
    if (currentUser && !permissionService.canExecuteAction(currentUser, 'workflow:publish_award')) {
      setActionSuccessMessage(`PERMISSION DENIED: Role [${currentUser.badgeLabel}] is not authorized to approve award or advance stage.`);
      setTimeout(() => setActionSuccessMessage(null), 4000);
      return;
    }
    const { updatedItem, auditEvent } = workflowService.approveWorkflow(
      activeWf,
      'District Collector (Guntur)',
      'District Collector / Authority',
      'Approved stage progression to next statutory lifecycle milestone.'
    );
    setWorkflows(workflows.map(w => w.id === updatedItem.id ? updatedItem : w));
    setActiveWf(updatedItem);
    setAuditLogs([auditEvent, ...auditLogs]);
    setActionSuccessMessage(`Stage approved & forwarded! Event logged: ${auditEvent.eventCode}`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleSendBack = () => {
    const { updatedItem, auditEvent } = workflowService.sendBackWorkflow(
      activeWf,
      'District Revenue Officer',
      'Revenue Officer',
      'Sent back for additional boundary re-survey and document clarification.'
    );
    setWorkflows(workflows.map(w => w.id === updatedItem.id ? updatedItem : w));
    setActiveWf(updatedItem);
    setAuditLogs([auditEvent, ...auditLogs]);
    setActionSuccessMessage(`Workflow sent back to previous stage: ${updatedItem.currentStageName}`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleReject = () => {
    const updated = { ...activeWf, status: 'REJECTED' as const };
    setWorkflows(workflows.map(w => w.id === updated.id ? updated : w));
    setActiveWf(updated);
    setActionSuccessMessage(`Workflow stage REJECTED for ${activeWf.projectName}.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleEscalate = () => {
    const { updatedItem, auditEvent } = workflowService.escalateWorkflow(
      activeWf,
      'System Monitor',
      'DoLR Administrator',
      'SLA Breach Escalation: Overdue target date.'
    );
    setWorkflows(workflows.map(w => w.id === updatedItem.id ? updatedItem : w));
    setActiveWf(updatedItem);
    setAuditLogs([auditEvent, ...auditLogs]);
    setActionSuccessMessage(`EMERGENCY ESCALATION SENT to District Authority & State Administrator!`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleReassignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfficerName) return;
    const { updatedItem, auditEvent } = workflowService.reassignWorkflow(
      activeWf,
      newOfficerName,
      'Land Acquisition Officer',
      'District Collector',
      'District Collector / Authority'
    );
    setWorkflows(workflows.map(w => w.id === updatedItem.id ? updatedItem : w));
    setActiveWf(updatedItem);
    setAuditLogs([auditEvent, ...auditLogs]);
    setReassignModalOpen(false);
    setNewOfficerName('');
    setActionSuccessMessage(`Reassigned responsibility to ${newOfficerName}.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput) return;
    const updated = workflowService.addComment(activeWf, commentInput, 'Special Collector', 'Revenue Officer');
    setWorkflows(workflows.map(w => w.id === updated.id ? updated : w));
    setActiveWf(updated);
    setCommentInput('');
    setActionSuccessMessage('Comment added to workflow thread.');
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleRequestDocument = () => {
    setActionSuccessMessage(`Document Request notification issued to LAO & Landowner for ${activeWf.projectName}.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const currentStageIndex = stages.findIndex(s => s.code === activeWf.currentStageCode);

  return (
    <div className="space-y-6">
      {/* 1. Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <GitMerge className="w-6 h-6 text-indigo-400" />
            <h2 className="text-lg font-black text-white">STATUTORY ACQUISITION WORKFLOW & SLA ENGINE</h2>
            <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] border border-indigo-800 font-bold">
              14 Configurable Lifecycle Stages
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Operational Approval Pipelines, SLA Monitoring & Automated District/State Escalations
          </p>
        </div>

        {/* SLA Summary Badges */}
        <div className="flex items-center space-x-2 text-xs shrink-0">
          <span className="px-3 py-1 rounded-lg bg-emerald-950 text-emerald-300 font-mono font-bold border border-emerald-800 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            1 On Track
          </span>
          <span className="px-3 py-1 rounded-lg bg-amber-950 text-amber-300 font-mono font-bold border border-amber-800 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            1 Due Soon
          </span>
          <span className="px-3 py-1 rounded-lg bg-red-950 text-red-300 font-mono font-bold border border-red-800 flex items-center gap-1.5 animate-pulse">
            <AlertTriangle className="w-3 h-3 text-red-400" />
            1 SLA Breached
          </span>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionSuccessMessage && (
        <div className="bg-indigo-950 border border-indigo-800 text-indigo-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button onClick={() => setActionSuccessMessage(null)} className="text-indigo-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. 14-Stage Visual Lifecycle Stepper */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            RFCTLARR Statutory 14-Stage Lifecycle Stepper
          </span>
          <span className="text-[10px] font-mono text-indigo-400 font-bold">
            Current: Stage {currentStageIndex + 1} of 14 ({activeWf.currentStageName})
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex items-center space-x-1.5 min-w-max text-xs">
            {stages.map((stg, idx) => {
              const isPassed = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;

              return (
                <React.Fragment key={stg.code}>
                  <div
                    onClick={() => {
                      const found = workflows.find(w => w.currentStageCode === stg.code);
                      if (found) setActiveWf(found);
                    }}
                    className={`px-3 py-2 rounded-lg border flex items-center space-x-1.5 cursor-pointer transition-all ${
                      isCurrent
                        ? 'bg-indigo-600 text-white border-indigo-400 font-bold shadow-lg scale-105'
                        : isPassed
                        ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-300 font-semibold'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full text-[10px] font-mono flex items-center justify-center font-bold ${
                      isCurrent ? 'bg-white text-indigo-900' : isPassed ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="text-[11px] whitespace-nowrap">{stg.name}</span>
                  </div>
                  {idx < stages.length - 1 && (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Main Workflow Screen Layout (Left: Project Selector & Tasks, Right: Operational Details) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Active Workflow Projects Selector */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Active Workflow Pipelines ({workflows.length})
            </h3>
            <button
              onClick={() => setShowHistoryModal(true)}
              className="text-[10px] text-indigo-400 font-bold hover:underline flex items-center gap-1"
            >
              <History className="w-3 h-3" /> Audit Log
            </button>
          </div>

          <div className="space-y-2.5">
            {workflows.map((wf) => (
              <div
                key={wf.id}
                onClick={() => setActiveWf(wf)}
                className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all space-y-2 ${
                  activeWf.id === wf.id
                    ? 'bg-indigo-950/70 border-indigo-500 shadow-md ring-1 ring-indigo-500'
                    : wf.slaStatus === 'BREACHED'
                    ? 'bg-red-950/30 border-red-900/60 hover:bg-red-900/30'
                    : 'bg-slate-800/60 border-slate-700 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700 font-bold">
                      {wf.projectId}
                    </span>
                    <h4 className="font-bold text-white leading-tight mt-1">{wf.projectName}</h4>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 ${
                    wf.slaStatus === 'BREACHED'
                      ? 'bg-red-900 text-red-200 border border-red-700'
                      : wf.slaStatus === 'DUE_SOON'
                      ? 'bg-amber-900 text-amber-200 border border-amber-700'
                      : 'bg-emerald-900 text-emerald-200 border border-emerald-700'
                  }`}>
                    {wf.slaStatus === 'BREACHED' ? 'BREACHED' : `${wf.slaDaysRemaining}d Left`}
                  </span>
                </div>

                <div className="text-[11px] text-slate-300 font-semibold">{wf.currentStageName}</div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>{wf.district}, {wf.state}</span>
                  <StatusBadge status={wf.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 2 Columns: Operational Workflow Card & 7 Actions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
            {/* Header & SLA Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  {activeWf.projectId} &bull; {activeWf.district}, {activeWf.state}
                </span>
                <h3 className="text-lg font-black text-white mt-1">{activeWf.projectName}</h3>
                <div className="text-xs text-indigo-400 font-bold mt-0.5 flex items-center gap-1">
                  <ChevronRight className="w-3.5 h-3.5" /> Stage: {activeWf.currentStageName}
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <span className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 shadow ${
                  activeWf.slaDaysRemaining < 0
                    ? 'bg-red-950 text-red-300 border border-red-700 animate-pulse'
                    : activeWf.slaDaysRemaining <= 3
                    ? 'bg-amber-950 text-amber-300 border border-amber-700'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                }`}>
                  <Clock className="w-4 h-4" />
                  {activeWf.slaDaysRemaining < 0
                    ? `SLA BREACHED (+${Math.abs(activeWf.slaDaysRemaining)}d Overdue)`
                    : `SLA: ${activeWf.slaDaysRemaining} Days Remaining`}
                </span>
              </div>
            </div>

            {/* SLA BREACH Automatic Escalation Box */}
            {activeWf.slaDaysRemaining < 0 && (
              <div className="bg-gradient-to-r from-red-950/90 via-red-900/60 to-slate-900 border border-red-500/80 p-4 rounded-xl space-y-2 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 font-bold text-red-300 text-xs tracking-wider uppercase">
                    <ShieldAlert className="w-5 h-5 text-red-400 animate-bounce" />
                    <span>AUTOMATIC SLA BREACH ESCALATION TRIGGERED</span>
                  </div>
                  <span className="px-2 py-0.5 bg-red-600 text-white font-mono font-black text-[9px] rounded">
                    URGENT
                  </span>
                </div>
                <p className="text-xs text-red-200 leading-relaxed">
                  Stage deadline exceeded by {Math.abs(activeWf.slaDaysRemaining)} days. High priority notifications dispatched.
                </p>
                <div className="pt-2 border-t border-red-800/60 flex items-center space-x-4 text-[10px] font-mono text-red-300">
                  <span>Notified: <strong>District Collector (Guntur)</strong></span>
                  <span>&bull;</span>
                  <span><strong>State DoLR Administrator</strong></span>
                </div>
              </div>
            )}

            {/* Operational Attributes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-[10px] text-slate-400">Assigned Officer</div>
                <div className="font-bold text-white mt-1 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-indigo-400" />
                  <span>{activeWf.assignedOfficerName}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 font-mono">{activeWf.assignedRole}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-[10px] text-slate-400">Start Date & SLA Target</div>
                <div className="font-bold text-white mt-1">{activeWf.startDate}</div>
                <div className="text-[10px] text-amber-400 font-mono mt-0.5">Deadline: {activeWf.slaDeadline}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-[10px] text-slate-400">Automated Validation</div>
                <div className="font-bold text-emerald-400 mt-1">{activeWf.validationStatus}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{activeWf.documentsCount}</div>
              </div>
            </div>

            {/* Required Documents List & Blockers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="font-bold text-slate-300 flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                  <FileText className="w-4 h-4 text-indigo-400" /> Required Statutory Documents
                </div>
                <ul className="space-y-1 text-slate-300">
                  {activeWf.requiredDocumentsList.map((doc, idx) => (
                    <li key={idx} className="flex items-center justify-between text-[11px]">
                      <span>{doc}</span>
                      <span className="text-emerald-400 font-bold">✓ Uploaded</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="font-bold text-red-400 flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-400" /> Blockers & Legal Disputes
                </div>
                {activeWf.blockers.length > 0 ? (
                  <ul className="space-y-1 text-red-200">
                    {activeWf.blockers.map((blk, idx) => (
                      <li key={idx} className="text-[11px] font-semibold bg-red-950/40 p-1.5 rounded border border-red-900/60">
                        {blk}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-slate-500 italic text-[11px] pt-1">No active blockers reported.</div>
                )}
              </div>
            </div>

            {/* 7 Operational Workflow Actions Bar */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Operational Workflow Actions
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* 1. Approve */}
                <button
                  onClick={handleApprove}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow flex items-center space-x-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve & Advance Stage</span>
                </button>

                {/* 2. Send Back */}
                <button
                  onClick={handleSendBack}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-800 font-bold text-xs rounded-lg flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Send Back</span>
                </button>

                {/* 3. Reject */}
                <button
                  onClick={handleReject}
                  className="px-3.5 py-2 bg-red-950 hover:bg-red-900 text-red-200 border border-red-800 font-bold text-xs rounded-lg flex items-center space-x-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>

                {/* 4. Escalate */}
                <button
                  onClick={handleEscalate}
                  className="px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg shadow flex items-center space-x-1"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Escalate</span>
                </button>

                {/* 5. Assign */}
                <button
                  onClick={() => setReassignModalOpen(true)}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-lg flex items-center space-x-1"
                >
                  <UserPlus className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Assign Officer</span>
                </button>

                {/* 6. Request Document */}
                <button
                  onClick={handleRequestDocument}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-lg flex items-center space-x-1"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-400" />
                  <span>Request Document</span>
                </button>
              </div>
            </div>

            {/* Workflow Comment Thread */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-slate-300 flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-400" /> Workflow Discussion Thread ({activeWf.comments.length})
                </span>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {activeWf.comments.map((cmt) => (
                  <div key={cmt.id} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-indigo-300">{cmt.author} ({cmt.role})</span>
                      <span className="font-mono text-slate-500">{cmt.timestamp}</span>
                    </div>
                    <p className="text-slate-300 text-[11px]">{cmt.text}</p>
                  </div>
                ))}
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add operational comment or note to thread..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center space-x-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Comment</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Reassign Officer Modal */}
      {reassignModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white">Reassign Stage Responsibility</h3>
              <button onClick={() => setReassignModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReassignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-bold">Select / Enter Officer Name</label>
                <input
                  type="text"
                  value={newOfficerName}
                  onChange={(e) => setNewOfficerName(e.target.value)}
                  placeholder="e.g. Special Revenue Officer Rao"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReassignModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow"
                >
                  Reassign Officer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audit History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-xl w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <History className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-black text-white">Workflow Audit Trail Log</h3>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto text-xs pr-1">
              {auditLogs.length > 0 ? (
                auditLogs.map((log) => (
                  <div key={log.id} className="bg-slate-950 border border-slate-800 p-3 rounded-lg space-y-1 font-mono">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold text-indigo-400">{log.eventCode}</span>
                      <span className="text-slate-500">{log.timestamp}</span>
                    </div>
                    <div className="text-[11px] text-slate-200 font-sans">{log.comment}</div>
                    <div className="text-[9px] text-slate-400">
                      Actor: {log.actorName} ({log.actorRole}) | Status: {log.newStatus}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-slate-500 italic text-center py-6">No state transition events logged yet. Perform an action to generate audit events.</div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
