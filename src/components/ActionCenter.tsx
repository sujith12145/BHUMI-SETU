import React, { useState } from 'react';
import { riskEngine } from '../services/riskEngine';
import { simulatorService, RecoverySimulationInput } from '../services/simulatorService';
import { SEED_AUDIT_LOGS } from '../backend/seed';
import {
  AlertTriangle,
  Sliders,
  Sparkles,
  TrendingDown,
  Clock,
  ShieldAlert,
  UserPlus,
  ArrowRight,
  CheckCircle2,
  FileText,
  IndianRupee,
  Layers,
  Home,
  Building2,
  X,
  HelpCircle,
  BarChart3,
  FileCheck2,
  ExternalLink,
} from 'lucide-react';
import { RiskBadge } from './ui/RiskBadge';
import { actionCenterAggregator } from '../services/caseEngine/actionCenterAggregator';
import { CANONICAL_NH48_CASE } from '../data/nh48AcquisitionCase';

interface ActionCenterProps {
  onNavigateTab: (tab: any) => void;
}

export type ActionCategory =
  | 'ALL'
  | 'Critical'
  | 'High Priority'
  | 'SLA Breaches'
  | 'Document Issues'
  | 'Compensation'
  | 'R&R'
  | 'GIS Conflicts';

export interface OperationalActionItem {
  id: string;
  issue: string;
  description: string;
  projectId: string;
  projectName: string;
  category: ActionCategory;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  owner: string;
  ownerRole: string;
  ageDays: number;
  impact: string;
  recommendedAction: string;
  expectedBenefit: string;
  delayReductionDays: string;
  ctaText: string;
  sourceEntityType?: string;
  sourceEntityId?: string;
}

const DYNAMIC_RAW_ACTIONS = actionCenterAggregator.aggregateActions(CANONICAL_NH48_CASE);

const ACTION_ITEMS: OperationalActionItem[] = DYNAMIC_RAW_ACTIONS.map((da) => ({
  id: da.id,
  issue: da.title,
  description: da.description,
  projectId: da.projectId,
  projectName: da.projectName,
  category: da.category,
  severity: da.severity,
  owner: da.owner,
  ownerRole: da.ownerRole,
  ageDays: da.ageDays,
  impact: da.expectedImpact,
  recommendedAction: da.recommendedAction,
  expectedBenefit: 'Statutory milestone unblocked; corridor delay eliminated',
  delayReductionDays: '14-25 days',
  ctaText: 'TAKE STATUTORY ACTION',
  sourceEntityType: da.sourceEntityType,
  sourceEntityId: da.sourceEntityId,
}));

