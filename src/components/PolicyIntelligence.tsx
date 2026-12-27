import React, { useState } from 'react';
import {
  RESEARCH_PAPERS_DATA,
  RESEARCH_PROJECTS_DATA,
  INNOVATION_CHALLENGES_DATA,
  PROJECTS_DATA,
} from '../data/mockData';
import {
  policyIntelligenceService,
  AISearchResult,
} from '../services/policyIntelligenceService';
import {
  PolicyResearchItem,
  ResearchProject,
  InnovationChallenge,
  PolicySimulationInput,
  PolicyTopic,
  PolicyDocType,
} from '../types';
import { UserSession } from '../auth/types';
import {
  BookOpen,
  Search,
  Sliders,
  Sparkles,
  TrendingDown,
  FileText,
  Award,
  Plus,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  Layers,
  Building2,
  Users,
  Compass,
  GraduationCap,
  ShieldCheck,
  BarChart3,
  Lightbulb,
} from 'lucide-react';

interface PolicyIntelligenceProps {
  onNavigateTab: (tab: any) => void;
  currentUser?: UserSession | null;
}

export const PolicyIntelligence: React.FC<PolicyIntelligenceProps> = ({
  onNavigateTab,
  currentUser,
}) => {
  // Navigation Sub-Tabs
  const [activeTab, setActiveTab] = useState<'search' | 'dashboard' | 'simulator' | 'repository' | 'workspace' | 'innovation'>('search');

  // Search State
  const [searchQuery, setSearchQuery] = useState<string>('land acquisition compensation delays in Andhra Pradesh');
  const [searchResult, setSearchResult] = useState<AISearchResult>(() =>
    policyIntelligenceService.performAISearch('land acquisition compensation delays in Andhra Pradesh', RESEARCH_PAPERS_DATA, PROJECTS_DATA)
  );

  // Policy Indicator Scope State
  const [indicatorScope, setIndicatorScope] = useState<string>('Andhra Pradesh');
  const indicators = policyIntelligenceService.getPolicyIndicators(indicatorScope);

  // Policy Simulator State
  const [simInput, setSimInput] = useState<PolicySimulationInput>({
    compProcessingTimeReductionPct: 30,
    automatedDocVerificationPct: 60,
    disputeResolutionCapacityIncreasePct: 40,
    rrApprovalSpeedIncreasePct: 50,
  });
  const simResult = policyIntelligenceService.runPolicySimulation(simInput);

  // Repository Filters
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('ALL');
  const [selectedPaperModal, setSelectedPaperModal] = useState<PolicyResearchItem | null>(null);

  // Research Projects State
  const [researchProjects, setResearchProjects] = useState<ResearchProject[]>(RESEARCH_PROJECTS_DATA);
  const [createProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [newProjectForm, setNewProjectForm] = useState({
    title: '',
    objective: '',
    datasetName: 'BHUMI-SETU National Database',
    leadResearcher: currentUser?.name || 'Policy Research Officer',
    institution: currentUser?.organization || 'NITI Aayog Policy Cell',
    linkedState: 'Andhra Pradesh',
  });

  // Innovation Submission Modal
  const [selectedChallenge, setSelectedChallenge] = useState<InnovationChallenge | null>(null);
  const [ideaSubmissionText, setIdeaSubmissionText] = useState('');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const handleExecuteSearch = (q: string) => {
    setSearchQuery(q);
    const res = policyIntelligenceService.performAISearch(q, RESEARCH_PAPERS_DATA, PROJECTS_DATA);
    setSearchResult(res);
  };

  const handleCreateResearchProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectForm.title) return;

    const newProj: ResearchProject = {
      id: `res-proj-${Date.now()}`,
      title: newProjectForm.title,
      objective: newProjectForm.objective,
      datasetName: newProjectForm.datasetName,
      leadResearcher: newProjectForm.leadResearcher,
      institution: newProjectForm.institution,
      status: 'PROPOSED',
      findingsSummary: 'Project proposed. Awaiting data extraction baseline.',
      createdDate: new Date().toISOString().split('T')[0],
      linkedState: newProjectForm.linkedState,
      notesCount: 0,
      notes: [],
    };

    setResearchProjects([newProj, ...researchProjects]);
    setCreateProjectModalOpen(false);
    setActionSuccessMessage(`Research Project "${newProj.title}" created successfully.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleSubmitIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallenge) return;
    setActionSuccessMessage(`Idea submitted for "${selectedChallenge.title}". Reference ID: SUB-2026-981.`);
    setSelectedChallenge(null);
    setIdeaSubmissionText('');
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const filteredPapers = RESEARCH_PAPERS_DATA.filter((p) => {
    if (selectedTopicFilter === 'ALL') return true;
    return p.topic === selectedTopicFilter;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-amber-400 animate-pulse" />
            <h2 className="text-lg font-black text-white uppercase tracking-tight">
              NATIONAL POLICY & RESEARCH INTELLIGENCE STUDIO
            </h2>
            <span className="px-2.5 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] border border-amber-800 font-bold">
              SIH 26019 Platform
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Evidence-Based Land Governance, Intelligent AI Research Repository & Policy What-If Simulator
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-mono">
            <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
              Authorized Role: {currentUser?.roleLabel || 'Policy Administrator'}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Closed-Loop Operational Feedback Engine
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setActiveTab('simulator')}
            className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all"
          >
            <Sliders className="w-4 h-4 text-amber-300" />
            <span>Run Policy What-If Simulator</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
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

      {/* 2. Workspace Navigation Bar */}
      <div className="flex items-center space-x-1 border-b border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'search', label: 'AI Intelligent Search', icon: Search },
          { id: 'dashboard', label: 'Policy Dashboard', icon: BarChart3 },
          { id: 'simulator', label: 'Policy What-If Simulator', icon: Sliders },
          { id: 'repository', label: `Knowledge Repository (${RESEARCH_PAPERS_DATA.length})`, icon: BookOpen },
          { id: 'workspace', label: `Research Workspace (${researchProjects.length})`, icon: GraduationCap },
          { id: 'innovation', label: 'Innovation Portal', icon: Lightbulb },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. SUB-TAB VIEWS */}

      {/* Tab 1: AI Intelligent Search */}
      {activeTab === 'search' && (
        <div className="space-y-6">
          {/* AI Search Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" /> Natural Language AI Policy Query Engine
              </span>
              <span className="text-[10px] font-mono text-indigo-300">Local Vector Index Loaded</span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleExecuteSearch(searchQuery)}
                  placeholder="e.g. land acquisition compensation delays in Andhra Pradesh..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <button
                onClick={() => handleExecuteSearch(searchQuery)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5"
              >
                <span>AI Search</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>

            {/* Quick Trigger Chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Suggested Queries:</span>
              {[
                'compensation delays in Andhra Pradesh',
                'special revenue benches partition disputes',
                'PaddleOCR cadastral digitization impact',
                'model resettlement colonies R&R',
              ].map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleExecuteSearch(q)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-mono transition-all border border-slate-700"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </div>

          {/* AI Search Results Summary & Findings */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {/* AI Summary Insight Box */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800 p-5 rounded-xl shadow-lg space-y-2">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-black text-white">AI SYNTHESIZED POLICY INSIGHT</h3>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed italic">
                  "{searchResult.summaryInsight}"
                </p>
              </div>

              {/* Matched Policy Research Papers */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-slate-800 pb-2">
                  <span>Matched Research Studies ({searchResult.matchedPapers.length})</span>
                  <span className="text-[10px] font-mono text-slate-400">Sorted by Evidence Relevance</span>
                </h3>

                <div className="space-y-3 text-xs">
                  {searchResult.matchedPapers.map((paper) => (
                    <div
                      key={paper.id}
                      onClick={() => setSelectedPaperModal(paper)}
                      className="bg-slate-950 border border-slate-800 p-4 rounded-xl hover:border-indigo-500/80 cursor-pointer transition-all space-y-2 group"
                    >
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                          {paper.documentType.replace('_', ' ')} &bull; {paper.year}
                        </span>
                        <span className="text-[10px] font-mono text-amber-400 font-bold">
                          {paper.citationCount} Citations &bull; {paper.downloadsCount} Downloads
                        </span>
                      </div>

                      <h4 className="text-sm font-black text-white group-hover:text-indigo-300 transition-colors">
                        {paper.title}
                      </h4>

                      <div className="text-[11px] text-slate-400">
                        {paper.authors.join(', ')} &bull; <strong className="text-slate-300">{paper.institution}</strong>
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">
                        {paper.abstractSnippet}
                      </p>

                      <div className="text-[10px] text-emerald-400 font-bold pt-1 border-t border-slate-800 flex items-center justify-between">
                        <span>Takeaway: {paper.keyTakeaway}</span>
                        <span className="text-indigo-400 underline">Read Paper →</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Stats & Matched Projects */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Operational Statistics & Matched Projects
              </h3>

              <div className="space-y-3">
                {searchResult.keyStatistics.map((stat, idx) => (
                  <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">{stat.label}</div>
                    <div className="text-xl font-black text-amber-400 font-mono">{stat.value}</div>
                    {stat.trend && <div className="text-[10px] text-emerald-400 font-mono font-bold">{stat.trend}</div>}
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
                <div className="font-bold text-slate-300">Live Linked Acquisition Projects:</div>
                {searchResult.matchedProjects.map((proj) => (
                  <div
                    key={proj.id}
                    onClick={() => onNavigateTab('project-twin')}
                    className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500 cursor-pointer text-xs"
                  >
                    <div className="font-bold text-white">{proj.name}</div>
                    <div className="text-[10px] text-slate-400">{proj.state} &bull; {proj.district}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Policy Indicators Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">NATIONAL & STATE COMPARATIVE POLICY INDICATORS</h3>
              <p className="text-xs text-slate-400">Benchmark state land acquisition performance against national indicators</p>
            </div>

            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="text-slate-400 text-[10px]">Select Scope:</span>
              <select
                value={indicatorScope}
                onChange={(e) => setIndicatorScope(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-1.5 text-xs font-bold"
              >
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="National">National Aggregate</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Acquisition Delay Rate</div>
              <div className="text-2xl font-black text-red-400 font-mono">{indicators.acquisitionDelayRatePct}%</div>
              <div className="text-[10px] text-slate-500">Scope: {indicatorScope}</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Comp. Processing Time</div>
              <div className="text-2xl font-black text-sky-400 font-mono">{indicators.compProcessingDays} Days</div>
              <div className="text-[10px] text-slate-500">Statutory Target: 15d</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Title Dispute Rate</div>
              <div className="text-2xl font-black text-amber-400 font-mono">{indicators.disputeRatePct}%</div>
              <div className="text-[10px] text-slate-500">Parcels in Injunction</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 uppercase font-bold">R&R Completion</div>
              <div className="text-2xl font-black text-purple-400 font-mono">{indicators.rrCompletionPct}%</div>
              <div className="text-[10px] text-slate-500">Settled Families</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Project Completion Index</div>
              <div className="text-2xl font-black text-emerald-400 font-mono">{indicators.projectCompletionIndex} / 100</div>
              <div className="text-[10px] text-slate-500">National Rank #3</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Policy What-If Simulator */}
      {activeTab === 'simulator' && (
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/60 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-indigo-900/80 pb-4 gap-3">
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                POLICY WHAT-IF SIMULATOR
                <Sparkles className="w-4 h-4 text-amber-400" />
              </h3>
              <p className="text-xs text-slate-300">
                Simulate macro policy parameter changes to estimate national delay reduction & interest savings
              </p>
            </div>
            <span className="px-3 py-1 rounded bg-amber-950 text-amber-300 font-mono text-xs font-bold border border-amber-800 shrink-0">
              SIMULATION / ESTIMATE MODEL
            </span>
          </div>

          {/* 4 Interactive Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-950/80 p-5 rounded-xl border border-slate-800">
            {/* Slider 1 */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-200">Compensation Processing Speedup:</span>
                <span className="font-mono text-amber-400 text-sm font-black">{simInput.compProcessingTimeReductionPct}% Faster</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={simInput.compProcessingTimeReductionPct}
                onChange={(e) => setSimInput({ ...simInput, compProcessingTimeReductionPct: Number(e.target.value) })}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0% (Current)</span>
                <span>25% (PFMS Automation)</span>
                <span>50% (Max)</span>
              </div>
            </div>

            {/* Slider 2 */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-200">Automated Document OCR Verification:</span>
                <span className="font-mono text-sky-400 text-sm font-black">{simInput.automatedDocVerificationPct}% Coverage</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={simInput.automatedDocVerificationPct}
                onChange={(e) => setSimInput({ ...simInput, automatedDocVerificationPct: Number(e.target.value) })}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0%</span>
                <span>60% (Target)</span>
                <span>100% Full Auto</span>
              </div>
            </div>

            {/* Slider 3 */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-200">Dispute Resolution Bench Capacity:</span>
                <span className="font-mono text-red-400 text-sm font-black">+{simInput.disputeResolutionCapacityIncreasePct}% Capacity</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={simInput.disputeResolutionCapacityIncreasePct}
                onChange={(e) => setSimInput({ ...simInput, disputeResolutionCapacityIncreasePct: Number(e.target.value) })}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0%</span>
                <span>40% Special Benches</span>
                <span>100% Max</span>
              </div>
            </div>

            {/* Slider 4 */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-200">R&R Housing Settlement Throughput:</span>
                <span className="font-mono text-purple-400 text-sm font-black">+{simInput.rrApprovalSpeedIncreasePct}% Throughput</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={simInput.rrApprovalSpeedIncreasePct}
                onChange={(e) => setSimInput({ ...simInput, rrApprovalSpeedIncreasePct: Number(e.target.value) })}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0%</span>
                <span>50% Layouts</span>
                <span>100% Max</span>
              </div>
            </div>
          </div>

          {/* Simulation Output Banner */}
          <div className="bg-slate-950 p-5 rounded-xl border border-emerald-500/50 grid grid-cols-1 sm:grid-cols-4 gap-4 items-center text-center">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Simulated Processing Lag</div>
              <div className="text-2xl font-black text-amber-400 font-mono mt-1">{simResult.simulatedProcessingDays} Days</div>
              <div className="text-[10px] text-slate-500 font-mono">Baseline: 42 Days</div>
            </div>

            <div className="border-x border-slate-800 py-1 sm:py-0">
              <div className="text-[10px] font-bold text-emerald-400 uppercase">Estimated Total Days Saved</div>
              <div className="text-3xl font-black text-emerald-400 font-mono mt-1">-{simResult.daysSaved} Days</div>
              <div className="text-[10px] text-emerald-300 font-bold">Delay Days Saved</div>
            </div>

            <div>
              <div className="text-[10px] font-bold text-indigo-400 uppercase">Backlog Parcels Cleared</div>
              <div className="text-2xl font-black text-indigo-300 font-mono mt-1">+{simResult.backlogParcelsCleared} Parcels</div>
              <div className="text-[10px] text-slate-500">+{simResult.affectedFamiliesBenefited} Families Settled</div>
            </div>

            <div>
              <div className="text-[10px] font-bold text-amber-400 uppercase">Estimated Interest Cost Saved</div>
              <div className="text-2xl font-black text-amber-300 font-mono mt-1">₹{simResult.interestSavingsCr} Cr</div>
              <div className="text-[10px] text-slate-500">Per National Corridor</div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-mono italic text-center">
            {simResult.disclaimer}
          </div>
        </div>
      )}

      {/* Tab 4: Knowledge Repository Explorer */}
      {activeTab === 'repository' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" />
                NATIONAL LAND GOVERNANCE KNOWLEDGE REPOSITORY
              </h3>
              <p className="text-xs text-slate-400">Peer-reviewed research papers, policy briefs, case studies & legal datasets</p>
            </div>

            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="text-slate-400 text-[10px]">Topic Filter:</span>
              <select
                value={selectedTopicFilter}
                onChange={(e) => setSelectedTopicFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-white rounded-lg px-2.5 py-1 text-xs"
              >
                <option value="ALL">All Policy Topics</option>
                <option value="COMPENSATION_DELAYS">Compensation Delays</option>
                <option value="TITLE_DISPUTES">Title Disputes</option>
                <option value="DIGITIZATION_IMPACT">Digitization Impact</option>
                <option value="R_AND_R_SETTLEMENT">R&R Settlement</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {filteredPapers.map((paper) => (
              <div
                key={paper.id}
                onClick={() => setSelectedPaperModal(paper)}
                className="bg-slate-950 border border-slate-800 p-4 rounded-xl hover:border-indigo-500 cursor-pointer transition-all space-y-2"
              >
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                    {paper.documentType.replace('_', ' ')} &bull; {paper.year}
                  </span>
                  <span className="text-[10px] font-mono text-amber-400">
                    {paper.citationCount} Citations
                  </span>
                </div>

                <h4 className="text-sm font-black text-white">{paper.title}</h4>
                <div className="text-[10px] text-slate-400">{paper.authors.join(', ')} &bull; {paper.institution}</div>
                <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">{paper.abstractSnippet}</p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[10px]">
                  <span className="text-emerald-400 font-bold">{paper.keyTakeaway}</span>
                  <span className="text-indigo-400 font-bold">Inspect Paper →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Research Workspace */}
      {activeTab === 'workspace' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-400" />
                AUTHORIZED RESEARCH WORKSPACE & STUDIES
              </h3>
              <p className="text-xs text-slate-400">Collaborative research projects, empirical datasets & field notes</p>
            </div>

            <button
              onClick={() => setCreateProjectModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow flex items-center space-x-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Research Project</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {researchProjects.map((rp) => (
              <div key={rp.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                      {rp.status}
                    </span>
                    <h4 className="text-sm font-black text-white mt-1">{rp.title}</h4>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{rp.createdDate}</span>
                </div>

                <p className="text-[11px] text-slate-300">{rp.objective}</p>
                <div className="text-[10px] text-slate-400">
                  Lead: <strong className="text-slate-200">{rp.leadResearcher}</strong> ({rp.institution}) &bull; Dataset: <span className="font-mono text-indigo-300">{rp.datasetName}</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-[11px] text-emerald-300">
                  Findings: {rp.findingsSummary}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Innovation Portal */}
      {activeTab === 'innovation' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              POLICY INNOVATION PORTAL & RESEARCH GRANTS
            </h3>
            <p className="text-xs text-slate-400">Hackathons, pilot challenges, research grants & knowledge competitions</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {INNOVATION_CHALLENGES_DATA.map((ch) => (
              <div key={ch.id} className="bg-slate-950 border border-indigo-500/60 p-4 rounded-xl space-y-3 shadow-lg">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800">
                    {ch.type.replace('_', ' ')}
                  </span>
                  <span className="text-emerald-400 font-mono font-bold text-xs">{ch.prizeAmount}</span>
                </div>

                <h4 className="text-sm font-black text-white">{ch.title}</h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">{ch.description}</p>

                <div className="text-[10px] text-slate-400 flex justify-between border-t border-slate-800 pt-2 font-mono">
                  <span>Deadline: <strong className="text-white">{ch.deadline}</strong></span>
                  <span>{ch.submissionsCount} Submissions Received</span>
                </div>

                <button
                  onClick={() => setSelectedChallenge(ch)}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow flex items-center justify-center gap-1"
                >
                  <span>Submit Innovation Idea →</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Paper Detail Modal */}
      {selectedPaperModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/80 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                  {selectedPaperModal.documentType.replace('_', ' ')} &bull; {selectedPaperModal.year}
                </span>
                <h3 className="text-lg font-black text-white mt-1">{selectedPaperModal.title}</h3>
              </div>
              <button onClick={() => setSelectedPaperModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="text-slate-400">Authors: <strong className="text-white">{selectedPaperModal.authors.join(', ')}</strong></div>
              <div className="text-slate-400">Institution: <strong className="text-slate-200">{selectedPaperModal.institution}</strong></div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Abstract & Methodology</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{selectedPaperModal.abstractSnippet}</p>
              </div>
              <div className="bg-indigo-950/60 p-3 rounded-xl border border-indigo-800 text-[11px] text-indigo-200 font-bold">
                Key Takeaway: {selectedPaperModal.keyTakeaway}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setSelectedPaperModal(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-lg"
              >
                Close Window
              </button>
              <a
                href={selectedPaperModal.fullTextUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow flex items-center gap-1.5"
              >
                <span>Download Full PDF Report</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 5. Create Research Project Modal */}
      {createProjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/80 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  NEW POLICY RESEARCH PROJECT
                </span>
                <h3 className="text-lg font-black text-white mt-1">Register Academic / Ministry Research Study</h3>
              </div>
              <button onClick={() => setCreateProjectModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateResearchProject} className="space-y-3 text-xs">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Study Title</label>
                <input
                  type="text"
                  required
                  value={newProjectForm.title}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, title: e.target.value })}
                  placeholder="e.g. Solatium Payment SLA Study in Linear Corridors..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Research Objective</label>
                <textarea
                  rows={2}
                  required
                  value={newProjectForm.objective}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, objective: e.target.value })}
                  placeholder="Describe empirical goals and target policy insights..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Lead Researcher</label>
                  <input
                    type="text"
                    value={newProjectForm.leadResearcher}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, leadResearcher: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Institution</label>
                  <input
                    type="text"
                    value={newProjectForm.institution}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, institution: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateProjectModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow flex items-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>REGISTER RESEARCH STUDY</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Idea Submission Modal */}
      {selectedChallenge && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/80 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                  INNOVATION IDEA SUBMISSION
                </span>
                <h3 className="text-lg font-black text-white mt-1">{selectedChallenge.title}</h3>
              </div>
              <button onClick={() => setSelectedChallenge(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitIdea} className="space-y-3 text-xs">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Proposal & Innovation Summary</label>
                <textarea
                  rows={4}
                  required
                  value={ideaSubmissionText}
                  onChange={(e) => setIdeaSubmissionText(e.target.value)}
                  placeholder="Outline your policy innovation, GIS vector model, or solatium DBT automation concept..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedChallenge(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow flex items-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>SUBMIT PROPOSAL</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
