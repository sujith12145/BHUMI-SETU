// ============================================================================
// BHUMI-SETU CONFIGURABLE WORKFLOW TEMPLATES DESIGNER (SIH SPECIFICATION)
// Features:
// Part A: Workflow Designer / Template Library (/admin/workflows)
// Part B: Drag-and-Drop Stage Editor (/admin/workflows/[id]) & Stage Inspector Drawer
// Part C: Pre-built Templates Library (RFCTLARR, Highways, Rail, Solar, KIADB)
// Part D: Version Control Engine (v1 -> v2) & Rollback Capability
// Part F: 7-Step Interactive Demo Tour
// ============================================================================

import React, { useState } from 'react';
import {
  GitMerge,
  ChevronRight,
  Plus,
  Edit3,
  Trash2,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Clock,
  FileText,
  ShieldCheck,
  Building2,
  Globe2,
  Sparkles,
  RotateCcw,
  Play,
  Save,
  Layers,
  Users,
  Settings2,
  History,
  Check,
  AlertTriangle,
  X,
  Lock,
  Search,
  Filter,
} from 'lucide-react';
import { workflowConfigService } from '../../services/workflow/workflowConfigService';
import {
  WorkflowTemplate,
  WorkflowStageConfigItem,
  ProjectSectorType,
} from '../../services/workflow/workflowConfigTypes';
import { UserSession } from '../../auth/types';

interface WorkflowDesignerProps {
  user?: UserSession | null;
  onNavigateTab?: (tab: any) => void;
}