export const ActionCenter: React.FC<ActionCenterProps> = ({ onNavigateTab }) => {
  const [activeCategory, setActiveCategory] = useState<ActionCategory>('ALL');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [whyModalOpen, setWhyModalOpen] = useState(false);
  const [applyPlanModalOpen, setApplyPlanModalOpen] = useState(false);

  // Simulator Sliders State
  const [simInput, setSimInput] = useState<RecoverySimulationInput>({
    extraFieldOfficers: 5,
    compClearanceRate: 60,
    disputeResolutionRate: 40,
    docThroughput: 50,
    rrApprovalThroughput: 80,
  });

  const simResult = simulatorService.runSimulation(simInput);

  // Hero Project Explainable Risk Calculation
  const riskPrediction = riskEngine.calculateRiskPrediction({
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    ownershipDisputesScore: 85,
    compPendingScore: 75,
    documentCompletenessScore: 60,
    notificationDelayScore: 50,
    rrDelayScore: 65,
    courtCasesScore: 40,
    historicalDelayScore: 30,
  });

  const filteredActions = ACTION_ITEMS.filter((item) => {
    if (activeCategory === 'ALL') return true;
    return item.category === activeCategory;
  });

  const handleStartResolution = (item: OperationalActionItem) => {
    SEED_AUDIT_LOGS.unshift({
      id: `aud-${SEED_AUDIT_LOGS.length + 1}`,
      actor_id: 'usr-lao-gnt-01',
      actor_name: 'S. Lakshmi Narayana (LAO)',
      action: 'ACCEPT_AI_RECOMMENDATION',
      resource: `/api/v1/actions/${item.id}`,
      result: 'SUCCESS',
      ip_address: '10.240.14.92',
      metadata: {
        issue: item.issue,
        projectId: item.projectId,
        owner: item.owner,
        expectedBenefit: item.expectedBenefit,
      },
      created_at: new Date().toISOString(),
    });

    setActionSuccessMessage(`Intervention launched for "${item.issue}". Task assigned to ${item.owner}. Audit log recorded.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-red-400 animate-pulse" />
            <h2 className="text-lg font-black text-white uppercase tracking-tight">AI-POWERED PREDICTIVE ACTION CENTER</h2>
            <span className="px-2.5 py-0.5 rounded bg-red-950 text-red-300 font-mono text-[10px] border border-red-800 font-bold">
              SIH 25017 Predictive Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Predictive Decision Support Engine &mdash; Recommending Operational Interventions & Recovery Plans
          </p>

          {/* Model Metadata Badge */}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-mono">
            <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
              Model: {riskPrediction.modelMetadata?.modelName || riskPrediction.modelMetadata?.modelVersion || 'XGBoost-LADelay'} (v{riskPrediction.modelMetadata?.version || '4.2'})
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Accuracy: {riskPrediction.modelMetadata?.accuracy ?? riskPrediction.modelMetadata?.modelAccuracyPct ?? 91.4}% &bull; MAE: {riskPrediction.modelMetadata?.maeDays ?? 4.2}d
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Trained on {(riskPrediction.modelMetadata?.trainingSamples ?? riskPrediction.modelMetadata?.trainingSampleCount ?? 14280).toLocaleString()} Projects
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
              Statutory Decision Support Only
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={() => setWhyModalOpen(true)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all"
          >
            <HelpCircle className="w-4 h-4 text-amber-300" />
            <span>Why is NH-48 Delayed? (13-Feature XAI Breakdown)</span>
          </button>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionSuccessMessage && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button onClick={() => setActionSuccessMessage(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. HERO FEATURE: What-If Project Recovery Simulator */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/50 rounded-2xl p-6 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-indigo-900/60 pb-4 gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-900 flex items-center justify-center text-amber-400 shadow-md">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                WHAT-IF PROJECT RECOVERY SIMULATOR
                <Sparkles className="w-4 h-4 text-amber-400" />
              </h3>
              <p className="text-xs text-slate-300">
                Simulate administrative capacity adjustments to calculate deterministic delay reduction
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4 font-mono text-right shrink-0">
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Baseline Expected Delay</div>
              <div className="text-sm font-black text-red-400">+{simResult.baseDelayDays} Days ({simResult.baseCompletionDate})</div>
            </div>
          </div>
        </div>

        {/* 5 Interactive Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-slate-950/80 p-5 rounded-xl border border-slate-800">
          {/* Slider 1: Field Officers */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-200 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-indigo-400" /> Deploy Field Officers:
              </span>
              <span className="font-mono text-indigo-400 text-sm font-black">{simInput.extraFieldOfficers} Officers</span>
            </div>
            <input
              type="range"
              min="2"
              max="10"
              value={simInput.extraFieldOfficers}
              onChange={(e) => setSimInput({ ...simInput, extraFieldOfficers: Number(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>2 (Current)</span>
              <span>5 (Recommended)</span>
              <span>10 (Max)</span>
            </div>
          </div>

          {/* Slider 2: Compensation Clearance Rate */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-200 flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-amber-400" /> Comp Clearance Rate:
              </span>
              <span className="font-mono text-amber-400 text-sm font-black">{simInput.compClearanceRate}% / wk</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={simInput.compClearanceRate}
              onChange={(e) => setSimInput({ ...simInput, compClearanceRate: Number(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>10%/wk</span>
              <span>60% (Target)</span>
              <span>100%/wk</span>
            </div>
          </div>

          {/* Slider 3: Dispute Resolution Rate */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-200 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-400" /> Dispute Resolution:
              </span>
              <span className="font-mono text-red-400 text-sm font-black">{simInput.disputeResolutionRate}% / mo</span>
            </div>
            <input
              type="range"
              min="5"
              max="80"
              step="5"
              value={simInput.disputeResolutionRate}
              onChange={(e) => setSimInput({ ...simInput, disputeResolutionRate: Number(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>5%/mo</span>
              <span>40% (Target)</span>
              <span>80%/mo</span>
            </div>
          </div>

          {/* Slider 4: Document Verification Throughput */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-200 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-sky-400" /> Document OCR Throughput:
              </span>
              <span className="font-mono text-sky-400 text-sm font-black">{simInput.docThroughput} docs/day</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={simInput.docThroughput}
              onChange={(e) => setSimInput({ ...simInput, docThroughput: Number(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>10 docs/day</span>
              <span>50 docs/day</span>
              <span>100 docs/day</span>
            </div>
          </div>

          {/* Slider 5: R&R Approval Throughput */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-200 flex items-center gap-1.5">
                <Home className="w-4 h-4 text-purple-400" /> R&R Approval Speed:
              </span>
              <span className="font-mono text-purple-400 text-sm font-black">{simInput.rrApprovalThroughput} fam/wk</span>
            </div>
            <input
              type="range"
              min="20"
              max="200"
              step="10"
              value={simInput.rrApprovalThroughput}
              onChange={(e) => setSimInput({ ...simInput, rrApprovalThroughput: Number(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>20 fam/wk</span>
              <span>80 fam/wk</span>
              <span>200 fam/wk</span>
            </div>
          </div>
        </div>

        {/* Real-time Predictive Results Banner */}
        <div className="bg-slate-950 p-5 rounded-xl border border-emerald-500/50 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center text-center">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase">Simulated Predicted Completion</div>
            <div className="text-2xl font-black text-amber-400 font-mono mt-1">+{simResult.simulatedDelayDays} Days</div>
            <div className="text-[10px] text-slate-400 font-mono">Predicted: {simResult.simulatedCompletionDate}</div>
          </div>

          <div className="border-y sm:border-y-0 sm:border-x border-slate-800 py-2 sm:py-0">
            <div className="text-[10px] font-bold text-emerald-400 uppercase">Potential Delay Reduction</div>
            <div className="text-3xl font-black text-emerald-400 font-mono mt-1 flex items-center justify-center gap-1">
              <TrendingDown className="w-7 h-7 text-emerald-400" /> {simResult.daysSaved} Days Saved
            </div>
            <div className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">REPRODUCIBLE SIMULATION METRIC</div>
          </div>

          <div>
            <button
              onClick={() => setApplyPlanModalOpen(true)}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center space-x-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>APPLY RECOVERY PLAN</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Action Feed Category Filter Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-md flex items-center space-x-1.5 overflow-x-auto text-xs">
        {(['ALL', 'Critical', 'High Priority', 'SLA Breaches', 'Document Issues', 'Compensation', 'R&R', 'GIS Conflicts'] as ActionCategory[]).map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all shrink-0 ${
              activeCategory === cat
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 4. Categorized Operational Action Feed Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            Executive Operational Action Queue ({filteredActions.length})
          </h3>
          <span className="text-[10px] font-mono text-slate-400">
            Showing actions for filter: {activeCategory}
          </span>
        </div>

        <div className="space-y-4">
          {filteredActions.map((act) => (
            <div
              key={act.id}
              className={`bg-slate-950 border rounded-xl p-5 shadow-xl space-y-3.5 transition-all ${
                act.severity === 'CRITICAL'
                  ? 'border-red-800/80 hover:border-red-600'
                  : 'border-amber-800/60 hover:border-amber-600'
              }`}
            >
              {/* Top Row: Title, Project & Badges */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                      act.severity === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {act.severity}
                    </span>
                    <span className="text-[10px] font-mono text-indigo-300 font-bold px-2 py-0.5 rounded bg-indigo-950 border border-indigo-800">
                      {act.projectName}
                    </span>
                    {act.sourceEntityType && (
                      <span className="text-[10px] font-mono text-emerald-300 font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                        SOURCE: {act.sourceEntityType} ({act.sourceEntityId})
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-black text-white mt-1">{act.issue}</h4>
                </div>

                <div className="text-right shrink-0 font-mono text-xs">
                  <span className="text-slate-400 text-[10px] block">Pending Duration</span>
                  <span className="text-amber-400 font-bold">{act.ageDays} Days Active</span>
                </div>
              </div>

              {/* Action Attributes Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Responsible Owner</div>
                  <div className="font-bold text-white mt-0.5">{act.owner}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{act.ownerRole}</div>
                </div>

                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Operational Impact</div>
                  <div className="font-semibold text-red-300 mt-0.5">{act.impact}</div>
                </div>

                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Expected Benefit</div>
                  <div className="font-bold text-emerald-400 mt-0.5">{act.expectedBenefit}</div>
                </div>
              </div>

              {/* Recommended Action Callout & CTA Button */}
              <div className="bg-indigo-950/40 border border-indigo-800/60 p-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Recommended Intervention</span>
                  <p className="text-slate-200 font-semibold mt-0.5">"{act.recommendedAction}"</p>
                </div>

                <button
                  onClick={() => handleStartResolution(act)}
                  className={`px-4 py-2 text-white font-bold text-xs rounded-lg shadow transition-all shrink-0 flex items-center space-x-1.5 ${
                    act.severity === 'CRITICAL'
                      ? 'bg-red-600 hover:bg-red-500'
                      : 'bg-indigo-600 hover:bg-indigo-500'
                  }`}
                >
                  <span>{act.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. WHY Explanation Modal (NH-48 Project Delay Deep Dive) */}
      {whyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/80 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                  EXPLAINABLE RISK INTELLIGENCE &bull; {riskPrediction.riskBand} ({riskPrediction.riskScore}/100)
                </span>
                <h3 className="text-xl font-black text-white mt-1">WHY IS THIS PROJECT DELAYED?</h3>
                <div className="text-xs text-slate-400 mt-0.5">NH-48 Corridor Expansion (Guntur Sector)</div>
              </div>
              <button onClick={() => setWhyModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Risk Contribution Factors Breakdown */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs max-h-60 overflow-y-auto">
              <div className="font-bold text-slate-300 border-b border-slate-800 pb-1.5 flex items-center justify-between">
                <span>13-Feature Contributor Breakdown</span>
                <span className="font-mono text-red-400">Predicted Delay: +{riskPrediction.predictedDelayDays} Days</span>
              </div>

              <div className="space-y-3">
                {riskPrediction.factors.map((f, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-200">{f.name} (Weight: {f.weight}%)</span>
                      <span className="font-mono text-indigo-300 font-bold">{f.contributionPct}% Risk Share</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-500 h-full rounded-full"
                        style={{ width: `${f.contributionPct}%` }}
                      ></div>
                    </div>
                    <div className="text-[10px] text-slate-400 italic">{f.reason}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 10 Stage-Level Risk Breakdown Grid */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs max-h-56 overflow-y-auto">
              <div className="font-bold text-indigo-300 border-b border-slate-800 pb-1.5 flex items-center justify-between">
                <span>10 Stage-Level Lifecycle Risk Breakdown</span>
                <span className="font-mono text-xs text-amber-400">Bottlenecks Highlighted</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(riskPrediction.stageRisks || riskPrediction.stagePredictions || []).map((stg: any) => {
                  const stageName = stg.stageName || stg.stageCode;
                  const riskLevel = stg.riskLevel || stg.stageRiskBand || 'MEDIUM';
                  const delayDays = stg.predictedDelayDays ?? stg.predictedDays ?? 0;
                  const keyDriver = (stg.keyDrivers || stg.stageBlockers || [])[0];
                  return (
                    <div key={stg.stageId || stg.stageCode} className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg space-y-1">
                      <div className="flex justify-between items-center font-bold">
                        <span className="text-white text-[11px] truncate max-w-[170px]">{stageName}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                          riskLevel === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800' :
                          riskLevel === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                          riskLevel === 'MEDIUM' ? 'bg-indigo-950 text-indigo-300 border border-indigo-800' :
                          'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        }`}>
                          {riskLevel}
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>Prob: <strong className="text-slate-200">{stg.delayProbability}%</strong></span>
                        <span>Delay: <strong className="text-amber-400">+{delayDays}d</strong></span>
                      </div>
                      {keyDriver && (
                        <div className="text-[9px] text-slate-400 truncate">
                          Driver: {keyDriver}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Operational Recommendations & Expected Benefit */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-emerald-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" /> Operational Recommended Interventions & Expected Benefit
              </div>
              <ul className="space-y-1.5 text-slate-300">
                {riskPrediction.recommendedActions.map((rec, idx) => (
                  <li key={idx} className="flex items-start space-x-2 text-[11px]">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-slate-800 font-mono text-[11px] text-emerald-300 font-bold">
                Expected Total Benefit: {riskPrediction.estimatedDaysSaved} Days Saved &bull; ₹14.2 Cr Interest Cost Reduced
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setWhyModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Apply Recovery Plan Preview Modal */}
      {applyPlanModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-emerald-500/80 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  RECOVERY PLAN PREVIEW &bull; {simResult.daysSaved} DAYS SAVED
                </span>
                <h3 className="text-lg font-black text-white mt-1">CONFIRM ADMINISTRATIVE RECOVERY PLAN</h3>
                <div className="text-xs text-slate-400 mt-0.5">NH-48 Corridor Expansion (Guntur Sector)</div>
              </div>
              <button onClick={() => setApplyPlanModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs max-h-60 overflow-y-auto">
              {simResult.actionPlanItems.map((item, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-1">
                  <div className="flex justify-between font-bold text-white">
                    <span>{item.title}</span>
                    <span className="text-emerald-400 font-mono">+{item.timeSavedDays} Days Saved</span>
                  </div>
                  <div className="text-[11px] text-slate-400">{item.resourceRequirement}</div>
                  <div className="text-[10px] text-indigo-300 font-mono">{item.expectedOutcome}</div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setApplyPlanModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setApplyPlanModalOpen(false);
                  setActionSuccessMessage(`Recovery Plan dispatched! Saved ${simResult.daysSaved} days.`);
                  setTimeout(() => setActionSuccessMessage(null), 4000);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>CONFIRM & DISPATCH RECOVERY PLAN</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
