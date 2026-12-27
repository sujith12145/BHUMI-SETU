import React, { useState } from 'react';
import {
  BrainCircuit,
  AlertTriangle,
  TrendingDown,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
  CheckCircle2,
  FileText,
  IndianRupee,
  Building2,
  X,
  Sliders,
  ShieldCheck,
  Filter,
  BarChart3,
  MapPin,
  ExternalLink,
  Info,
  RefreshCw,
  GitBranch,
  Download,
  Database,
  Cpu,
  RotateCcw,
  CheckSquare,
  Zap,
} from 'lucide-react';
import { PROJECTS_DATA, PARCELS_DATA } from '../data/mockData';
import { exportMlDatasetToCsv } from '../data/seedData/syntheticMlDatasetGenerator';
import { projectDelayRiskModel, ProjectDelayPredictionOutput, ShapAttribution } from '../services/ai/projectDelayRiskModel';
import { parcelRiskModel } from '../services/ai/parcelRiskModel';
import { districtPerformanceModel } from '../services/ai/districtPerformanceModel';
import { featureStoreService, FeatureRecord, EntityType } from '../services/ai/featureStoreService';
import { policySimulatorService, PolicyLeverConfig, SimulationResult, BottleneckAnalysis, PolicyRecommendation } from '../services/ai/policySimulatorService';
import { modelRegistryService, RegisteredModel } from '../services/ai/modelRegistryService';
import { StatusBadge } from './ui/StatusBadge';
import { RiskBadge } from './ui/RiskBadge';
import { ProgressBar } from './ui/ProgressBar';

interface AIRiskCenterProps {
  onNavigateTab: (tab: any) => void;
  onSelectProject: (projectId: string) => void;
}

export type AIRiskTab = 'OVERVIEW' | 'FEATURE_STORE' | 'SIMULATOR' | 'MODEL_REGISTRY';

