import React, { useState, useMemo } from 'react';
import {
  CheckSquare,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Camera,
  FileCheck2,
  ArrowRight,
  X,
  Printer,
  ShieldAlert,
  AlertTriangle,
  Lock,
  Eye,
  RefreshCw,
  FileText,
  UserPlus,
  Send,
  IndianRupee,
  KeyRound,
  Sparkles,
  Scale,
} from 'lucide-react';

import { UserSession } from '../auth/types';
import { permissionService } from '../authorization/permissionService';
import { PossessionGateService } from '../services/possession/gate';
import { PreConditionRuleResult, PossessionBlocker } from '../services/possession/types';
import { PossessionEvidenceService, EvidenceCaptureInput } from '../services/possession/evidenceService';
import { PARCELS_DATA } from '../data/mockData';

interface PossessionChecklistProps {
  onNavigateTab: (tab: any) => void;
  currentUser?: UserSession | null;
}

export const PossessionChecklist: React.FC<PossessionChecklistProps> = ({
  onNavigateTab,
  currentUser = null,
}) => {
  const [selectedParcelId, setSelectedParcelId] = useState<string>('p-10293');

  // Interactive Overrides state for Demo Flow (Simulating resolving blockers)
  const [resolvedBlockers, setResolvedBlockers] = useState<Record<string, boolean>>({});

  // Active Modals
  const [evidenceRuleModal, setEvidenceRuleModal] = useState<PreConditionRuleResult | null>(null);
  const [captureModalOpen, setCaptureModalOpen] = useState(false);
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);

  // Override Form State
  const [overrideRuleId, setOverrideRuleId] = useState<string>('COMPENSATION_PAID');
  const [overrideJustification, setOverrideJustification] = useState('');

  // Evidence Form State
  const [possessionType, setPossessionType] = useState<'FULL' | 'PARTIAL'>('FULL');
  const [gpsLat, setGpsLat] = useState<number>(16.4350);
  const [gpsLng, setGpsLng] = useState<number>(80.5210);
  const [witnessName, setWitnessName] = useState('Sri V. Nageswara Rao (Village Revenue Officer)');
  const [beneficiaryAck, setBeneficiaryAck] = useState(true);
  const [handoverAgency, setHandoverAgency] = useState('National Highways Authority of India (NHAI)');
  const [obstructionNotes, setObstructionNotes] = useState('Zero physical encumbrances or boundary encroachments observed on site.');

  const targetParcel = useMemo(
    () => PARCELS_DATA.find((p) => p.id === selectedParcelId) || PARCELS_DATA[0],
    [selectedParcelId]
  );

  // Evaluate Possession Gate
  const gateResponse = useMemo(() => {
    const rawGate = PossessionGateService.canTakePossession(selectedParcelId);

    // Apply interactive demo overrides if user triggered quick fixes
    if (resolvedBlockers[selectedParcelId]) {
      return {
        ...rawGate,
        allowed: true,
        status: 'READY_FOR_POSSESSION' as const,
        blockers: [],
        message: 'All statutory pre-conditions satisfied after resolving pending workflow items.',
        preConditions: rawGate.preConditions.map((r) => ({ ...r, passed: true })),
      };
    }

    return rawGate;
  }, [selectedParcelId, resolvedBlockers]);

  // Handle Quick Fix Actions (Demo Flow)
  const handleResolveAction = (actionType: string) => {
    if (actionType === 'RESOLVE_ENCUMBRANCE') {
      onNavigateTab('encumbrances');
      return;
    }
    setResolvedBlockers((prev) => ({
      ...prev,
      [selectedParcelId]: true,
    }));
  };

  // Reset Overrides for parcel
  const handleResetGate = () => {
    setResolvedBlockers((prev) => ({
      ...prev,
      [selectedParcelId]: false,
    }));
  };

  // Submit Evidence Capture & Declare Possession
  const handleConfirmPossession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!permissionService.canExecuteAction(currentUser, 'possession:declare')) {
      alert(`PERMISSION DENIED: Role [${currentUser.badgeLabel}] is not authorized to execute land possession declaration.`);
      return;
    }

    const input: EvidenceCaptureInput = {
      parcelId: selectedParcelId,
      possessionType,
      gpsLat,
      gpsLng,
      photos: [
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1590486803833-1c5dc8ddd4c8?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=600&q=80',
      ],
      witnessName,
      witnessSignature: 'DIGITAL_SIG_TOKEN_VRO_GNT_8812',
      beneficiaryAck,
      physicalObstructionNotes: obstructionNotes,
      handoverToAgency: handoverAgency,
    };

    PossessionEvidenceService.recordPossessionEvidence(input, currentUser);
    setCaptureModalOpen(false);
    setCertificateModalOpen(true);
  };

  // Execute Pre-Condition Override (Maker-Checker)
  const handleExecuteOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const res = PossessionGateService.overridePreConditions(
      selectedParcelId,
      overrideRuleId,
      overrideJustification,
      currentUser
    );

    alert(res.message);
    if (res.success) {
      setResolvedBlockers((prev) => ({ ...prev, [selectedParcelId]: true }));
      setOverrideModalOpen(false);
    }
  };

  const storedRecord = PossessionEvidenceService.getPossessionRecord(selectedParcelId);

  return (
    <div className="space-y-6 max-w-5xl mx-auto font-sans text-left">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-6 h-6 text-emerald-400" />
            <h2 className="text-lg font-black text-white">STATUTORY POSSESSION PRE-CONDITION WORKFLOW & GATE</h2>
            <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-800 font-bold">
              RFCTLARR Sec 38 Gate
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated Legal & Financial Pre-Condition Enforcement — Possession Blocked Until 100% Compliant
          </p>
        </div>

        {/* Parcel Selector */}
        <div className="flex items-center space-x-3 shrink-0">
          <select
            value={selectedParcelId}
            onChange={(e) => setSelectedParcelId(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-indigo-500"
          >
            {PARCELS_DATA.slice(0, 6).map((p) => (
              <option key={p.id} value={p.id}>
                Survey {p.surveyNo} ({p.village}) &bull; {p.status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Status Banner (🔴 BLOCKED vs 🟢 READY) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono text-indigo-300 font-bold px-2.5 py-0.5 rounded bg-indigo-950 border border-indigo-800">
              {targetParcel.ulpin}
            </span>
            <span className="text-xs text-slate-400 font-mono">{targetParcel.projectName}</span>
          </div>
          <h3 className="text-xl font-black text-white">
            Survey No {targetParcel.surveyNo} ({targetParcel.village}, {targetParcel.district})
          </h3>
          <p className="text-xs text-slate-400">
            Owner: <strong className="text-white">{targetParcel.ownerName}</strong> &bull; Extent: <strong className="text-emerald-400">{targetParcel.surveyAreaAcres} Acres</strong>
          </p>
        </div>

        {/* Big Gate Status Badge */}
        <div className="flex items-center space-x-3">
          {resolvedBlockers[selectedParcelId] && (
            <button
              onClick={handleResetGate}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1"
              title="Reset Demo Overrides"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset State</span>
            </button>
          )}

          <div
            className={`p-4 rounded-2xl border shadow-2xl text-center flex items-center space-x-3 ${
              gateResponse.allowed
                ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
                : 'bg-red-950/90 border-red-500 text-red-200'
            }`}
          >
            <div className={`w-3 h-3 rounded-full animate-ping ${gateResponse.allowed ? 'bg-emerald-400' : 'bg-red-500'}`}></div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider opacity-80">Possession Readiness</div>
              <div className="text-sm font-black font-mono">
                {gateResponse.allowed ? '🟢 READY FOR POSSESSION' : '🔴 POSSESSION BLOCKED'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Mandatory Pre-Condition Checklist (5 Rules) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Mandatory Statutory Pre-Condition Evaluation Checklist (5 / 5 Rules)
            </h3>
            <p className="text-xs text-slate-400">Section 38 Mandatory Pre-Condition Gate Verification</p>
          </div>
          <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-950 px-3 py-1 rounded-lg border border-indigo-800">
            {gateResponse.preConditions.filter((r) => r.passed).length} / 5 Passed
          </span>
        </div>

        <div className="space-y-3">
          {gateResponse.preConditions.map((rule) => (
            <div
              key={rule.ruleId}
              className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                rule.passed
                  ? 'bg-slate-950 border-emerald-900/60 hover:border-emerald-700/80'
                  : 'bg-slate-950 border-red-900/80 hover:border-red-700'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${rule.passed ? 'bg-emerald-400' : 'bg-red-500 animate-pulse'}`}></span>
                  <span className="font-bold text-white text-sm">{rule.ruleName}</span>
                  <span className="font-mono text-[10px] text-slate-400">({rule.ruleId})</span>
                </div>
                {rule.blockingReason ? (
                  <p className="text-xs text-red-300 font-semibold pl-4 leading-relaxed">{rule.blockingReason}</p>
                ) : (
                  <p className="text-xs text-slate-400 pl-4">Verified compliant against statutory database records.</p>
                )}
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={() => setEvidenceRuleModal(rule)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Evidence</span>
                </button>

                <span
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold ${
                    rule.passed
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-red-950 text-red-300 border border-red-800'
                  }`}
                >
                  {rule.passed ? 'PASSED' : 'BLOCKED'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Blockers & Recommended Next Actions Panel */}
      {!gateResponse.allowed && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Blockers Box */}
          <div className="bg-slate-900 border border-red-900/60 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center space-x-2 text-red-400 font-bold text-xs uppercase border-b border-slate-800 pb-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Active Statutory Blockers ({gateResponse.blockers.length})</span>
            </div>
            <div className="space-y-2 text-xs">
              {gateResponse.blockers.map((b) => (
                <div key={b.id} className="bg-slate-950 border border-red-950 p-3 rounded-xl space-y-1 text-red-200">
                  <div className="font-bold flex items-center justify-between">
                    <span>{b.ruleId}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-red-900/80 text-white">{b.severity}</span>
                  </div>
                  <div className="text-[11px] text-slate-300">{b.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Next Actions & Quick Fixes Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-indigo-400 font-bold text-xs uppercase border-b border-slate-800 pb-2">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Recommended Next Actions</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Interactive Quick Fix</span>
            </div>

            <div className="space-y-2">
              {gateResponse.nextActions.map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleResolveAction(action.actionType)}
                  className="w-full text-left p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-indigo-900/60 text-slate-200 text-xs font-bold flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center space-x-2">
                    {action.actionType === 'ASSIGN_RR_OFFICER' && <UserPlus className="w-4 h-4 text-purple-400" />}
                    {action.actionType === 'RESEND_NOTICE' && <Send className="w-4 h-4 text-sky-400" />}
                    {action.actionType === 'RESOLVE_COMPENSATION' && <IndianRupee className="w-4 h-4 text-amber-400" />}
                    {action.actionType === 'DISMISS_OBJECTION' && <FileText className="w-4 h-4 text-red-400" />}
                    {action.actionType === 'RESOLVE_ENCUMBRANCE' && <Scale className="w-4 h-4 text-amber-400" />}
                    <span className="group-hover:text-white">{action.label}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition-transform" />
                </button>
              ))}

              {/* Maker-Checker Collector Override Button */}
              {(currentUser?.role === 'DISTRICT_AUTHORITY' || currentUser?.role === 'LAO' || currentUser?.role === 'STATE_ADMIN') && (
                <button
                  onClick={() => setOverrideModalOpen(true)}
                  className="w-full p-3 rounded-xl bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/80 text-amber-300 text-xs font-bold flex items-center justify-between transition-all"
                >
                  <span className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-amber-400" />
                    <span>Statutory Collector Pre-Condition Override</span>
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-900 text-amber-200">MAKER-CHECKER</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Main Action Button: Locked vs Ready */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex items-center justify-between">
        <div>
          <div className="font-bold text-white text-sm">Physical Possession Execution Status</div>
          <p className="text-xs text-slate-400 mt-0.5">
            {gateResponse.allowed
              ? 'All 5 statutory pre-conditions passed. You may now capture evidence & issue Possession Certificate.'
              : 'Possession execution locked until pending pre-condition blockers are resolved.'}
          </p>
        </div>

        <div>
          {gateResponse.allowed ? (
            <button
              onClick={() => setCaptureModalOpen(true)}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-2 transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>CAPTURE EVIDENCE & DECLARE POSSESSION</span>
            </button>
          ) : (
            <button
              disabled
              className="px-6 py-3 bg-slate-800 text-slate-500 font-bold text-xs rounded-xl border border-slate-700 flex items-center space-x-2 cursor-not-allowed opacity-60"
            >
              <Lock className="w-4 h-4" />
              <span>POSSESSION LOCKED — CANNOT PROCEED</span>
            </button>
          )}
        </div>
      </div>

      {/* 6. Evidence Inspection Drawer / Modal */}
      {evidenceRuleModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  {evidenceRuleModal.ruleId}
                </span>
                <h3 className="text-base font-black text-white mt-1">{evidenceRuleModal.ruleName}</h3>
              </div>
              <button onClick={() => setEvidenceRuleModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Statutory Status:</span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                  evidenceRuleModal.passed ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-red-950 text-red-300 border border-red-800'
                }`}>
                  {evidenceRuleModal.passed ? 'VERIFIED PASSED' : 'BLOCKED'}
                </span>
              </div>

              {evidenceRuleModal.blockingReason && (
                <div className="p-3 bg-red-950/40 border border-red-800 rounded-lg text-red-200 font-semibold">
                  {evidenceRuleModal.blockingReason}
                </div>
              )}

              <div className="space-y-1">
                <div className="text-slate-400 font-bold text-[11px]">Audit Evidence Records:</div>
                <pre className="p-3 bg-slate-900 rounded border border-slate-800 text-[10px] font-mono text-slate-300 overflow-x-auto">
                  {JSON.stringify(evidenceRuleModal.evidence, null, 2)}
                </pre>
              </div>

              <div className="text-[10px] font-mono text-slate-400 flex justify-between pt-2 border-t border-slate-800">
                <span>Evaluated At:</span>
                <span className="text-indigo-400">{evidenceRuleModal.checkedAt}</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setEvidenceRuleModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Possession Evidence Capture Form Modal */}
      {captureModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-emerald-500/80 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  POSSESSION EVIDENCE CAPTURE FORM
                </span>
                <h3 className="text-lg font-black text-white mt-1">Record Geotagged Site Evidence & Issue Handover</h3>
              </div>
              <button onClick={() => setCaptureModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmPossession} className="space-y-4 text-xs">
              {/* Form Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold">Possession Type:</label>
                  <select
                    value={possessionType}
                    onChange={(e) => setPossessionType(e.target.value as 'FULL' | 'PARTIAL')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                  >
                    <option value="FULL">FULL POSSESSION (100% Parcel Area)</option>
                    <option value="PARTIAL">PARTIAL POSSESSION (Demarcated Corridor)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold">Handover Agency Name:</label>
                  <input
                    type="text"
                    value={handoverAgency}
                    onChange={(e) => setHandoverAgency(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                  />
                </div>
              </div>

              {/* GPS Coordinates Capture */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center font-mono">
                <div>
                  <div className="text-[10px] text-slate-400 font-sans font-bold">Auto-Captured GPS Coordinates:</div>
                  <div className="text-emerald-400 font-bold text-xs mt-0.5">
                    {gpsLat}° N, {gpsLng}° E (Positional Accuracy: &lt; 0.8 meters)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGpsLat(Number((16.4350 + Math.random() * 0.002).toFixed(4)));
                    setGpsLng(Number((80.5210 + Math.random() * 0.002).toFixed(4)));
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg text-[10px] font-sans font-bold flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh GPS</span>
                </button>
              </div>

              {/* Witness & Signature */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold">Revenue Witness Name & Designation:</label>
                  <input
                    type="text"
                    value={witnessName}
                    onChange={(e) => setWitnessName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold">Witness Digital Signature Token:</label>
                  <input
                    type="text"
                    readOnly
                    value="DIGITAL_SIG_TOKEN_VRO_GNT_8812"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-indigo-300 font-mono text-[10px]"
                  />
                </div>
              </div>

              {/* Geotagged Photos Preview */}
              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold flex justify-between">
                  <span>Geotagged Site Photographs (Min 3 Uploaded):</span>
                  <span className="text-emerald-400 font-mono text-[10px]">3/3 Uploaded</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-20 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden relative group">
                    <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80" alt="Pillar 1" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-1 bg-black/80 px-1 py-0.5 rounded text-[8px] font-mono text-emerald-300">Pillar #P1</span>
                  </div>
                  <div className="h-20 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden relative group">
                    <img src="https://images.unsplash.com/photo-1590486803833-1c5dc8ddd4c8?auto=format&fit=crop&w=600&q=80" alt="Boundary" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-1 bg-black/80 px-1 py-0.5 rounded text-[8px] font-mono text-emerald-300">North Facing</span>
                  </div>
                  <div className="h-20 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden relative group">
                    <img src="https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=600&q=80" alt="Surrender" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-1 bg-black/80 px-1 py-0.5 rounded text-[8px] font-mono text-emerald-300">Handover Spot</span>
                  </div>
                </div>
              </div>

              {/* Checkboxes & Notes */}
              <div className="space-y-2">
                <label className="flex items-center space-x-2 cursor-pointer text-slate-300 font-bold">
                  <input
                    type="checkbox"
                    checked={beneficiaryAck}
                    onChange={(e) => setBeneficiaryAck(e.target.checked)}
                    className="rounded bg-slate-800 border-slate-700 text-emerald-600"
                  />
                  <span>Landowner Beneficiary Acknowledgement Receipt Received</span>
                </label>
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold">Physical Obstruction / Boundary Inspection Notes:</label>
                  <textarea
                    rows={2}
                    value={obstructionNotes}
                    onChange={(e) => setObstructionNotes(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCaptureModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-lg shadow-lg shadow-emerald-600/30 flex items-center space-x-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>SAVE EVIDENCE & ISSUE VESTING CERTIFICATE</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. Collector Pre-Condition Override Modal */}
      {overrideModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-600/80 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                  STATUTORY MAKER-CHECKER OVERRIDE
                </span>
                <h3 className="text-base font-black text-white mt-1">Collector Pre-Condition Statutory Override</h3>
              </div>
              <button onClick={() => setOverrideModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteOverride} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Select Pre-Condition Rule to Override:</label>
                <select
                  value={overrideRuleId}
                  onChange={(e) => setOverrideRuleId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                >
                  <option value="COMPENSATION_PAID">1. COMPENSATION_PAID (100% Compensation Award Credit)</option>
                  <option value="R_R_COMPLETED">2. R_R_COMPLETED (Rehabilitation & Resettlement Clearance)</option>
                  <option value="LEGAL_CLEARANCE">3. LEGAL_CLEARANCE (Legal & Title Document Clearance)</option>
                  <option value="DOCUMENT_COMPLETENESS">4. DOCUMENT_COMPLETENESS (Statutory Document Completeness)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Mandatory Statutory Justification for Override:</label>
                <textarea
                  required
                  rows={3}
                  value={overrideJustification}
                  onChange={(e) => setOverrideJustification(e.target.value)}
                  placeholder="State official Collector order ref, court sanction, or emergency infrastructure clause..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white placeholder-slate-500 font-medium"
                />
              </div>

              <div className="p-3 bg-amber-950/40 border border-amber-800/80 rounded-xl text-amber-200 text-[11px] leading-snug space-y-1">
                <div className="font-bold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>Audit Event Warning:</span>
                </div>
                <div>
                  This action overrides a mandatory pre-condition rule. A statutory audit log entry will be created under your credentials (<strong>{currentUser?.name}</strong>).
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOverrideModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-lg shadow flex items-center space-x-1.5"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>CONFIRM STATUTORY OVERRIDE</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 9. Printable Possession & Vesting Certificate Modal */}
      {certificateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-emerald-500/80 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  STATUTORY VESTING CERTIFICATE ISSUED
                </span>
                <h3 className="text-lg font-black text-white mt-1">PHYSICAL POSSESSION & VESTING CERTIFICATE</h3>
              </div>
              <button onClick={() => setCertificateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Certificate Preview Sheet */}
            <div className="bg-slate-950 border-2 border-emerald-800/80 p-6 rounded-2xl space-y-4 text-xs font-sans relative overflow-hidden">
              <div className="bg-emerald-950/90 border border-emerald-700 text-emerald-200 text-center py-1.5 rounded-lg font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>OFFICIAL STATUTORY HANDOVER CERTIFICATE &mdash; DIGITAL AUDIT VERIFIED</span>
              </div>

              <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                <div>
                  <div className="font-bold text-white text-sm">GOVERNMENT OF INDIA / STATE REVENUE AUTHORITY</div>
                  <div className="text-[10px] font-mono text-slate-400">Ref: CERT-POSS-2026-{targetParcel.surveyNo.replace('/', '-')}-9812</div>
                </div>
                <div className="text-right font-mono text-[10px] text-emerald-400 font-bold">
                  {storedRecord?.possession_date || new Date().toISOString().replace('T', ' ').substring(0, 19) + ' IST'}
                </div>
              </div>

              <p className="text-slate-300 leading-relaxed text-[11px]">
                This is to certify that physical possession of land parcel under <strong>Survey No {targetParcel.surveyNo}</strong> ({targetParcel.ulpin}) measuring <strong>{targetParcel.surveyAreaAcres} Acres</strong> located at <strong>Village {targetParcel.village}, District {targetParcel.district}</strong> has been formally taken over under Section 38 of RFCTLARR Act 2013 and vested with <strong>{handoverAgency}</strong>.
              </p>

              <div className="grid grid-cols-2 gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800 font-mono text-[11px]">
                <div>
                  <span className="text-slate-400 block text-[10px] font-sans">Geotagged GPS Location</span>
                  <span className="text-white font-bold">{gpsLat}° N, {gpsLng}° E</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-sans">Executing Possession Officer</span>
                  <span className="text-indigo-400 font-bold">{currentUser?.name || 'District Collector (Guntur)'}</span>
                </div>
              </div>

              <div className="flex justify-between items-end pt-4 border-t border-slate-800 text-[10px]">
                <div>
                  <div className="font-bold text-slate-400">Immutable Audit Token</div>
                  <div className="font-mono text-emerald-400 text-[9px]">#POSS-2026-98124-77A-SHA256</div>
                </div>
                <div className="text-right">
                  <div className="w-24 h-10 border border-slate-700 rounded flex items-center justify-center text-[9px] font-mono text-slate-500">
                    [OFFICIAL STAMP]
                  </div>
                  <div className="font-bold text-white mt-1">Digitally Certified</div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 flex items-center space-x-1.5"
              >
                <Printer className="w-4 h-4 text-sky-400" />
                <span>Print Certificate</span>
              </button>
              <button
                onClick={() => {
                  setCertificateModalOpen(false);
                  onNavigateTab('audit');
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5 shadow"
              >
                <span>View Event in Audit Trail &rarr;</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PossessionChecklist;
