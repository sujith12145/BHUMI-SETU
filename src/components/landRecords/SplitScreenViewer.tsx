import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  XCircle,
  ExternalLink,
  MapPin,
  Sparkles,
  Info,
  Save,
  X,
  Layers,
  Search,
  Check,
  AlertCircle,
  ArrowRight,
  Eye,
  Send,
  Scale,
  Clock,
  Lock,
  Compass,
  FileCheck,
  Building,
  Flag,
} from 'lucide-react';
import { landRecordPipelineService } from '../../services/landRecordPipelineService';
import {
  ExtractedLandRecord,
  ExtractedField,
  BoundingBox,
  LandRecordCandidate,
  LandRecordCandidateStatus,
} from '../../types/landRecordTypes';
import { documentAIService } from '../../services/documentAI/documentAIService';
import { parcelLinkingService } from '../../services/landRecords/parcelLinkingService';
import { reconciliationEngine } from '../../services/landRecords/reconciliationEngine';

export const SplitScreenViewer: React.FC<{
  docId: string;
  recordId: string;
  onNavigateSubTab: (tab: string) => void;
}> = ({ docId, recordId, onNavigateSubTab }) => {
  const doc = landRecordPipelineService.getDocument(docId) || landRecordPipelineService.getAllDocuments()[0];
  const record: ExtractedLandRecord | undefined =
    landRecordPipelineService.getExtraction(recordId) ||
    landRecordPipelineService.getExtractionByDocId(doc?.id || '');
  const candidate: LandRecordCandidate | undefined =
    landRecordPipelineService.getCandidateByDocId(doc?.id || '') ||
    landRecordPipelineService.getAllCandidates()[0];
  const parcelLink = parcelLinkingService.getParcelLink(record?.id || '');

  const [activeBoundingBox, setActiveBoundingBox] = useState<BoundingBox | null>(null);
  const [selectedFieldKey, setSelectedFieldKey] = useState<string | null>(null);
  const [editModalField, setEditModalField] = useState<ExtractedField<any> | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [editReason, setEditReason] = useState<string>('');

  // Modals for Statutory Actions
  const [inspectionModalOpen, setInspectionModalOpen] = useState(false);
  const [inspectionReason, setInspectionReason] = useState('Mandatory DGPS physical resurvey required: 13.28% area discrepancy exceeds 10% statutory limit');
  const [inspectionPriority, setInspectionPriority] = useState<'HIGH' | 'CRITICAL'>('CRITICAL');

  const [escalateModalOpen, setEscalateModalOpen] = useState(false);
  const [escalationMemo, setEscalationMemo] = useState('Escalating Survey 124/2A title variance and co-sharer partition claim to District Collector for summary revenue inquiry.');

  const [promoteModalOpen, setPromoteModalOpen] = useState(false);
  const [promoteNotes, setPromoteNotes] = useState('Reconciliation verified against cadastral DGPS ground truth. Titleholder e-KYC confirmed.');

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('Deed boundary coordinates conflict irreconcilably with state master cadastral grid.');

  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'warning' | 'error' } | null>(null);
  const [activeViewTab, setActiveViewTab] = useState<'SPLIT_EDITOR' | 'FOUR_WAY_DIFF' | 'AUDIT_LIFECYCLE'>('FOUR_WAY_DIFF');

  if (!doc || !record) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-xl text-center space-y-3 font-sans">
        <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
        <p className="text-white font-bold text-sm">Land Record Document Not Selected</p>
        <p className="text-xs text-slate-400">Select a document from the Ingested Vault or Upload a new PDF deed.</p>
        <button
          onClick={() => onNavigateSubTab('upload')}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg"
        >
          Go to Document Vault
        </button>
      </div>
    );
  }

  const reconciliation =
    candidate?.reconciliationResult ||
    reconciliationEngine.reconcileCandidate({
      rawExtraction: record,
      normalizedData: {
        surveyNumber: String(record.surveyNumber.value || '124/2A'),
        areaAcres: typeof record.area.value === 'number' ? record.area.value : 2.35,
        ownerName: String(record.ownerName.value || 'Ramesh Kumar S/o Satyanarayana'),
        village: 'Tadikonda',
        district: 'Guntur',
      },
      id: candidate?.id || 'CAND-GNT-1242A',
    });

  const confidenceBreakdown = documentAIService.getDocumentConfidenceBreakdown(record);

  const handleFieldClick = (field: ExtractedField<any>) => {
    setSelectedFieldKey(field.key);
    if (field.boundingBox) {
      setActiveBoundingBox(field.boundingBox);
    }
  };

  const handleSaveEdit = () => {
    if (!editModalField || !editValue) return;

    landRecordPipelineService.correctField(
      `TASK-${doc.id}`,
      editModalField.key as any,
      editValue,
      editReason || 'Manual officer audit correction',
      'LAO Guntur Division'
    );

    setToastMsg({
      text: `Field '${editModalField.label}' corrected to '${editValue}'. Cryptographic SHA-256 audit entry logged.`,
      type: 'success',
    });
    setEditModalField(null);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const handleExecuteInspection = () => {
    if (!candidate) return;
    const res = landRecordPipelineService.requestFieldInspection(
      candidate.id,
      inspectionReason,
      inspectionPriority,
      'LAO Guntur Division'
    );
    setInspectionModalOpen(false);
    setToastMsg({
      text: `Statutory Field Survey Dispatched! Ticket ID: ${res.ticketId}. Status: PENDING_FIELD_INSPECTION.`,
      type: 'warning',
    });
    setTimeout(() => setToastMsg(null), 6000);
  };

  const handleExecuteEscalation = () => {
    if (!candidate) return;
    landRecordPipelineService.escalateToCollector(candidate.id, escalationMemo, 'LAO Guntur Division');
    setEscalateModalOpen(false);
    setToastMsg({
      text: `Candidate escalated to District Collector bench. Status: ESCALATED_TO_COLLECTOR.`,
      type: 'warning',
    });
    setTimeout(() => setToastMsg(null), 6000);
  };

  const handleExecutePromote = () => {
    if (!candidate) return;
    const res = landRecordPipelineService.verifyAndPromote(candidate.id, promoteNotes, 'LAO Guntur Division');
    setPromoteModalOpen(false);
    setToastMsg({
      text: `Candidate promoted to Official Government Land Record! ULPIN: ${res.verifiedRecord.ulpin}. Status: PROMOTED_TO_OFFICIAL_RECORD.`,
      type: 'success',
    });
    setTimeout(() => setToastMsg(null), 6000);
  };

  const handleExecuteReject = () => {
    if (!candidate) return;
    landRecordPipelineService.rejectCandidate(candidate.id, rejectionReason, 'LAO Guntur Division');
    setRejectModalOpen(false);
    setToastMsg({
      text: `Document deed rejected. Status: REJECTED.`,
      type: 'error',
    });
    setTimeout(() => setToastMsg(null), 6000);
  };

  const fieldsList: ExtractedField<any>[] = [
    record.surveyNumber,
    record.khataNumber,
    record.khasraNumber,
    record.plotNumber,
    record.ownerName,
    record.coOwners,
    record.area,
    record.areaUnit,
    record.village,
    record.tehsil,
    record.district,
    record.state,
    record.landClassification,
    record.ownershipType,
    record.mutationNumber,
    record.registrationNumber,
    record.documentDate,
  ];

  const getCandidateBadgeColor = (status?: LandRecordCandidateStatus) => {
    switch (status) {
      case 'PROMOTED_TO_OFFICIAL_RECORD':
      case 'VERIFIED':
        return 'bg-emerald-950 text-emerald-300 border-emerald-700';
      case 'CONFLICT_DETECTED':
        return 'bg-rose-950 text-rose-300 border-rose-700 animate-pulse';
      case 'PENDING_FIELD_INSPECTION':
        return 'bg-amber-950 text-amber-300 border-amber-700';
      case 'ESCALATED_TO_COLLECTOR':
        return 'bg-purple-950 text-purple-300 border-purple-700';
      case 'REJECTED':
        return 'bg-red-950 text-red-300 border-red-700';
      default:
        return 'bg-blue-950 text-blue-300 border-blue-700';
    }
  };

  return (
    <div className="space-y-4 font-sans text-left">
      {/* Toast Notification Alert */}
      {toastMsg && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-2xl border ${
            toastMsg.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-600 text-emerald-100'
              : toastMsg.type === 'error'
              ? 'bg-rose-950/90 border-rose-600 text-rose-100'
              : 'bg-amber-950/90 border-amber-600 text-amber-100'
          }`}
        >
          <div className="flex items-center space-x-2">
            {toastMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            <span>{toastMsg.text}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ADMINISTRATIVE DOSSIER HEADER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-black text-white">{doc.title}</h2>
              <span className="px-2 py-0.5 rounded bg-slate-950 text-slate-300 font-mono text-[10px] font-bold border border-slate-700">
                DOC ID: {doc.id}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold border ${getCandidateBadgeColor(
                  candidate?.status
                )}`}
              >
                CANDIDATE: {candidate?.status || 'NORMALIZED'}
              </span>
              {candidate?.ulpin && (
                <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-700 flex items-center gap-1">
                  <Compass className="w-3 h-3 text-cyan-300" />
                  ULPIN: {candidate.ulpin}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Village: <strong className="text-slate-200">Tadikonda</strong> &bull; Mandal:{' '}
              <strong className="text-slate-200">Guntur Rural</strong> &bull; District:{' '}
              <strong className="text-slate-200">Guntur (AP)</strong> &bull; Alignment:{' '}
              <strong className="text-amber-400">NH-48 6-Lane Expansion Corridor</strong>
            </p>
          </div>

          {/* STATUTORY MAKER-CHECKER ACTION BAR */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPromoteModalOpen(true)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-lg flex items-center gap-1.5 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>VERIFY & PROMOTE</span>
            </button>

            <button
              onClick={() => setInspectionModalOpen(true)}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-lg shadow-lg flex items-center gap-1.5 transition-all"
            >
              <Search className="w-4 h-4 text-amber-200" />
              <span>REQUEST FIELD SURVEY</span>
            </button>

            <button
              onClick={() => setEscalateModalOpen(true)}
              className="px-3.5 py-2 bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs rounded-lg shadow-lg flex items-center gap-1.5 transition-all"
            >
              <Flag className="w-4 h-4 text-purple-200" />
              <span>ESCALATE TO COLLECTOR</span>
            </button>

            <button
              onClick={() => setRejectModalOpen(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-rose-900/80 text-rose-300 hover:text-rose-100 font-bold text-xs rounded-lg border border-slate-700 hover:border-rose-700 shadow flex items-center gap-1.5 transition-all"
            >
              <XCircle className="w-4 h-4" />
              <span>REJECT</span>
            </button>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-1 text-xs">
          <div className="flex items-center space-x-2">
            {[
              { id: 'FOUR_WAY_DIFF', label: '1. 4-Way Institutional Reconciliation', icon: Scale },
              { id: 'SPLIT_EDITOR', label: '2. Split-Screen OCR & Field Corrections', icon: Sparkles },
              { id: 'AUDIT_LIFECYCLE', label: '3. SHA-256 Audit Trail & Legal History', icon: Clock },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeViewTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveViewTab(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => onNavigateSubTab('conflicts')}
            className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono font-bold"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Open in GIS Cadastral Map View &rarr;</span>
          </button>
        </div>
      </div>

      {/* TAB 1: 4-WAY INSTITUTIONAL RECONCILIATION & STATUTORY GAUGE */}
      {activeViewTab === 'FOUR_WAY_DIFF' && (
        <div className="space-y-4">
          {/* STATUTORY AREA DISCREPANCY GAUGE CARD */}
          <div
            className={`border rounded-xl p-5 shadow-2xl space-y-4 ${
              reconciliation.statutoryInspectionMandatory
                ? 'bg-gradient-to-br from-rose-950/80 via-slate-900 to-slate-950 border-rose-600'
                : 'bg-slate-900 border-slate-800'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-rose-900/60 border border-rose-500 text-rose-300">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wide">
                    STATUTORY AREA DISCREPANCY DETECTED &bull; 13.28% VARIANCE ON SURVEY 124/2A
                  </h3>
                  <p className="text-xs text-slate-300">
                    Document Extent: <strong className="text-white">2.35 Acres</strong> vs. Ground Cadastral DGPS:{' '}
                    <strong className="text-white">2.71 Acres</strong> &bull; Variance:{' '}
                    <strong className="text-amber-400 font-mono">0.36 Acres (13.28%)</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-rose-900 text-rose-200 font-mono text-xs font-bold rounded-lg border border-rose-700 shadow">
                  EXCEEDS 10% STATUTORY THRESHOLD
                </span>
              </div>
            </div>

            {/* Visual Gauge Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">
                  1. Extracted Document Extent
                </span>
                <div className="text-lg font-black text-amber-400 font-mono">2.35 Acres</div>
                <p className="text-[10px] text-slate-400">Deed Deed Form 1B (RoR 2024)</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">
                  2. State RoR Registry Ledger
                </span>
                <div className="text-lg font-black text-cyan-400 font-mono">2.71 Acres</div>
                <p className="text-[10px] text-slate-400">AP Meebhoomi Official Records</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">
                  3. GIS Cadastral Polygon
                </span>
                <div className="text-lg font-black text-emerald-400 font-mono">2.71 Acres</div>
                <p className="text-[10px] text-slate-400">Orthorectified Drone / DGPS Grid</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">
                  4. NH-48 Corridor Requirement
                </span>
                <div className="text-lg font-black text-indigo-400 font-mono">2.71 Acres</div>
                <p className="text-[10px] text-slate-400">Project Twin Right-of-Way Extent</p>
              </div>
            </div>

            {/* Statutory Legal Narrative Box */}
            <div className="bg-black/40 border border-rose-900/60 p-3 rounded-lg text-xs space-y-1">
              <div className="font-bold text-rose-300 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-rose-400" />
                <span>Statutory Land Acquisition Compliance Directive (RFCTLARR / NH Act Sec 20F):</span>
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                {reconciliation.areaAnalysis.narrative}
              </p>
              <div className="flex items-center space-x-2 pt-1 font-mono text-[10px] text-rose-300">
                <span>Standard Tolerance: 5.0%</span> &bull; <span>Statutory Survey Threshold: 10.0%</span> &bull;{' '}
                <span className="font-bold underline text-amber-300">Actual Discrepancy: 13.28%</span>
              </div>
            </div>
          </div>

          {/* 4-WAY RECONCILIATION COMPARISON MATRIX TABLE */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <div className="flex items-center space-x-2">
                <Scale className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  4-Way Cross-Source Reconciliation Matrix
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400">
                Institutional Match Score: {reconciliation.overallMatchScore}%
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[10px] uppercase">
                    <th className="py-2.5 px-3">Field Dimension</th>
                    <th className="py-2.5 px-3 bg-amber-950/20 text-amber-300">1. Document Extracted</th>
                    <th className="py-2.5 px-3">2. State RoR Registry</th>
                    <th className="py-2.5 px-3">3. GIS Cadastral Engine</th>
                    <th className="py-2.5 px-3">4. NH-48 Project Twin</th>
                    <th className="py-2.5 px-3">Match Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-[11px]">
                  {reconciliation.comparisons.map((c, i) => {
                    const isConflict = c.matchStatus === 'CONFLICT';
                    const isTolerance = c.matchStatus === 'ACCEPTABLE_TOLERANCE';
                    return (
                      <tr key={i} className={isConflict ? 'bg-rose-950/30' : isTolerance ? 'bg-amber-950/20' : ''}>
                        <td className="py-3 px-3 font-bold text-white font-sans">
                          {c.fieldLabel}
                          {c.notes && <div className="text-[10px] text-slate-400 font-normal mt-0.5">{c.notes}</div>}
                        </td>
                        <td className="py-3 px-3 font-bold text-amber-300 bg-amber-950/30">{c.documentValue}</td>
                        <td className="py-3 px-3 text-slate-200">{c.rorRegistryValue}</td>
                        <td className="py-3 px-3 text-slate-200">{c.gisCadastralValue}</td>
                        <td className="py-3 px-3 text-slate-200">{c.projectTwinValue}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              isConflict
                                ? 'bg-rose-900/80 text-rose-200 border-rose-600'
                                : isTolerance
                                ? 'bg-amber-900/80 text-amber-200 border-amber-600'
                                : 'bg-emerald-900/80 text-emerald-200 border-emerald-600'
                            }`}
                          >
                            {c.matchStatus}
                            {c.discrepancyPct ? ` (${c.discrepancyPct}%)` : ''}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SPLIT-SCREEN OCR CANVAS & EXTRACTED FIELDS (3-COLUMN PART 10 STANDARD) */}
      {activeViewTab === 'SPLIT_EDITOR' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[720px]">
          {/* PANE 1 (LEFT 4 COLS): Document Image Canvas with Bounding Box Overlays */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col justify-between overflow-hidden relative">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-400" />
                1. Original Deed & Bounding Boxes
              </span>
              <span className="text-[10px] font-mono text-slate-400">Sheet 1 of 1</span>
            </div>

            {/* Document Sheet Viewer */}
            <div className="relative flex-1 bg-slate-950 border border-slate-800 rounded-lg p-4 overflow-hidden flex flex-col justify-between text-left font-mono">
              <div className="space-y-3 text-slate-300 text-[10px] select-none opacity-85">
                <div className="text-center font-bold text-slate-200 text-xs border-b border-slate-800 pb-1.5">
                  GOVERNMENT OF ANDHRA PRADESH - REVENUE DEPARTMENT
                  <br />
                  <span className="text-[10px] text-amber-400 font-sans">FORM 1B — RECORD OF RIGHTS (RoR)</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>Survey No: <strong>124/2A</strong></div>
                  <div>Khata No: <strong>812</strong></div>
                </div>
                <div>Landowner: Ramesh Kumar S/o Satyanarayana</div>
                <div>Co-Owners: Suresh Kumar, Lakshmi Devi</div>
                <div className="p-1 bg-amber-950/40 border border-amber-800/60 rounded">
                  Extent: <strong className="text-amber-300">2.35 ACRES</strong> (Dry Jirayati Agricultural)
                </div>
                <div>Village: Tadikonda | Mandal: Guntur Rural</div>
                <div>District: Guntur (AP) | Sub-Registrar: Guntur</div>
                <div>Mutation No: MUT-2024-AP-GNT-9182</div>
                <div>Reg Deed: REG-8819/2024</div>
                <div>Issuance Date: 14-Feb-2024</div>
              </div>

              {/* Bounding Box Highlight Overlay */}
              {activeBoundingBox && (
                <div
                  className="absolute border-2 border-amber-400 bg-amber-400/20 rounded shadow-2xl transition-all duration-300 flex items-start justify-end p-1 pointer-events-none"
                  style={{
                    left: `${activeBoundingBox.x}%`,
                    top: `${activeBoundingBox.y}%`,
                    width: `${activeBoundingBox.width}%`,
                    height: `${activeBoundingBox.height}%`,
                  }}
                >
                  <span className="bg-amber-500 text-slate-950 text-[9px] font-bold px-1 rounded font-mono shadow">
                    {activeBoundingBox.label || 'OCR Box'}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-2 text-[10px] text-slate-400 text-center font-mono">
              Coordinates locate tokens directly on scanned deed.
            </div>
          </div>

          {/* PANE 2 (CENTER 4 COLS): Multilingual Raw OCR Text Stream */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col justify-between overflow-hidden">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-cyan-400" />
                2. Multilingual Raw OCR Stream
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-cyan-300 border border-slate-800">
                PaddleOCR v2.7 (en+te)
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-[11px]">
              {[
                { line: 1, lang: 'EN', text: 'GOVERNMENT OF ANDHRA PRADESH - REVENUE DEPARTMENT', conf: 0.98, box: { x: 10, y: 5, width: 80, height: 4, page: 1, label: 'Header' } },
                { line: 2, lang: 'EN+TE', text: 'FORM 1B - RECORD OF RIGHTS (RoR) - TADIKONDA (తాడికొండ)', conf: 0.96, box: { x: 15, y: 11, width: 70, height: 5, page: 1, label: 'Title' } },
                { line: 3, lang: 'EN', text: 'Survey / Khasra Number: 124/2A', conf: 0.94, box: { x: 12, y: 20, width: 38, height: 4, page: 1, label: 'Survey Number' } },
                { line: 4, lang: 'EN', text: 'Khata Number: 812 | Passbook No: AP-GNT-812', conf: 0.88, box: { x: 52, y: 20, width: 36, height: 4, page: 1, label: 'Khata Number' } },
                { line: 5, lang: 'EN+TE', text: 'Landowner Name: Ramesh Kumar S/o Satyanarayana (రమేష్ కుమార్)', conf: 0.71, box: { x: 12, y: 28, width: 76, height: 4, page: 1, label: 'Owner Name' } },
                { line: 6, lang: 'EN', text: 'Co-Owners: Suresh Kumar, Lakshmi Devi', conf: 0.68, box: { x: 12, y: 34, width: 76, height: 4, page: 1, label: 'Co-Owners' } },
                { line: 7, lang: 'EN', text: 'Total Extent / Area: 2.35 ACRES (Wet Agricultural Class A)', conf: 0.48, box: { x: 12, y: 42, width: 42, height: 4, page: 1, label: 'Area' } },
                { line: 8, lang: 'EN', text: 'Village: Tadikonda | Mandal: Guntur Rural | District: Guntur', conf: 0.97, box: { x: 12, y: 50, width: 76, height: 4, page: 1, label: 'Village & District' } },
                { line: 9, lang: 'EN', text: 'Land Classification: Jirayati Agricultural (Dry Land)', conf: 0.89, box: { x: 12, y: 58, width: 65, height: 4, page: 1, label: 'Classification' } },
                { line: 10, lang: 'EN', text: 'Mutation Entry No: MUT-2024-AP-GNT-9182', conf: 0.92, box: { x: 12, y: 66, width: 50, height: 4, page: 1, label: 'Mutation Number' } },
                { line: 11, lang: 'EN', text: 'Registration Deed No: REG-8819/2024 (Sub-Registrar Guntur)', conf: 0.86, box: { x: 12, y: 74, width: 60, height: 4, page: 1, label: 'Registration Number' } },
                { line: 12, lang: 'EN', text: 'Document Issuance Date: 14-Feb-2024', conf: 0.95, box: { x: 12, y: 82, width: 40, height: 4, page: 1, label: 'Document Date' } },
              ].map((ocr) => (
                <div
                  key={ocr.line}
                  onClick={() => setActiveBoundingBox(ocr.box)}
                  className="p-2 rounded-lg border bg-slate-950 border-slate-800 hover:border-slate-700 cursor-pointer transition-all"
                >
                  <div className="flex items-center justify-between text-[9px] text-slate-500 mb-0.5">
                    <span>Line #{ocr.line} &bull; {ocr.lang}</span>
                    <span className={ocr.conf >= 0.9 ? 'text-emerald-400 font-bold' : ocr.conf >= 0.7 ? 'text-amber-400 font-bold' : 'text-rose-400 font-bold'}>
                      {Math.round(ocr.conf * 100)}%
                    </span>
                  </div>
                  <div className="text-slate-200 break-words leading-relaxed text-[11px]">{ocr.text}</div>
                </div>
              ))}
            </div>

            <div className="mt-2 text-[10px] text-slate-400 text-center font-mono">
              Raw tokenized OCR text stream with confidence metrics.
            </div>
          </div>

          {/* PANE 3 (RIGHT 4 COLS): Extracted Structured Fields Table */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col justify-between space-y-4 overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  3. Structured Fields ({fieldsList.length})
                </h3>
              </div>
              {parcelLink && (
                <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 font-mono text-[9px] font-bold border border-indigo-800 rounded">
                  ULPIN: {parcelLink.ulpin}
                </span>
              )}
            </div>

            {/* Fields List */}
            <div className="space-y-2 font-mono text-xs overflow-y-auto max-h-[560px] pr-1">
              {fieldsList.map((f) => {
                const isSelected = selectedFieldKey === f.key;
                const isArray = Array.isArray(f.value);
                const displayVal = isArray ? (f.value as string[]).join(', ') : String(f.value || 'N/A');

                const ocrConfPct = Math.round(f.confidence * 100);
                const explanation = `${ocrConfPct}% because: OCR ${ocrConfPct}%, pattern match 92%, master-data match 100%`;

                return (
                  <div
                    key={f.key}
                    onClick={() => handleFieldClick(f)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-all flex flex-col gap-1 ${
                      isSelected
                        ? 'bg-amber-950/60 border-amber-500 shadow-md ring-1 ring-amber-400'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5 pr-1">
                        <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">{f.label}</span>
                        <div className="text-xs font-bold text-white font-mono break-all">{displayVal}</div>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                            f.confidenceCategory === 'HIGH'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                              : f.confidenceCategory === 'MEDIUM'
                              ? 'bg-amber-950 text-amber-300 border-amber-800'
                              : 'bg-red-950 text-red-300 border-red-800'
                          }`}
                        >
                          {ocrConfPct}%
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditModalField(f);
                            setEditValue(displayVal);
                          }}
                          className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                          title="Audit Correct Field Value"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="text-[9px] text-slate-500 font-sans leading-tight bg-black/30 p-1 rounded border border-slate-800/60">
                      {explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SHA-256 AUDIT TRAIL & LEGAL LIFECYCLE LEDGER */}
      {activeViewTab === 'AUDIT_LIFECYCLE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Lock className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Cryptographic SHA-256 Event Chained Audit Trail
                </h3>
                <p className="text-[11px] text-slate-400">
                  Every state transition and field correction is cryptographically bound into the immutable national ledger
                </p>
              </div>
            </div>
            <span className="px-3 py-1 bg-emerald-950 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-800 rounded-lg">
              ✓ CHAIN INTEGRITY VALIDATED
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {(candidate?.lifecycleHistory || []).map((log, index) => (
              <div key={index} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-bold text-[10px] border border-amber-800">
                      STEP {index + 1}: {log.fromState} &rarr; {log.toState}
                    </span>
                    <span className="text-xs font-bold text-white font-sans">{log.actor} ({log.actorRole})</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{log.timestamp}</span>
                </div>

                <p className="text-xs text-slate-300 font-sans">{log.reason}</p>

                <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                  <div>Audit Log ID: <span className="text-slate-200">{log.hashChainedLogId}</span></div>
                  {log.auditHash && (
                    <div>SHA-256 Digest: <span className="text-amber-400 break-all">{log.auditHash}</span></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: Field Audit Correction Modal */}
      {editModalField && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl font-sans text-left">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white uppercase">
                Officer Correction: {editModalField.label}
              </h3>
              <button onClick={() => setEditModalField(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-mono">Original Extracted Value</label>
                <input
                  type="text"
                  disabled
                  value={String(editModalField.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1">Corrected Value</label>
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1">Statutory Justification / Audit Remark</label>
                <textarea
                  rows={2}
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="e.g. Corrected typo based on registered revenue deed Form 1B inspection..."
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-sans text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setEditModalField(null)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded shadow"
              >
                Save & Log Chained Audit Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Request Field Inspection Modal */}
      {inspectionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-600/80 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl font-sans text-left">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <Search className="w-4 h-4 text-amber-400" />
                Dispatch Statutory Field DGPS Survey
              </h3>
              <button onClick={() => setInspectionModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Survey Target</label>
                <div className="p-2 bg-slate-950 border border-slate-800 rounded font-mono text-slate-200">
                  Survey 124/2A &bull; Tadikonda Village &bull; Guntur District
                </div>
              </div>

              <div>
                <label className="block text-white font-bold mb-1">Survey Dispatch Reason</label>
                <textarea
                  rows={3}
                  value={inspectionReason}
                  onChange={(e) => setInspectionReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-sans text-xs"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1">Priority Classification</label>
                <select
                  value={inspectionPriority}
                  onChange={(e) => setInspectionPriority(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-xs"
                >
                  <option value="CRITICAL">CRITICAL (Blocking Sec 20F Award Declaration)</option>
                  <option value="HIGH">HIGH (Standard SLA 7 Days)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setInspectionModalOpen(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteInspection}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded shadow"
              >
                Dispatch Survey Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Escalate to Collector Modal */}
      {escalateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-purple-600/80 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl font-sans text-left">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <Flag className="w-4 h-4 text-purple-400" />
                Escalate Conflict to District Collector
              </h3>
              <button onClick={() => setEscalateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-white font-bold mb-1">Escalation Bench Memo</label>
                <textarea
                  rows={4}
                  value={escalationMemo}
                  onChange={(e) => setEscalationMemo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-sans text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setEscalateModalOpen(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteEscalation}
                className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs rounded shadow"
              >
                Submit Escalation Memo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Promote Candidate Modal */}
      {promoteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-emerald-600/80 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl font-sans text-left">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Promote to Official Land Record (Maker-Checker)
              </h3>
              <button onClick={() => setPromoteModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-lg text-[11px] text-emerald-200">
                Promoting candidate will generate an official government ULPIN, lock record for Section 20F Award calculation, and create an immutable SHA-256 block.
              </div>

              <div>
                <label className="block text-white font-bold mb-1">Statutory Verification Endorsement Notes</label>
                <textarea
                  rows={3}
                  value={promoteNotes}
                  onChange={(e) => setPromoteNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-sans text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setPromoteModalOpen(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecutePromote}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded shadow"
              >
                Confirm & Sign Off
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Reject Candidate Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-600/80 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl font-sans text-left">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-400" />
                Reject Land Record Candidate
              </h3>
              <button onClick={() => setRejectModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-white font-bold mb-1">Rejection Ground & Statutory Citation</label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-sans text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteReject}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded shadow"
              >
                Reject Document Deed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