export const AIRiskCenter: React.FC<AIRiskCenterProps> = ({ onNavigateTab, onSelectProject }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('proj-nh48');
  const [activeTab, setActiveTab] = useState<AIRiskTab>('OVERVIEW');
  const [showExplainDrawer, setShowExplainDrawer] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Feature Store Filter State
  const [featureEntityFilter, setFeatureEntityFilter] = useState<EntityType | 'ALL'>('ALL');

  // Policy Simulator Lever States
  const [levers, setLevers] = useState<PolicyLeverConfig>({
    compensationStaffIncreasePct: 20,
    automateDocVerification: true,
    expediteDisputeResolution: true,
    rrBudgetIncreasePct: 25,
  });

  // Model Registry States
  const [models, setModels] = useState<RegisteredModel[]>(modelRegistryService.getAllModels());
  const [selectedModelId, setSelectedModelId] = useState<string>('mod-01');

  // Calculate prediction for selected project using ProjectDelayRiskModel (Strict 7 Weights)
  const prediction: ProjectDelayPredictionOutput = projectDelayRiskModel.predictProjectDelay({
    projectId: selectedProjectId,
    projectName: PROJECTS_DATA.find((p) => p.id === selectedProjectId)?.name || 'NH-48 Corridor Expansion',
    objectionCount: 18,
    activeLitigationCount: 6,
    compensationPendingPct: 72,
    rrIncompletePct: 62,
    documentGapsCount: 14,
    slaBreachesCount: 8,
    parcelUnverifiedPct: 38,
  });

  // Feature Store Data
  const featuresList: FeatureRecord[] = featureStoreService.getAllFeatures().filter((f) => {
    if (featureEntityFilter === 'ALL') return true;
    return f.entity_type === featureEntityFilter;
  });

  // Policy Simulator & Bottlenecks Data
  const simulationResults: SimulationResult[] = policySimulatorService.runWhatIfSimulation(
    prediction.riskScore,
    prediction.predictedDelayDays,
    levers
  );
  const bottleneckData: BottleneckAnalysis = policySimulatorService.getBottleneckAnalysis();
  const policyRecommendations: PolicyRecommendation[] = policySimulatorService.generatePolicyRecommendations();

  // Model Registry Selected Model
  const currentModel = models.find((m) => m.id === selectedModelId) || models[0];

  const handleRollbackModel = (modelId: string) => {
    const rolled = modelRegistryService.rollbackToModel(modelId);
    if (rolled) {
      setModels([...modelRegistryService.getAllModels()]);
      setToastMsg(`MODEL ROLLEDBACK: Active production model set to ${rolled.modelName} (${rolled.version}).`);
      setTimeout(() => setToastMsg(null), 4000);
    }
  };

  const handleTriggerRetrain = (modelId: string) => {
    const result = modelRegistryService.triggerRetraining(modelId);
    if (result.success) {
      setModels([...modelRegistryService.getAllModels()]);
      setToastMsg(`RETRAINING COMPLETE: Retrained on ${result.samplesUsed} samples. New version ${result.newVersion} published.`);
      setTimeout(() => setToastMsg(null), 4000);
    }
  };

  const handleToggleAbTest = (modelId: string) => {
    const active = modelRegistryService.toggleAbTest(modelId);
    setModels([...modelRegistryService.getAllModels()]);
    setToastMsg(`A/B TEST TOGGLED: ${modelId} A/B traffic split is now ${active ? 'ACTIVE (50/50 Split)' : 'DISABLED'}.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  return (
    <div className="space-y-6 font-sans pb-12">
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <BrainCircuit className="w-6 h-6 text-amber-400" />
            <h1 className="text-xl font-black text-white uppercase tracking-tight">
              ADVANCED PREDICTIVE ANALYTICS ENGINE
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Feature Store &bull; 7-Factor Weighted Delay Models &bull; SHAP Explainability &bull; What-If Policy Simulator &bull; MLOps Model Registry
          </p>
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-[10px] bg-amber-950 text-amber-300 font-mono font-bold px-3 py-1 rounded border border-amber-800 flex items-center gap-1.5 shadow">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            ML ENGINE ACTIVE (SHAP v2.0)
          </span>
        </div>
      </div>

      {/* Toast Alert */}
      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'OVERVIEW', label: '1. Risk Scoring & SHAP Explainability', icon: BrainCircuit },
          { id: 'FEATURE_STORE', label: '2. Feature Store Browser', icon: Database },
          { id: 'SIMULATOR', label: '3. What-If Policy Simulator', icon: Sliders },
          { id: 'MODEL_REGISTRY', label: '4. Model Registry & MLOps', icon: Cpu },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as AIRiskTab)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-amber-500 text-slate-950 shadow font-black'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: RISK SCORING & SHAP EXPLAINABILITY */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Main Selected Project Risk Overview Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-800 pb-3 gap-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-xs font-bold border border-indigo-800">
                    {prediction.projectId.toUpperCase()}
                  </span>
                  <h2 className="text-lg font-black text-white">{prediction.projectName}</h2>
                  <RiskBadge risk={prediction.riskCategory as any} score={prediction.riskScore} />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Confidence Interval: <strong className="text-emerald-400 font-mono">+{prediction.confidenceInterval.minDelayDays}d to +{prediction.confidenceInterval.maxDelayDays}d ({prediction.confidenceInterval.confidencePct}% Confident)</strong>
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={() => setShowExplainDrawer(true)}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>VIEW SHAP FEATURE ATTRIBUTION</span>
                </button>
                <button
                  onClick={() => onSelectProject(selectedProjectId)}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs rounded-lg border border-slate-700 flex items-center gap-1"
                >
                  <span>Project Twin</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center font-mono">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-red-900/60">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Project Delay Risk Score</div>
                <div className="text-3xl font-black text-red-400 mt-0.5">{prediction.riskScore} / 100</div>
                <div className="text-[10px] text-red-300 font-bold mt-1">🔴 {prediction.riskCategory} RISK</div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-amber-900/60">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Predicted Delay Days</div>
                <div className="text-3xl font-black text-amber-400 mt-0.5">+{prediction.predictedDelayDays} Days</div>
                <div className="text-[10px] text-amber-300 font-bold mt-1">Point Estimate</div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-emerald-900/60">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Confidence Band</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">+{prediction.confidenceInterval.minDelayDays}d ~ +{prediction.confidenceInterval.maxDelayDays}d</div>
                <div className="text-[10px] text-emerald-300 font-bold mt-1">91.4% Confidence</div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-indigo-900/60">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Model Architecture</div>
                <div className="text-sm font-black text-indigo-300 mt-2 truncate">BHUMI-XGBoost v4.2</div>
                <div className="text-[10px] text-indigo-400 font-bold mt-1">7 Weight Factors</div>
              </div>
            </div>

            {/* 7-Factor Weighted Breakdown (Strict Spec Weight Match) */}
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-400" />
                  7-Factor Risk Weight Attribution Decomposition
                </span>
                <span className="text-slate-400 font-mono text-[10px]">Strict Spec Weight Distribution</span>
              </h3>

              <div className="space-y-2 font-mono text-xs">
                {prediction.shapAttributions.map((f, i) => (
                  <div key={i} className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-1.5 shadow">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white font-sans text-xs flex items-center gap-2">
                        <span>0{i + 1}. {f.featureName}</span>
                        <span className="text-[10px] text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800 font-mono">
                          Weight: {f.weightPct}%
                        </span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 font-black border border-red-800 text-xs">
                        +{f.pointImpact} Risk Points (SHAP: +{f.shapValue})
                      </span>
                    </div>
                    <ProgressBar value={(f.pointImpact / 20) * 100} color="red" showPct={false} />
                    <p className="text-[11px] text-slate-400 font-sans">{f.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FEATURE STORE BROWSER */}
      {activeTab === 'FEATURE_STORE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4 font-sans">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-3 gap-3">
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-400" />
                CENTRAL FEATURE STORE BROWSER
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Centralized feature repository for project, parcel, and district entity features with timestamp & version provenance
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center space-x-2 text-xs font-bold">
              {(['ALL', 'project', 'parcel', 'district'] as const).map((ent) => (
                <button
                  key={ent}
                  onClick={() => setFeatureEntityFilter(ent)}
                  className={`px-3 py-1.5 rounded-lg uppercase transition-all ${
                    featureEntityFilter === ent ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {ent}
                </button>
              ))}
            </div>
          </div>

          {/* Feature Store Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-950 uppercase text-[10px]">
                  <th className="p-3">Feature Name</th>
                  <th className="p-3">Entity Type</th>
                  <th className="p-3">Entity ID</th>
                  <th className="p-3">Calculated Value</th>
                  <th className="p-3">Version</th>
                  <th className="p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {featuresList.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-800/50 transition">
                    <td className="p-3 font-bold text-sky-400">{f.feature_name}</td>
                    <td className="p-3 uppercase">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">
                        {f.entity_type}
                      </span>
                    </td>
                    <td className="p-3 text-white font-bold">{f.entity_id}</td>
                    <td className="p-3 text-emerald-400 font-bold">{String(f.feature_value)}</td>
                    <td className="p-3 text-indigo-300">{f.version}</td>
                    <td className="p-3 text-slate-500 text-[10px]">{new Date(f.calculated_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: WHAT-IF POLICY SIMULATOR */}
      {activeTab === 'SIMULATOR' && (
        <div className="space-y-6 font-sans">
          {/* Policy Lever Control Studio */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-amber-400" />
                  WHAT-IF POLICY SIMULATOR STUDIO
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Simulate statutory policy interventions to quantify project delay reduction, cost impact, and risk score drops
                </p>
              </div>
              <span className="px-2.5 py-1 bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800 rounded">
                SIMULATION ENGINE READY
              </span>
            </div>

            {/* Lever Sliders & Switches */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold text-white">
                  <span>Compensation Staff Increase (% Staff)</span>
                  <span className="text-indigo-400 font-mono">+{levers.compensationStaffIncreasePct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="5"
                  value={levers.compensationStaffIncreasePct}
                  onChange={(e) => setLevers({ ...levers, compensationStaffIncreasePct: parseInt(e.target.value) })}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold text-white">
                  <span>Automate Document Verification (AI OCR)</span>
                  <input
                    type="checkbox"
                    checked={levers.automateDocVerification}
                    onChange={(e) => setLevers({ ...levers, automateDocVerification: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>
                <p className="text-[10px] text-slate-400">Automates 15-field deed scan verification to resolve cadastral area gaps.</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold text-white">
                  <span>Expedite Dispute Resolution (Special Benches)</span>
                  <input
                    type="checkbox"
                    checked={levers.expediteDisputeResolution}
                    onChange={(e) => setLevers({ ...levers, expediteDisputeResolution: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>
                <p className="text-[10px] text-slate-400">Sets up daily special revenue benches targeting partition disputes.</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold text-white">
                  <span>R&R Settlement Budget Increase (% Budget)</span>
                  <span className="text-emerald-400 font-mono">+{levers.rrBudgetIncreasePct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="5"
                  value={levers.rrBudgetIncreasePct}
                  onChange={(e) => setLevers({ ...levers, rrBudgetIncreasePct: parseInt(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Simulation Results Feed */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                Simulated Policy Impact Outcomes ({simulationResults.length} Levers Active)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {simulationResults.map((res) => (
                  <div key={res.leverId} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3 shadow-md">
                    <div className="flex justify-between items-start">
                      <h5 className="font-bold text-white text-sm">{res.leverName}</h5>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-800">
                        Save {res.daysSaved} Days!
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
                      <div className="bg-slate-900 p-2 rounded border border-slate-800">
                        <span className="text-[9px] text-slate-400 block">Risk Score Drop</span>
                        <span className="text-emerald-400 font-bold">{res.currentState.riskScore} &rarr; {res.projectedState.riskScore} (-{res.riskReductionPct}%)</span>
                      </div>
                      <div className="bg-slate-900 p-2 rounded border border-slate-800">
                        <span className="text-[9px] text-slate-400 block">Cost Impact</span>
                        <span className="text-amber-400 font-bold">₹{res.costImpactCr} Cr</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottleneck Analysis & Policy Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bottleneck Analysis Card */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3 text-xs">
              <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                Systemic Bottleneck Analysis
              </h3>

              <div className="space-y-2 font-mono">
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-0.5">
                  <span className="text-slate-400 text-[10px]">Most Delayed Stage:</span>
                  <div className="text-white font-bold">{bottleneckData.mostDelayedStage.stageName} (+{bottleneckData.mostDelayedStage.avgDelayDays}d Delay)</div>
                  <div className="text-[10px] text-red-400">{bottleneckData.mostDelayedStage.primaryCause}</div>
                </div>

                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-0.5">
                  <span className="text-slate-400 text-[10px]">Worst Performing District:</span>
                  <div className="text-white font-bold">{bottleneckData.worstPerformingDistrict.districtName} ({bottleneckData.worstPerformingDistrict.stateName})</div>
                  <div className="text-[10px] text-amber-400">Risk Score: {bottleneckData.worstPerformingDistrict.riskScore} / 100 &bull; +{bottleneckData.worstPerformingDistrict.delayDays}d Forecast</div>
                </div>
              </div>
            </div>

            {/* Policy Recommendations Card */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3 text-xs">
              <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
                <CheckSquare className="w-4 h-4 text-emerald-400" />
                Generated Policy Recommendations
              </h3>

              <div className="space-y-2">
                {policyRecommendations.map((rec) => (
                  <div key={rec.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                    <div className="flex justify-between items-start font-bold text-white text-xs">
                      <span>{rec.title}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[9px] font-mono border border-emerald-800">
                        Save ~{rec.expectedDelayReductionDays}d
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">{rec.recommendationText}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MODEL REGISTRY & MLOPS */}
      {activeTab === 'MODEL_REGISTRY' && (
        <div className="space-y-6 font-sans">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-400" />
                  MODEL REGISTRY & MLOPS GOVERNANCE
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Model version registry, performance metrics evaluation, confusion matrix, A/B testing, and model rollback
                </p>
              </div>

              <span className="px-2.5 py-1 bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800 rounded">
                Active Production: {currentModel.version}
              </span>
            </div>

            {/* Model Registry Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {models.map((m) => (
                <div
                  key={m.id}
                  onClick={() => setSelectedModelId(m.id)}
                  className={`bg-slate-950 border p-4 rounded-xl space-y-3 cursor-pointer transition-all ${
                    selectedModelId === m.id ? 'border-indigo-500 bg-slate-900 shadow-xl' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                        {m.version}
                      </span>
                      <h4 className="font-bold text-white text-sm mt-1">{m.modelName}</h4>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        m.status === 'ACTIVE'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : m.status === 'CANDIDATE'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-2">{m.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-center font-mono text-[10px]">
                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">Accuracy</span>
                      <span className="text-emerald-400 font-bold">{m.metrics.accuracyPct}%</span>
                    </div>
                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">MAE</span>
                      <span className="text-amber-400 font-bold">{m.metrics.maeDays} Days</span>
                    </div>
                  </div>

                  {m.status !== 'ACTIVE' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRollbackModel(m.id);
                      }}
                      className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg shadow flex items-center justify-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Rollback / Activate Model
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Detailed Model Evaluation Dashboard */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4 font-mono text-xs">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="text-white font-bold text-sm">
                  Evaluation Metrics & Confusion Matrix ({currentModel.modelName} - {currentModel.version})
                </span>
                <button
                  onClick={() => handleTriggerRetrain(currentModel.id)}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded shadow flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Retrain Model (+1,500 Samples)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Confusion Matrix Table */}
                <div className="space-y-2">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">2x2 Confusion Matrix Output</div>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="bg-emerald-950/60 border border-emerald-800 p-3 rounded-xl">
                      <div className="text-[10px] text-emerald-300">True Positive (TP)</div>
                      <div className="text-xl font-black text-emerald-400 mt-1">{currentModel.metrics.confusionMatrix.truePositive}</div>
                    </div>
                    <div className="bg-amber-950/60 border border-amber-800 p-3 rounded-xl">
                      <div className="text-[10px] text-amber-300">False Positive (FP)</div>
                      <div className="text-xl font-black text-amber-400 mt-1">{currentModel.metrics.confusionMatrix.falsePositive}</div>
                    </div>
                    <div className="bg-red-950/60 border border-red-800 p-3 rounded-xl">
                      <div className="text-[10px] text-red-300">False Negative (FN)</div>
                      <div className="text-xl font-black text-red-400 mt-1">{currentModel.metrics.confusionMatrix.falseNegative}</div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                      <div className="text-[10px] text-slate-300">True Negative (TN)</div>
                      <div className="text-xl font-black text-white mt-1">{currentModel.metrics.confusionMatrix.trueNegative}</div>
                    </div>
                  </div>
                </div>

                {/* SHAP Feature Importance List */}
                <div className="space-y-2">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">SHAP Feature Importance Weights</div>
                  <div className="space-y-1.5">
                    {currentModel.metrics.shapTopFeatures.map((s, idx) => (
                      <div key={idx} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                        <span className="text-white font-sans">{s.feature}</span>
                        <span className="text-amber-400 font-bold">{(s.importanceScore * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SHAP Explainability Drawer */}
      {showExplainDrawer && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-end">
          <div className="bg-slate-900 border-l border-slate-800 max-w-xl w-full h-full p-6 space-y-5 overflow-y-auto font-sans shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-red-950 text-red-300 font-mono text-[10px] font-bold border border-red-800">
                  SHAP EXPLAINABILITY ENGINE
                </span>
                <h3 className="text-lg font-black text-white mt-1 uppercase">SHAP FEATURE ATTRIBUTION BREAKDOWN</h3>
                <p className="text-xs text-slate-400 mt-0.5">Exact math point impacts for target project delay prediction</p>
              </div>
              <button onClick={() => setShowExplainDrawer(false)} className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              {prediction.shapAttributions.map((f, i) => (
                <div key={i} className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl space-y-1.5 shadow">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white text-xs">{i + 1}. {f.featureName}</span>
                    <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 font-black border border-red-800 text-xs">
                      +{f.pointImpact} Pts (SHAP: +{f.shapValue})
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 font-sans leading-relaxed pt-0.5">{f.reason}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIRiskCenter;
