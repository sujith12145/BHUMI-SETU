import React, { useState } from 'react';
import {
  PROJECTS_DATA,
  PARCELS_DATA,
  DOCUMENTS_DATA,
  FAMILIES_DATA,
  AUDIT_LOGS_DATA,
  Parcel,
} from '../data/mockData';
import {
  CANONICAL_NH48_CASE,
  NH48_PARCELS,
  NH48_BLOCKERS,
  NH48_OBJECTIONS,
  NH48_HEARINGS,
  NH48_COURT_CASES,
  NH48_NOTIFICATIONS,
  NH48_AWARDS,
  NH48_COMPENSATIONS,
  NH48_RR_RECORDS,
  NH48_POSSESSIONS,
  NH48_FIELD_EVIDENCE,
} from '../data/nh48AcquisitionCase';
import {
  Building2,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Clock,
  MapPin,
  X,
  Sparkles,
  ChevronRight,
  TrendingDown,
  Layers,
  IndianRupee,
  Home,
  ShieldCheck,
  FileText,
  FileCheck2,
  Users,
  Search,
  CheckSquare,
  Lock,
  ArrowRight,
  Scale,
  Calendar,
  UserCheck,
  AlertCircle,
  HelpCircle,
  Gavel,
  Compass,
  Download,
  Camera,
  Radio,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { MapContainer, TileLayer, Polygon, Popup, CircleMarker } from 'react-leaflet';
import { StatusBadge } from './ui/StatusBadge';
import { RiskBadge } from './ui/RiskBadge';
import { ProgressBar } from './ui/ProgressBar';
import { ProvenanceBadge } from './ui/ProvenanceBadge';
import { STAGE_DEFINITIONS, STAGE_ORDER } from '../services/caseEngine/stageRules';
import { readinessEngine } from '../services/caseEngine/readinessEngine';
import { blockingEngine } from '../services/caseEngine/blockingEngine';
import { parcelLifecycleEngine } from '../services/caseEngine/parcelLifecycleEngine';
import { actionCenterAggregator } from '../services/caseEngine/actionCenterAggregator';
import { caseStateMachine } from '../services/caseEngine/caseStateMachine';
import { AcquisitionCase, AcquisitionStage } from '../types/acquisitionCaseTypes';

interface ProjectDigitalTwinProps {
  projectId: string;
  onNavigateTab: (tab: any) => void;
  onSelectParcel: (parcelId: string) => void;
}

export type DigitalTwinSubTab =
  | 'overview'
  | 'map'
  | 'parcels'
  | 'landrecords'
  | 'workflow'
  | 'notifications'
  | 'objections'
  | 'hearings'
  | 'awards'
  | 'compensation'
  | 'rr'
  | 'possession'
  | 'documents'
  | 'disputes'
  | 'fieldevidence'
  | 'ai'
  | 'timeline'
  | 'audit';

export const ProjectDigitalTwin: React.FC<ProjectDigitalTwinProps> = ({
  projectId,
  onNavigateTab,
  onSelectParcel,
}) => {
  // Use Canonical NH-48 case state
  const [activeCase, setActiveCase] = useState<AcquisitionCase>(CANONICAL_NH48_CASE);
  const project = PROJECTS_DATA.find((p) => p.id === projectId) || PROJECTS_DATA[0];
  const projectParcels = PARCELS_DATA.filter((p) => p.projectId === project.id);

  const [activeSubTab, setActiveSubTab] = useState<DigitalTwinSubTab>('overview');
  const [parcelSearchQuery, setParcelSearchQuery] = useState('');
  const [selectedParcelForDetail, setSelectedParcelForDetail] = useState<any | null>(null);
  const [showBlockerDrawer, setShowBlockerDrawer] = useState(false);
  const [showWhyDrawer, setShowWhyDrawer] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);

  // Dynamic readiness and progress
  const readiness = readinessEngine.computeProjectReadiness(activeCase);
  const blockers = blockingEngine.evaluateCaseBlockers(activeCase);
  const aiRecs = actionCenterAggregator.generateAIRecommendations(activeCase);

  const filteredProjectParcels = projectParcels.filter(
    (p) =>
      p.surveyNo.toLowerCase().includes(parcelSearchQuery.toLowerCase()) ||
      p.ulpin.toLowerCase().includes(parcelSearchQuery.toLowerCase()) ||
      p.village.toLowerCase().includes(parcelSearchQuery.toLowerCase()) ||
      p.owners.some((o) => o.name.toLowerCase().includes(parcelSearchQuery.toLowerCase()))
  );

  // Handle human land record verification
  const handleVerifyParcel = (parcelId: string) => {
    const updatedParcelsCount = activeCase.verifiedParcelsCount + 1;
    const updatedCase = {
      ...activeCase,
      verifiedParcelsCount: Math.min(activeCase.totalParcelsCount, updatedParcelsCount),
    };
    updatedCase.readinessScore = readinessEngine.computeProjectReadiness(updatedCase);
    setActiveCase(updatedCase);
    setVerificationFeedback(`✅ Revenue Officer verified land record for ${parcelId}. Land Readiness updated.`);
    setTimeout(() => setVerificationFeedback(null), 4000);
  };

  // Handle stage advancement attempt
  const handleAdvanceStage = () => {
    const result = caseStateMachine.advanceStage(
      activeCase,
      'Competent Authority / LAO (K. Satyanarayana, IAS)',
      'LAO',
      'Advanced following statutory joint valuation approval'
    );
    if (result.success && result.updatedCase) {
      setActiveCase(result.updatedCase);
      setVerificationFeedback('✅ Stage advanced to next statutory milestone.');
      setTimeout(() => setVerificationFeedback(null), 4000);
    } else {
      setShowBlockerDrawer(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* DEMO NOTICE BANNER */}
      {activeCase.isDemo && (
        <div className="bg-amber-950/80 border border-amber-600/70 px-4 py-2 rounded-xl flex items-center justify-between text-xs text-amber-200 shadow-md">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-800 text-amber-100 font-mono font-bold text-[10px]">
              DEMO CASE
            </span>
            <span>
              <strong>NH-48 Corridor Expansion (Guntur Sector):</strong> Coherent end-to-end acquisition scenario with 60 parcels, 14 unverified, 6 conflicts, 5 objections, 3 DBT failures, and 2 court stays.
            </span>
          </div>
          <span className="text-[10px] font-mono text-amber-400 font-bold uppercase">
            SIMULATION ONLY &bull; NOT OFFICIAL GAZETTE
          </span>
        </div>
      )}

      {/* FEEDBACK ALERT */}
      {verificationFeedback && (
        <div className="bg-emerald-950/90 border border-emerald-600 px-4 py-3 rounded-xl flex items-center gap-2 text-xs text-emerald-200 font-bold animate-pulse shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{verificationFeedback}</span>
        </div>
      )}

      {/* 1. MANDATORY SECTION 29 HEADER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl relative overflow-hidden space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 font-mono text-xs font-bold border border-indigo-800">
                {activeCase.caseNumber}
              </span>
              <RiskBadge risk={project.riskPrediction.riskBand} score={project.riskPrediction.riskScore} />
              <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 font-mono text-xs font-bold border border-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Readiness: {readiness.overallScore}%
              </span>
              <span className="px-2.5 py-1 rounded bg-red-950 text-red-300 font-mono text-xs font-bold border border-red-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                SLA: 6 Days Overdue (Escalated to Collector)
              </span>
            </div>

            <h1 className="text-xl font-black tracking-tight text-white mt-1 uppercase">
              {activeCase.projectName}
            </h1>
            <p className="text-xs text-slate-400 flex flex-wrap items-center gap-3 mt-1">
              <span className="flex items-center gap-1 text-slate-300 font-medium">
                <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                {activeCase.state} &bull; {activeCase.district} District (Tadikonda, Thullur & Mangalagiri)
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1 text-slate-300">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                Agency: <strong>{project.agency}</strong>
              </span>
              <span>&bull;</span>
              <span>Acquisition Area: <strong className="text-white">142.8 Acres</strong></span>
              <span>&bull;</span>
              <span>Affected Families: <strong className="text-white">148 Families</strong></span>
              <span>&bull;</span>
              <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 font-mono text-[11px] font-bold border border-sky-800">
                Stage: {STAGE_DEFINITIONS[activeCase.currentStage]?.name || activeCase.currentStage}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowWhyDrawer(true)}
              className="px-3.5 py-2 rounded-lg bg-indigo-950 hover:bg-indigo-900 text-indigo-300 font-mono text-xs font-bold border border-indigo-700/80 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Readiness Breakdown</span>
            </button>

            <button
              onClick={handleAdvanceStage}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <span>Advance Stage</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* DUAL PROGRESS INDICATORS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-300">1. Administrative Stage Progress</span>
              <span className="font-mono text-indigo-400">{activeCase.stageProgressPct}%</span>
            </div>
            <ProgressBar value={activeCase.stageProgressPct} color="indigo" />
            <p className="text-[10px] text-slate-400">9 of 16 statutory stages completed under RFCTLARR / NH Act</p>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-emerald-300">2. Real Operational Progress</span>
              <span className="font-mono text-emerald-400">{activeCase.operationalProgressPct}%</span>
            </div>
            <ProgressBar value={activeCase.operationalProgressPct} color="emerald" />
            <p className="text-[10px] text-slate-400">Weighted ground execution: Verification (20%), Gazette (15%), Awards (15%), DBT (15%)</p>
          </div>
        </div>
      </div>

      {/* 2. TAB NAVIGATION (18 CANONICAL TABS) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-2 shadow-xl flex items-center gap-1.5 overflow-x-auto text-xs font-bold no-scrollbar">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'map', label: 'Map' },
          { id: 'parcels', label: 'Parcels (60)' },
          { id: 'landrecords', label: 'Land Records (14 Unverified)' },
          { id: 'workflow', label: 'Workflow (16 Stages)' },
          { id: 'notifications', label: 'Notifications' },
          { id: 'objections', label: 'Objections (5)' },
          { id: 'hearings', label: 'Hearings (2)' },
          { id: 'awards', label: 'Awards' },
          { id: 'compensation', label: 'Compensation (3 Failed)' },
          { id: 'rr', label: 'R&R Center' },
          { id: 'possession', label: 'Possession (8 Done)' },
          { id: 'documents', label: 'Documents' },
          { id: 'disputes', label: 'Disputes (2 Stays)' },
          { id: 'fieldevidence', label: 'Field Evidence' },
          { id: 'ai', label: 'AI Risk Engine' },
          { id: 'timeline', label: 'Timeline' },
          { id: 'audit', label: 'Audit Trail' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveSubTab(t.id as DigitalTwinSubTab)}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all capitalize ${
              activeSubTab === t.id
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 3. SUBTAB CONTENT RENDERING */}

      {/* TAB 1: OVERVIEW */}
      {activeSubTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div
              onClick={() => setActiveSubTab('disputes')}
              className="bg-red-950/40 border border-red-800/80 p-3.5 rounded-xl hover:bg-red-900/40 cursor-pointer transition-all space-y-1"
            >
              <div className="font-bold text-red-200 text-sm flex items-center justify-between">
                <span>2 High Court Stays</span>
                <ArrowRight className="w-3.5 h-3.5 text-red-400" />
              </div>
              <p className="text-[11px] text-slate-300">WP 1402/2026 & WP 1984/2026 in AP High Court.</p>
              <div className="text-[10px] text-red-400 font-mono font-bold">Hard Blocker on Award Declaration</div>
            </div>

            <div
              onClick={() => setActiveSubTab('landrecords')}
              className="bg-amber-950/40 border border-amber-800/80 p-3.5 rounded-xl hover:bg-amber-900/40 cursor-pointer transition-all space-y-1"
            >
              <div className="font-bold text-amber-200 text-sm flex items-center justify-between">
                <span>14 Unverified Parcels</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <p className="text-[11px] text-slate-300">Low OCR confidence or area mismatch in MeeBhoomi.</p>
              <div className="text-[10px] text-amber-400 font-mono font-bold">Awaiting Human Revenue Scrutiny</div>
            </div>

            <div
              onClick={() => setActiveSubTab('compensation')}
              className="bg-sky-950/40 border border-sky-800/80 p-3.5 rounded-xl hover:bg-sky-900/40 cursor-pointer transition-all space-y-1"
            >
              <div className="font-bold text-sky-200 text-sm flex items-center justify-between">
                <span>3 Failed PFMS DBTs</span>
                <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <p className="text-[11px] text-slate-300">IFSC code discontinued post bank merger.</p>
              <div className="text-[10px] text-sky-400 font-mono font-bold">Re-KYC Camp Mandated</div>
            </div>

            <div
              onClick={() => setActiveSubTab('objections')}
              className="bg-purple-950/40 border border-purple-800/80 p-3.5 rounded-xl hover:bg-purple-900/40 cursor-pointer transition-all space-y-1"
            >
              <div className="font-bold text-purple-200 text-sm flex items-center justify-between">
                <span>5 Active Objections</span>
                <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <p className="text-[11px] text-slate-300">2 scheduled for Gram Sabha hearings.</p>
              <div className="text-[10px] text-purple-400 font-mono font-bold">Next: 22 Sep 2026 (Tadikonda)</div>
            </div>
          </div>

          {/* Dimensional Readiness Grid */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Statutory 7-Dimensional Readiness Evaluation
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {Object.values(readiness.dimensions).map((dim) => (
                <div key={dim.dimension} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-slate-300">{dim.name}</span>
                    <span className="font-mono text-emerald-400 font-bold">{dim.score}%</span>
                  </div>
                  <ProgressBar value={dim.score} color={dim.score > 75 ? 'emerald' : dim.score > 50 ? 'amber' : 'red'} />
                  <div className="text-[10px] text-slate-400 font-mono">
                    Weight: {Math.round(dim.weight * 100)}% &bull; {dim.blockingIssuesCount} Blockers
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MAP */}
      {activeSubTab === 'map' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
          <div className="flex justify-between items-center text-xs">
            <h3 className="font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-400" />
              NH-48 Cadastral Corridor Spatial Overlay (Guntur Sector)
            </h3>
            <span className="text-slate-400 font-mono text-[10px]">
              Showing {filteredProjectParcels.length} demarked parcels &bull; Red: Court Stay / Conflict
            </span>
          </div>

          <div className="h-96 w-full rounded-xl overflow-hidden border border-slate-800 relative">
            <MapContainer center={[16.45, 80.50]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {filteredProjectParcels.map((p) => {
                const isStay = p.riskLevel === 'HIGH';
                const isPossession = p.status === 'ACQUIRED';
                const color = isStay ? '#ef4444' : isPossession ? '#10b981' : '#f59e0b';
                return (
                  <Polygon
                    key={p.id}
                    positions={p.boundaryCoordinates as [number, number][]}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.45, weight: 2 }}
                  >
                    <Popup>
                      <div className="text-xs space-y-1">
                        <div className="font-bold text-slate-900">Survey No: {p.surveyNo}</div>
                        <div>ULPIN: {p.ulpin}</div>
                        <div>Area: {p.surveyAreaAcres} Acres</div>
                        <div>Status: {p.status}</div>
                        {p.disputeReason && <div className="text-red-600 font-bold">{p.disputeReason}</div>}
                      </div>
                    </Popup>
                  </Polygon>
                );
              })}
            </MapContainer>
          </div>
        </div>
      )}

      {/* TAB 3: PARCELS */}
      {activeSubTab === 'parcels' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by survey no, ULPIN, village, or owner name..."
                value={parcelSearchQuery}
                onChange={(e) => setParcelSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Total Corridor Extent: <strong>142.8 Acres</strong> &bull; 60 Parcels
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Survey / ULPIN</th>
                  <th className="p-3">Mandal / Village</th>
                  <th className="p-3">Area (Acres)</th>
                  <th className="p-3">Pattadar Owner</th>
                  <th className="p-3">13-Stage Lifecycle</th>
                  <th className="p-3">Action / Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {filteredProjectParcels.map((p) => {
                  const state = parcelLifecycleEngine.determineParcelStatus(p, activeCase);
                  return (
                    <tr key={p.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-3 font-mono font-bold text-white">
                        <div>{p.surveyNo}</div>
                        <div className="text-[10px] text-slate-500">{p.ulpin}</div>
                      </td>
                      <td className="p-3">
                        <div>{p.subDistrict}</div>
                        <div className="text-[10px] text-slate-500">{p.village}</div>
                      </td>
                      <td className="p-3 font-mono font-bold">{p.surveyAreaAcres} a</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-200">{p.owners[0]?.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{p.owners[0]?.aadhaarMasked}</div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                          state.status === 'POSSESSION_COMPLETED'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : state.isBlocked
                            ? 'bg-red-950 text-red-300 border border-red-800'
                            : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                        }`}>
                          {state.status}
                        </span>
                      </td>
                      <td className="p-3">
                        {state.isBlocked ? (
                          <span className="text-[10px] text-red-400 font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> {state.blockerReason}
                          </span>
                        ) : (
                          <button
                            onClick={() => handleVerifyParcel(p.id)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold rounded text-[10px] transition-all"
                          >
                            Verify Record
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: LAND RECORDS */}
      {activeSubTab === 'landrecords' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-indigo-400" />
                Revenue Land Record Intelligence & Human Scrutiny Queue
              </h3>
              <p className="text-xs text-slate-400">14 parcels flagged with OCR confidence &lt; 80% or Adangal survey area mismatch</p>
            </div>
            <button
              onClick={() => handleVerifyParcel('p-nh48-0001')}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Sign Verification Batch
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {NH48_PARCELS.slice(0, 4).map((p) => (
              <div key={p.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white text-sm font-mono">Survey {p.surveyNo}</span>
                  <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800">
                    {p.disputeReason || 'OCR Review Required'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 font-mono">
                  <div>ULPIN: <strong className="text-slate-200">{p.ulpin}</strong></div>
                  <div>Pattadar: <strong className="text-slate-200">{p.owners[0].name}</strong></div>
                  <div>Survey Area: <strong className="text-slate-200">{p.surveyAreaAcres} a</strong></div>
                  <div>Doc Area: <strong className="text-slate-200">{p.docAreaAcres} a</strong></div>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 font-mono">MeeBhoomi RoR 1B Extract #4812</span>
                  <button
                    onClick={() => handleVerifyParcel(p.id)}
                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded text-[10px] transition-all"
                  >
                    Approve Record
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: WORKFLOW (16 STATUTORY STAGES) */}
      {activeSubTab === 'workflow' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                Statutory 16-Stage Backend State Machine
              </h3>
              <p className="text-xs text-slate-400">Current Stage: <strong>10. Valuation & Solatium Determination</strong></p>
            </div>
            <button
              onClick={() => setShowBlockerDrawer(true)}
              className="px-3 py-1.5 bg-red-950 text-red-300 border border-red-800 font-mono font-bold text-xs rounded-lg hover:bg-red-900/50 flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              View Blocker Diagnostics ({blockers.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {STAGE_ORDER.map((stageCode, idx) => {
              const def = STAGE_DEFINITIONS[stageCode];
              const stageState = activeCase.stages[stageCode];
              const isCurrent = activeCase.currentStage === stageCode;
              const isCompleted = stageState?.status === 'COMPLETED';
              const isBlocked = stageState?.status === 'BLOCKED' || (isCurrent && blockers.length > 0);

              return (
                <div
                  key={stageCode}
                  className={`p-3.5 rounded-xl border transition-all space-y-1.5 ${
                    isCurrent
                      ? 'bg-indigo-950/60 border-indigo-500 shadow-md ring-1 ring-indigo-500/50'
                      : isCompleted
                      ? 'bg-slate-950/70 border-emerald-900/60 text-slate-300'
                      : 'bg-slate-950/30 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex justify-between items-center font-mono text-[10px]">
                    <span className="font-bold text-slate-400">STAGE {String(idx + 1).padStart(2, '0')}</span>
                    <span className={`px-1.5 py-0.2 rounded font-bold ${
                      isCompleted
                        ? 'text-emerald-400 bg-emerald-950 border border-emerald-800'
                        : isBlocked
                        ? 'text-red-400 bg-red-950 border border-red-800'
                        : isCurrent
                        ? 'text-sky-300 bg-sky-950 border border-sky-800'
                        : 'text-slate-500'
                    }`}>
                      {stageState?.status || 'PENDING'}
                    </span>
                  </div>

                  <div className="font-bold text-white text-xs">{def.name}</div>
                  <p className="text-[10px] text-slate-400 line-clamp-2">{def.description}</p>
                  <div className="text-[9px] text-slate-500 font-mono pt-1 border-t border-slate-800/80 flex justify-between">
                    <span>Role: {def.ownerRole}</span>
                    <span>SLA: {def.slaDays}d</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: NOTIFICATIONS */}
      {activeSubTab === 'notifications' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <Radio className="w-4 h-4 text-indigo-400" />
            Statutory Gazette Notifications & Public Notices
          </h3>
          <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950">
            {NH48_NOTIFICATIONS.map((n) => (
              <div key={n.id} className="p-4 space-y-2 text-xs">
                <div className="flex justify-between items-center font-mono">
                  <span className="font-bold text-white text-sm">{n.notificationNumber}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                    {n.status}
                  </span>
                </div>
                <div className="text-slate-300">{n.publicationEvidence}</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Authority: {n.authority} &bull; Issue Date: {n.issueDate} &bull; Affected Parcels: {n.affectedParcelsCount}
                </div>
                <div className="pt-2 flex items-center gap-2">
                  <a
                    href={n.gazetteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold rounded flex items-center gap-1 font-mono text-[11px]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Gazette PDF [DEMO]
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: OBJECTIONS */}
      {activeSubTab === 'objections' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-indigo-400" />
              Section 20D / Section 15 Landowner Objections Register
            </h3>
            <span className="text-xs text-slate-400 font-mono">5 Total Objections</span>
          </div>

          <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950">
            {NH48_OBJECTIONS.map((o) => (
              <div key={o.id} className="p-4 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <div className="font-bold text-white text-sm flex items-center gap-2">
                    <span>{o.applicant}</span>
                    <span className="text-slate-500 font-mono text-[10px]">({o.parcelId})</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-mono text-[10px] font-bold border border-purple-800">
                    {o.status}
                  </span>
                </div>
                <div className="text-slate-300">Category: <strong>{o.category}</strong></div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Filed: {o.submittedAt.split('T')[0]} &bull; Personal Hearing Scheduled: {o.hearingDate ? o.hearingDate.split('T')[0] : 'N/A'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 8: HEARINGS */}
      {activeSubTab === 'hearings' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Statutory Quasi-Judicial Personal Hearings
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {NH48_HEARINGS.map((h) => (
              <div key={h.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-center font-mono">
                  <span className="font-bold text-white text-sm">{h.hearingDate.split('T')[0]}</span>
                  <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800 font-bold text-[10px]">
                    {h.outcome}
                  </span>
                </div>
                <div className="text-slate-300">Venue: <strong>{h.venue}</strong></div>
                <div className="text-[11px] text-slate-400">Presiding Officer: <strong>{h.presidingOfficer}</strong> ({h.presidingRole})</div>
                <p className="text-[11px] text-slate-400 italic bg-slate-900/60 p-2.5 rounded border border-slate-800">
                  “{h.minutesOfHearing}”
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 9: AWARDS */}
      {activeSubTab === 'awards' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <Gavel className="w-4 h-4 text-indigo-400" />
            Collector Award Statement (Section 20F / Section 30)
          </h3>
          <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950">
            {NH48_AWARDS.map((a) => (
              <div key={a.id} className="p-4 space-y-2 text-xs">
                <div className="flex justify-between items-center font-mono">
                  <span className="font-bold text-white text-sm">{a.awardNumber}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold text-[10px]">
                    {a.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-400 font-mono">
                  <div>Pattadar: <strong className="text-slate-200">{a.ownerName}</strong></div>
                  <div>Land Valuation: <strong className="text-slate-200">₹{(a.landValuationRupees / 100000).toFixed(2)}L</strong></div>
                  <div>100% Solatium: <strong className="text-slate-200">₹{(a.solatiumRupees / 100000).toFixed(2)}L</strong></div>
                  <div>Total Award: <strong className="text-emerald-400 font-bold">₹{(a.totalAwardAmountRupees / 100000).toFixed(2)}L</strong></div>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Approved By: {a.approvedBy} &bull; Date: {a.awardDate}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 10: COMPENSATION */}
      {activeSubTab === 'compensation' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-sky-400" />
                PFMS Treasury Direct Bank Transfer (DBT) Ledger
              </h3>
              <p className="text-xs text-slate-400">3 failed disbursements flagged for immediate IFSC re-KYC camp</p>
            </div>
            <span className="px-2.5 py-1 rounded bg-slate-800 font-mono text-xs text-slate-300">
              Total Disbursed: ₹26.20 Cr
            </span>
          </div>

          <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950">
            {NH48_COMPENSATIONS.slice(0, 6).map((c) => (
              <div key={c.id} className="p-4 space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <div className="font-bold text-white text-sm">
                    {c.ownerName} <span className="font-mono text-slate-500 text-xs font-normal">({c.parcelId})</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                    c.status === 'COMPLETED'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-red-950 text-red-300 border border-red-800'
                  }`}>
                    {c.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Assessed: ₹{(c.assessedAmount / 100000).toFixed(2)} Lakhs &bull; DBT Ref: {c.dbtTxnId || 'PENDING_RETRY'}
                </div>
                {c.failureReason && (
                  <div className="text-[11px] text-red-400 font-mono bg-red-950/40 p-2 rounded border border-red-900/60">
                    ❌ {c.failureReason}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 11: R&R */}
      {activeSubTab === 'rr' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <Home className="w-4 h-4 text-purple-400" />
            Rehabilitation & Resettlement (R&R) Family Entitlements
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {NH48_RR_RECORDS.map((r) => (
              <div key={r.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white text-sm">{r.headOfFamily}</span>
                  <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-mono text-[10px] font-bold border border-purple-800">
                    {r.status}
                  </span>
                </div>
                <div className="text-slate-300">Type: <strong>{r.displacementType} Displacement</strong></div>
                <div className="text-[11px] text-slate-400">
                  Colony Plot: {r.entitlements.colonyLocation || 'N/A'} ({r.entitlements.plotNumber || 'Grant Mode'})
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Subsistence Grant: ₹{r.entitlements.subsistenceGrantAmount} &bull; Annuity: {r.entitlements.jobOrAnnuity}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 12: POSSESSION */}
      {activeSubTab === 'possession' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-400" />
                Physical Possession & Panchnama Takeover Evidence
              </h3>
              <p className="text-xs text-slate-400">8 parcels verified on site with DGPS corner coordinates and field photos</p>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-bold">19.4 / 142.8 Acres Taken</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {NH48_POSSESSIONS.map((pos) => (
              <div key={pos.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="aspect-video rounded-lg overflow-hidden bg-slate-900 border border-slate-800 relative">
                  <img
                    src={pos.photos[0]?.url}
                    alt="Possession"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 font-mono text-[9px] text-amber-300 font-bold">
                    DEMO GPS
                  </span>
                </div>
                <div className="font-bold text-white text-sm font-mono">{pos.parcelId}</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  GPS: {pos.latitude}, {pos.longitude}
                </div>
                <p className="text-[10px] text-slate-400 line-clamp-2">{pos.remarks}</p>
                <div className="text-[9px] text-emerald-400 font-mono font-bold">
                  Verified by: {pos.verifiedBy}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 13: DOCUMENTS */}
      {activeSubTab === 'documents' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            Statutory Document Vault (4-Tier Data Classification)
          </h3>
          <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950 text-xs">
            {[
              { name: 'DPR_Highway_Corridor_Alignment_NH48.pdf', type: 'DPR', class: 'INTERNAL' },
              { name: 'Gazette_Notification_SO1842E_Section20A.pdf', type: 'Gazette', class: 'PUBLIC' },
              { name: 'Encumbrance_Certificate_13Years_Guntur.pdf', type: 'SRO EC', class: 'INTERNAL' },
              { name: 'Joint_Valuation_Statement_Revenue_PWD.pdf', type: 'Valuation', class: 'RESTRICTED' },
              { name: 'Collector_Award_Order_20F_001.pdf', type: 'Award', class: 'PUBLIC' },
              { name: 'PFMS_Bank_Disbursement_Scroll_Aug2026.pdf', type: 'Treasury', class: 'SENSITIVE' },
            ].map((d, i) => (
              <div key={i} className="p-3.5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <div>
                    <div className="font-bold text-white font-mono">{d.name}</div>
                    <div className="text-[10px] text-slate-500">Category: {d.type}</div>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  d.class === 'PUBLIC'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : d.class === 'SENSITIVE'
                    ? 'bg-red-950 text-red-300 border border-red-800'
                    : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                }`}>
                  {d.class}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 14: DISPUTES */}
      {activeSubTab === 'disputes' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <Scale className="w-4 h-4 text-red-400" />
            Judicial Court Disputes & High Court Stay Orders
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {NH48_COURT_CASES.map((cc) => (
              <div key={cc.id} className="bg-slate-950 p-4 rounded-xl border border-red-900/60 space-y-2">
                <div className="flex justify-between items-center font-mono">
                  <span className="font-bold text-red-300 text-sm">{cc.caseNumber}</span>
                  <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 text-[10px] font-bold">
                    {cc.status}
                  </span>
                </div>
                <div className="text-slate-300">{cc.court}</div>
                <div className="text-[11px] text-slate-400">
                  Petitioner: <strong>{cc.parties.petitioner}</strong> &bull; Respondent: <strong>{cc.parties.respondent}</strong>
                </div>
                <p className="text-[11px] text-amber-300 font-mono bg-slate-900 p-2.5 rounded border border-slate-800">
                  {cc.stayOrderDetails}
                </p>
                <div className="text-[10px] text-slate-500 font-mono pt-1">
                  Filed: {cc.filedDate} &bull; Next Hearing: {cc.nextHearingDate}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 15: FIELD EVIDENCE */}
      {activeSubTab === 'fieldevidence' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <Radio className="w-4 h-4 text-indigo-400" />
            Mobile Field PWA & Offline DGPS Evidence Synchronizations
          </h3>
          <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950 text-xs">
            {NH48_FIELD_EVIDENCE.map((fe) => (
              <div key={fe.evidenceId} className="p-4 space-y-2">
                <div className="flex justify-between items-center font-mono">
                  <span className="font-bold text-white text-sm">{fe.evidenceId} ({fe.parcelId})</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                    {fe.syncStatus}
                  </span>
                </div>
                <div className="text-slate-300">{fe.observation}</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Surveyor: {fe.capturedBy} ({fe.officerRole}) &bull; Device: {fe.deviceId} &bull; Accuracy: ±{fe.location.accuracyMeters}m
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 16: AI */}
      {activeSubTab === 'ai' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-amber-400" />
                AI Risk Prediction & Delay Explanations
              </h3>
              <p className="text-xs text-slate-400">Risk Score: <strong>82/100 (CRITICAL)</strong> &bull; +47 Days Predicted Delay</p>
            </div>
            <span className="text-xs text-amber-400 font-mono font-bold">
              Accuracy: 91.2% &bull; MAE: 4.8 Days
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Explainable Recommendations Derived from Live Blockers
            </h4>
            {aiRecs.map((rec) => (
              <div key={rec.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-amber-300 text-sm">{rec.recommendation}</span>
                  <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800">
                    {rec.priority}
                  </span>
                </div>
                <p className="text-slate-300">{rec.reason}</p>
                <div className="text-[11px] text-slate-500 font-mono">
                  Evidence: {rec.evidence} &bull; Responsible: <strong>{rec.responsibleRole}</strong>
                </div>
                <div className="text-[11px] text-emerald-400 font-mono font-bold pt-1">
                  Expected Impact: {rec.expectedImpact}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 17: TIMELINE */}
      {activeSubTab === 'timeline' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            Persisted Acquisition Lifecycle Timeline
          </h3>
          <div className="space-y-4 text-xs">
            {[
              { date: '10 Jan 2026', title: 'Project Proposal Approved', actor: 'NHAI Implementing Agency', type: 'PROJECT_INITIATED' },
              { date: '28 Jan 2026', title: '60 Parcels Demarcated & Identified', actor: 'Revenue Officer Guntur', type: 'PARCEL_VERIFIED' },
              { date: '15 May 2026', title: 'Section 20A Preliminary Gazette Issued', actor: 'District Collector Guntur', type: 'NOTIFICATION_ISSUED' },
              { date: '20 Jul 2026', title: '5 Citizen Objections Cataloged under Sec 20D', actor: 'LAO Guntur Sector', type: 'OBJECTION_FILED' },
              { date: '01 Aug 2026', title: 'Tranche 1 Award Declared (p-nh48-0053)', actor: 'District Collector Guntur', type: 'AWARD_DECLARED' },
              { date: '05 Aug 2026', title: '₹1.00 Cr PFMS Compensation DBT Credited', actor: 'Finance / Treasury Officer', type: 'PAYMENT_COMPLETED' },
              { date: '15 Aug 2026', title: 'Physical Possession Captured with DGPS (8 Parcels)', actor: 'Field Surveyor & Revenue Inspector', type: 'POSSESSION_CAPTURED' },
            ].map((ev, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className="font-mono text-slate-500 text-[11px] w-24 pt-0.5 shrink-0">{ev.date}</span>
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0"></div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex-1">
                  <div className="font-bold text-white text-sm">{ev.title}</div>
                  <div className="text-[10px] text-slate-400 font-mono">Actor: {ev.actor}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 18: AUDIT */}
      {activeSubTab === 'audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="font-bold text-white uppercase text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Immutable Chained Audit Trail (Cryptographic SHA-256 Hashes)
          </h3>
          <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950 text-xs">
            {[
              { id: 'LOG-001', time: '10 Jan 2026 10:00 IST', actor: 'PD NHAI', event: 'PROJECT_PROPOSAL_SUBMITTED', hash: 'sha256-a19b48c3f20d881b' },
              { id: 'LOG-002', time: '15 May 2026 12:30 IST', actor: 'Collector Guntur', event: 'GAZETTE_SEC20A_PUBLISHED', hash: 'sha256-c4819d02e881b99a' },
              { id: 'LOG-003', time: '04 Aug 2026 11:30 IST', actor: 'High Court Registry', event: 'STAY_ORDER_REGISTERED', hash: 'sha256-f8819a00b21c4488' },
              { id: 'LOG-004', time: '15 Aug 2026 14:00 IST', actor: 'Revenue Inspector', event: 'POSSESSION_PANCHNAMA_SIGNED', hash: 'sha256-d419b84c311a992e' },
            ].map((log) => (
              <div key={log.id} className="p-3 flex justify-between items-center font-mono">
                <div>
                  <div className="text-white font-bold">{log.event}</div>
                  <div className="text-[10px] text-slate-400">{log.time} &bull; {log.actor}</div>
                </div>
                <span className="text-[10px] text-indigo-400 font-bold bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800">
                  {log.hash}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BLOCKER DIAGNOSTICS DRAWER */}
      {showBlockerDrawer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-end">
          <div className="w-full max-w-xl bg-slate-900 border-l border-slate-800 h-full p-6 overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-black text-red-400 uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                Active Stage Blockers ({blockers.length})
              </h3>
              <button
                onClick={() => setShowBlockerDrawer(false)}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {blockers.map((b) => (
                <div key={b.blockerId} className="bg-slate-950 p-4 rounded-xl border border-red-900/60 space-y-2">
                  <div className="flex justify-between items-center font-mono">
                    <span className="font-bold text-red-300">{b.stage} BLOCKER</span>
                    <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 font-bold text-[10px]">
                      {b.severity}
                    </span>
                  </div>
                  <p className="text-slate-300">{b.reason}</p>
                  <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-amber-300 text-[11px]">
                    <strong>Required Action:</strong> {b.requiredAction}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono flex justify-between pt-1">
                    <span>Owner: {b.ownerRole}</span>
                    <span>Created: {b.createdAt.split('T')[0]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* READINESS EXPLANATION MODAL */}
      {showWhyDrawer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Readiness Score Calculation Formula
              </h3>
              <button
                onClick={() => setShowWhyDrawer(false)}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-4 rounded-xl border border-slate-800">
              {readiness.formulaExplanation}
            </p>
            <div className="text-right">
              <button
                onClick={() => setShowWhyDrawer(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg"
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