export const WorkflowDesigner: React.FC<WorkflowDesignerProps> = ({ user, onNavigateTab }) => {
  const [templates, setTemplates] = useState<WorkflowTemplate[]>(() =>
    workflowConfigService.getAllTemplates()
  );
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate>(() =>
    workflowConfigService.getTemplateById('tpl-maharashtra') || templates[0]
  );

  // Active View Mode
  const [viewMode, setViewMode] = useState<'LIST' | 'EDITOR' | 'VERSION_HISTORY'>('EDITOR');

  // Editor State
  const [activeStages, setActiveStages] = useState<WorkflowStageConfigItem[]>(selectedTemplate.stages);
  const [selectedStage, setSelectedStage] = useState<WorkflowStageConfigItem | null>(selectedTemplate.stages[1] || null);
  const [showStageDrawer, setShowStageDrawer] = useState(false);
  const [changeLogNotes, setChangeLogNotes] = useState('Added Gram Sabha Consent stage with 15-day SLA after SIA.');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // Filter State
  const [stateFilter, setStateFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Demo Tour Stepper
  const [demoStep, setDemoStep] = useState<number>(0);

  // Select Template Handler
  const handleSelectTemplate = (tpl: WorkflowTemplate) => {
    setSelectedTemplate(tpl);
    setActiveStages(tpl.stages);
    setSelectedStage(tpl.stages[0] || null);
    setViewMode('EDITOR');
  };

  // Re-order Stage Handlers
  const handleMoveStageUp = (index: number) => {
    if (index === 0) return;
    const newStages = [...activeStages];
    const temp = newStages[index - 1];
    newStages[index - 1] = newStages[index];
    newStages[index] = temp;
    setActiveStages(newStages);
  };

  const handleMoveStageDown = (index: number) => {
    if (index === activeStages.length - 1) return;
    const newStages = [...activeStages];
    const temp = newStages[index + 1];
    newStages[index + 1] = newStages[index];
    newStages[index] = temp;
    setActiveStages(newStages);
  };

  const handleDeleteStage = (id: string) => {
    if (activeStages.length <= 3) {
      alert('A statutory acquisition workflow must have at least 3 stages.');
      return;
    }
    setActiveStages(activeStages.filter((stg) => stg.id !== id));
  };

  // Insert Custom State Stage (e.g. Gram Sabha Consent)
  const handleInsertGramSabhaStage = () => {
    const newStage: WorkflowStageConfigItem = {
      id: `stg-gram-sabha-${Date.now()}`,
      stageCode: 'GRAM_SABHA_CONSENT',
      stageName: 'Gram Sabha Statutory Consent & Certification',
      stageOrder: 3,
      responsibleRole: 'Gram Sabha / District Collector',
      slaDays: 15,
      mandatoryDocs: ['Gram Sabha Resolution Copy', 'Consent Attendance Roster'],
      approvalRequired: true,
      autoActions: { notifyLandowners: true, escalateOnSlaBreach: true },
      conditions: { gramSabhaConsentRequired: true, minAreaHectares: 10 },
    };

    // Insert after SIA stage (index 1)
    const newStages = [...activeStages];
    newStages.splice(2, 0, newStage);
    setActiveStages(newStages);
    setSelectedStage(newStage);
    setShowStageDrawer(true);
  };

  // Save Workflow Version (v1 -> v2)
  const handleSaveVersion = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const updated = workflowConfigService.saveTemplateVersion(
      selectedTemplate.id,
      activeStages,
      changeLogNotes,
      user?.name || 'State Administrator'
    );
    setSelectedTemplate(updated);
    setTemplates(workflowConfigService.getAllTemplates());
    setSaveSuccessMessage(`Successfully published ${updated.name} Version ${updated.version} (Effective Date: ${updated.effectiveDate})`);
    setTimeout(() => setSaveSuccessMessage(null), 4000);
  };

  // Rollback Version
  const handleRollback = (targetVer: number) => {
    const updated = workflowConfigService.rollbackTemplateVersion(selectedTemplate.id, targetVer);
    setSelectedTemplate(updated);
    setActiveStages(updated.stages);
    setSaveSuccessMessage(`Rolled back ${updated.name} to parameter configuration of Version ${targetVer}.`);
  };

  // 7-Step Demo Tour Stepper
  const DEMO_STEPS = [
    { step: 1, title: 'Open Admin Workflow Designer', action: () => { setViewMode('LIST'); }, note: 'Lists all Central & State Workflow Templates' },
    { step: 2, title: 'Select "Maharashtra PWD Template"', action: () => { handleSelectTemplate(templates.find((t) => t.id === 'tpl-maharashtra') || templates[0]); }, note: 'Opens 10-stage baseline editor' },
    { step: 3, title: 'Click "Insert Gram Sabha Consent Stage"', action: () => handleInsertGramSabhaStage(), note: 'Inserts Gram Sabha Consent after SIA' },
    { step: 4, title: 'Set SLA to 15 Days in Inspector Drawer', action: () => { if (selectedStage) setSelectedStage({ ...selectedStage, slaDays: 15 }); }, note: 'Configures 15-day SLA and mandatory docs' },
    { step: 5, title: 'Save Workflow as Version 2', action: () => handleSaveVersion(), note: 'Bumps template from v1 to v2' },
    { step: 6, title: 'Inspect Version Control Log', action: () => setViewMode('VERSION_HISTORY'), note: 'Shows change log notes and rollback button' },
    { step: 7, title: 'Verify New Projects Inherit v2', action: () => { setViewMode('EDITOR'); }, note: 'New projects in MH get v2; existing retain v1' },
  ];

  const handleNextDemoStep = () => {
    const nextIdx = demoStep < DEMO_STEPS.length ? demoStep + 1 : 1;
    setDemoStep(nextIdx);
    DEMO_STEPS[nextIdx - 1].action();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16 font-sans">
      {/* ─── TOP HEADER BANNER ────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/80 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-indigo-800/60 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300 shadow-inner">
              <GitMerge className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-indigo-300 font-bold tracking-wider uppercase">
                <Globe2 className="w-3.5 h-3.5 text-amber-400" /> State-Specific Configurable Workflow System
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                CONFIGURABLE WORKFLOW DESIGNER & TEMPLATES
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('LIST')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                viewMode === 'LIST' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              Templates Library ({templates.length})
            </button>
            <button
              onClick={() => setViewMode('EDITOR')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                viewMode === 'EDITOR' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              Stage Editor ({selectedTemplate.name})
            </button>
            <button
              onClick={() => setViewMode('VERSION_HISTORY')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                viewMode === 'VERSION_HISTORY' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              Version History (v{selectedTemplate.version})
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
          Create and customize state-specific land acquisition workflows without code changes. Configure SLAs, approver roles, mandatory document checks, auto-escalations, and version control.
        </p>
      </div>

      {/* SUCCESS NOTIFICATION */}
      {saveSuccessMessage && (
        <div className="bg-emerald-950/90 border border-emerald-700 p-4 rounded-xl text-emerald-200 text-xs font-mono flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{saveSuccessMessage}</span>
          </div>
          <button onClick={() => setSaveSuccessMessage(null)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ─── PART A: TEMPLATE LIBRARY & MANAGER VIEW (/admin/workflows) ──────── */}
      {viewMode === 'LIST' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-400" /> Pre-built Workflow Templates Library
                </h2>
                <p className="text-xs text-slate-400">Select a template to configure state-specific stages and SLAs</p>
              </div>
              <button
                onClick={() => {
                  const created = workflowConfigService.createNewTemplate({
                    name: 'Custom State Acquisition Workflow',
                    stateCode: 'CUSTOM',
                    stateName: 'Custom State',
                    projectType: 'STANDARD_RFCTLARR',
                    description: 'Custom state acquisition workflow template.',
                  });
                  setTemplates(workflowConfigService.getAllTemplates());
                  handleSelectTemplate(created);
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 shadow"
              >
                <Plus className="w-4 h-4" /> New Workflow Template
              </button>
            </div>

            {/* Template Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  onClick={() => handleSelectTemplate(tpl)}
                  className={`bg-slate-950 border p-5 rounded-2xl space-y-3 cursor-pointer transition-all ${
                    selectedTemplate.id === tpl.id
                      ? 'border-amber-500 shadow-lg shadow-amber-950/30'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="px-2.5 py-0.5 bg-indigo-950 border border-indigo-800 text-indigo-300 text-[10px] font-mono font-bold rounded">
                      {tpl.stateName}
                    </span>
                    <span className="px-2 py-0.5 bg-amber-950 border border-amber-800 text-amber-300 text-[10px] font-mono font-bold rounded">
                      v{tpl.version} Active
                    </span>
                  </div>

                  <div>
                    <h3 className="font-black text-white text-sm">{tpl.name}</h3>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{tpl.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono text-center pt-1 border-t border-slate-800">
                    <div className="bg-slate-900 p-2 rounded border border-slate-800">
                      <div className="text-[9px] text-slate-400">Stages Count</div>
                      <div className="text-white font-bold text-xs">{tpl.stages.length} Stages</div>
                    </div>
                    <div className="bg-slate-900 p-2 rounded border border-slate-800">
                      <div className="text-[9px] text-slate-400">Applied Projects</div>
                      <div className="text-emerald-400 font-bold text-xs">{tpl.appliedProjectsCount} Projects</div>
                    </div>
                  </div>

                  <button className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center gap-1">
                    <span>Edit Workflow Stages</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── PART B: RE-ORDERABLE STAGE EDITOR & INSPECTOR DRAWER ───────────── */}
      {viewMode === 'EDITOR' && (
        <div className="space-y-6">
          {/* Editor Header Bar */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-indigo-950 border border-indigo-800 text-indigo-300 font-mono text-xs font-bold rounded">
                  {selectedTemplate.stateName}
                </span>
                <span className="px-2.5 py-0.5 bg-amber-950 border border-amber-800 text-amber-300 font-mono text-xs font-bold rounded">
                  CURRENT VERSION: v{selectedTemplate.version}
                </span>
              </div>
              <h2 className="text-lg font-black text-white mt-1 flex items-center gap-2">
                <GitMerge className="w-5 h-5 text-amber-400" /> {selectedTemplate.name}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleInsertGramSabhaStage}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Insert Gram Sabha Consent Stage
              </button>
              <button
                onClick={handleSaveVersion}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save as Version {selectedTemplate.version + 1}
              </button>
            </div>
          </div>

          {/* Re-orderable Stage Timeline Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Timeline Stepper (2 Cols) */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-emerald-400" /> Re-Orderable Stage Pipeline Stepper ({activeStages.length} Stages)
                </h3>
                <span className="text-xs font-mono text-slate-400">Total SLA: {activeStages.reduce((a, b) => a + b.slaDays, 0)} Days</span>
              </div>

              <div className="space-y-3">
                {activeStages.map((stg, idx) => (
                  <div
                    key={stg.id}
                    onClick={() => {
                      setSelectedStage(stg);
                      setShowStageDrawer(true);
                    }}
                    className={`bg-slate-950 border p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 cursor-pointer transition-all ${
                      selectedStage?.id === stg.id
                        ? 'border-amber-500 shadow-md shadow-amber-950/40 bg-amber-950/20'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 text-amber-400 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm flex items-center gap-2">
                          <span>{stg.stageName}</span>
                          {stg.conditions?.gramSabhaConsentRequired && (
                            <span className="px-1.5 py-0.5 bg-purple-950 border border-purple-800 text-purple-300 text-[9px] font-mono rounded">
                              STATE OVERRIDE
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Role: <strong className="text-slate-200">{stg.responsibleRole}</strong> | SLA: <strong className="text-amber-300 font-mono">{stg.slaDays} Days</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 sm:self-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveStageUp(idx);
                        }}
                        disabled={idx === 0}
                        className="p-1.5 bg-slate-800 text-slate-300 hover:text-white rounded disabled:opacity-30"
                        title="Move Stage Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveStageDown(idx);
                        }}
                        disabled={idx === activeStages.length - 1}
                        className="p-1.5 bg-slate-800 text-slate-300 hover:text-white rounded disabled:opacity-30"
                        title="Move Stage Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteStage(stg.id);
                        }}
                        className="p-1.5 bg-red-950/60 text-red-300 hover:bg-red-900/60 rounded border border-red-800/40"
                        title="Delete Stage"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage Inspector Drawer (1 Col) */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-amber-400" /> Stage Inspector & Rules
                </h3>
                {selectedStage && (
                  <span className="text-[10px] font-mono text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800">
                    Order #{selectedStage.stageOrder}
                  </span>
                )}
              </div>

              {selectedStage ? (
                <div className="space-y-4 text-xs font-sans">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Stage Name</label>
                    <input
                      type="text"
                      value={selectedStage.stageName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedStage({ ...selectedStage, stageName: val });
                        setActiveStages(activeStages.map((s) => (s.id === selectedStage.id ? { ...s, stageName: val } : s)));
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Responsible Role</label>
                    <select
                      value={selectedStage.responsibleRole}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedStage({ ...selectedStage, responsibleRole: val });
                        setActiveStages(activeStages.map((s) => (s.id === selectedStage.id ? { ...s, responsibleRole: val } : s)));
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-medium focus:outline-none focus:border-amber-500"
                    >
                      <option value="District Collector / Authority">District Collector / Authority</option>
                      <option value="Land Acquisition Officer">Land Acquisition Officer</option>
                      <option value="Revenue Officer">Revenue Officer</option>
                      <option value="Gram Sabha / Collector">Gram Sabha / Collector</option>
                      <option value="Empanelled SIA Agency">Empanelled SIA Agency</option>
                      <option value="Finance Officer">Finance Officer</option>
                      <option value="R&R Officer">R&R Officer</option>
                      <option value="Field Inspection Surveyor">Field Inspection Surveyor</option>
                      <option value="Project Implementing Agency">Project Implementing Agency</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Statutory SLA (Days)</label>
                    <input
                      type="number"
                      value={selectedStage.slaDays}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setSelectedStage({ ...selectedStage, slaDays: val });
                        setActiveStages(activeStages.map((s) => (s.id === selectedStage.id ? { ...s, slaDays: val } : s)));
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Mandatory Documents List */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Mandatory Documents</label>
                    <div className="space-y-1 font-mono text-[11px]">
                      {selectedStage.mandatoryDocs.map((doc, dIdx) => (
                        <div key={dIdx} className="bg-slate-950 p-2 rounded border border-slate-800 text-slate-200 flex justify-between items-center">
                          <span>📄 {doc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Approvals & Auto Actions */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                    <div className="font-bold text-slate-300 text-xs">Stage Rules & Auto-Actions:</div>
                    <label className="flex items-center space-x-2 text-[11px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedStage.approvalRequired}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setSelectedStage({ ...selectedStage, approvalRequired: val });
                          setActiveStages(activeStages.map((s) => (s.id === selectedStage.id ? { ...s, approvalRequired: val } : s)));
                        }}
                        className="rounded bg-slate-800 border-slate-700 text-amber-500"
                      />
                      <span>Mandatory Approval Required to advance stage</span>
                    </label>
                    <label className="flex items-center space-x-2 text-[11px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedStage.autoActions?.escalateOnSlaBreach ?? true}
                        onChange={(e) => {
                          const val = e.target.checked;
                          const updated = { ...selectedStage.autoActions, escalateOnSlaBreach: val };
                          setSelectedStage({ ...selectedStage, autoActions: updated });
                          setActiveStages(activeStages.map((s) => (s.id === selectedStage.id ? { ...s, autoActions: updated } : s)));
                        }}
                        className="rounded bg-slate-800 border-slate-700 text-amber-500"
                      />
                      <span>Auto-escalate to District Collector on SLA breach</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">Select a stage from the timeline to configure rules.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── PART D: VERSION CONTROL & ROLLBACK ENGINE VIEW ─────────────────── */}
      {viewMode === 'VERSION_HISTORY' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-5 font-sans">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-400" /> Workflow Version History & Rollback Log
              </h2>
              <p className="text-xs text-slate-400">{selectedTemplate.name} ({selectedTemplate.stateName})</p>
            </div>
            <span className="px-2.5 py-1 bg-amber-950 border border-amber-800 text-amber-300 font-mono text-xs font-bold rounded">
              Current Active: Version {selectedTemplate.version}
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {selectedTemplate.versionHistory.map((ver, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-indigo-950 border border-indigo-800 text-indigo-300 font-bold rounded text-xs">
                      Version {ver.version}
                    </span>
                    <span className="text-slate-400 text-[11px]">Effective: {ver.effectiveDate}</span>
                    {idx === 0 && (
                      <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 text-[9px] font-bold rounded">
                        ACTIVE IN PRODUCTION
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-white font-sans text-xs">{ver.changeLog}</div>
                  <div className="text-[11px] text-slate-400 font-sans">
                    Configured By: <strong>{ver.createdBy}</strong> &bull; Total Stages: {ver.stagesCount}
                  </div>
                </div>

                {idx > 0 && (
                  <button
                    onClick={() => handleRollback(ver.version)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1 shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Rollback to v{ver.version}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── PART F: 7-STEP INTERACTIVE DEMO TOUR ────────────────────────────── */}
      <div className="bg-slate-900 border border-amber-500/80 p-6 rounded-2xl shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
          <div>
            <span className="px-3 py-1 bg-amber-950 border border-amber-800 text-amber-300 font-mono text-xs font-bold rounded-lg flex items-center gap-1.5 w-fit">
              <Sparkles className="w-4 h-4" /> 7-STEP WORKFLOW DESIGNER DEMO TOUR
            </span>
            <h2 className="text-base font-black text-white mt-1">SIH Configurable Workflow Presentation Guide</h2>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setDemoStep(0)}
              className="px-3 py-1.5 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl flex items-center gap-1"
            >
              <RotateCcw className="w-4 h-4" /> Reset Tour
            </button>
            <button
              onClick={handleNextDemoStep}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <Play className="w-4 h-4" /> Next Step ({demoStep}/{DEMO_STEPS.length}) →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          {DEMO_STEPS.map((st) => (
            <button
              key={st.step}
              onClick={() => {
                setDemoStep(st.step);
                st.action();
              }}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                demoStep === st.step
                  ? 'bg-amber-950/80 border-amber-500 text-white shadow-lg scale-105'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex justify-between font-sans">
                <span className="font-bold text-amber-400">STEP {st.step}</span>
                {demoStep === st.step && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <div className="font-bold text-white text-xs mt-1 font-sans">{st.title}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{st.note}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WorkflowDesigner;
