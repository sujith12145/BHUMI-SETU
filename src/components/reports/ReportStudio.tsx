/**
 * BHUMI-SETU — Advanced Report Builder & Executive MIS Studio
 * Screen: /reports
 */

import React, { useState } from 'react';
import {
  FileText,
  Sliders,
  Calendar,
  Download,
  Mail,
  PieChart,
  BarChart3,
  TrendingUp,
  Table as TableIcon,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Building2,
  Filter,
  Plus,
  Play,
  Copy,
  Printer,
  ChevronRight,
  Sparkles,
  Layers,
  Search,
  X,
  FileCheck2,
  ShieldCheck,
  Zap,
  Globe,
  Database,
  ArrowRight,
  Pause,
} from 'lucide-react';
import { reportGeneratorService, PREBUILT_REPORTS_LIBRARY } from '../../services/reports/reportGeneratorService';
import {
  ReportDataSource,
  ReportVisualization,
  ExportFormat,
  CustomReportConfig,
  ScheduledReportJob,
  GeneratedReportOutput,
  PrebuiltReportItem,
} from '../../services/reports/reportTypes';
import { UserSession } from '../../auth/types';

interface ReportStudioProps {
  user?: UserSession | null;
  onNavigateTab?: (tab: string) => void;
}

export type ReportStudioTab = 'MIS_DASHBOARDS' | 'BUILDER' | 'PREBUILT' | 'SCHEDULED';

export const ReportStudio: React.FC<ReportStudioProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<ReportStudioTab>('MIS_DASHBOARDS');
  const [misRoleScope, setMisRoleScope] = useState<'CENTRAL' | 'STATE' | 'DISTRICT'>('CENTRAL');

  // Custom Report Builder 6-Step Wizard States
  const [builderStep, setWorkflowStep] = useState<number>(1);
  const [selectedDataSource, setSelectedDataSource] = useState<ReportDataSource>('PROJECTS');
  const [selectedFieldKeys, setSelectedFieldKeys] = useState<string[]>([
    'projectCode',
    'projectName',
    'stateName',
    'districtName',
    'totalAreaAcres',
    'acquiredAreaAcres',
    'estimatedCostCr',
    'slaStatus',
  ]);
  const [filterState, setFilterState] = useState<string>('Andhra Pradesh');
  const [filterDistrict, setFilterDistrict] = useState<string>('Guntur');
  const [selectedVisualization, setSelectedVisualization] = useState<ReportVisualization>('TABLE');
  const [reportTitle, setReportTitle] = useState<string>('Custom Acquisition Status Report');
  const [previewOutput, setPreviewOutput] = useState<GeneratedReportOutput | null>(null);

  // Prebuilt Report Library States
  const [selectedPrebuilt, setSelectedPrebuilt] = useState<PrebuiltReportItem | null>(null);
  const [prebuiltPreview, setPrebuiltPreview] = useState<GeneratedReportOutput | null>(null);

  // Scheduled Jobs States
  const [scheduledJobs, setScheduledJobs] = useState<ScheduledReportJob[]>(reportGeneratorService.getScheduledJobs());
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [newSchTemplateId, setNewSchTemplateId] = useState<string>('rep-pb-01');
  const [newSchFreq, setNewSchFreq] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY'>('WEEKLY');
  const [newSchEmails, setNewSchEmails] = useState<string>('collector.guntur@ap.gov.in, lao.nh48@nic.in');
  const [newSchFormat, setNewSchFormat] = useState<ExportFormat>('PDF');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const availableFields = reportGeneratorService.getFieldsForDataSource(selectedDataSource);

  const handleToggleField = (key: string) => {
    if (selectedFieldKeys.includes(key)) {
      if (selectedFieldKeys.length > 1) {
        setSelectedFieldKeys(selectedFieldKeys.filter((k) => k !== key));
      }
    } else {
      setSelectedFieldKeys([...selectedFieldKeys, key]);
    }
  };

  const handleGenerateCustomPreview = () => {
    const config: CustomReportConfig = {
      id: `rep-cust-${Date.now()}`,
      title: reportTitle,
      description: 'Custom report generated via BHUMI-SETU Report Builder Wizard',
      dataSource: selectedDataSource,
      selectedFields: selectedFieldKeys,
      filters: { state: filterState, district: filterDistrict },
      visualization: selectedVisualization,
      createdAt: new Date().toISOString(),
      authorName: user?.name || 'Central Officer',
    };
    const output = reportGeneratorService.generateCustomReport(config);
    setPreviewOutput(output);
    setWorkflowStep(5);
  };

  const handleGeneratePrebuilt = (prebuilt: PrebuiltReportItem) => {
    setSelectedPrebuilt(prebuilt);
    const output = reportGeneratorService.generatePrebuiltReport(prebuilt.id);
    setPrebuiltPreview(output);
  };

  const handleExport = (output: GeneratedReportOutput, format: ExportFormat) => {
    reportGeneratorService.exportReport(output, format);
    setToastMessage(`EXPORT READY: Report generated in ${format} format!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const template = PREBUILT_REPORTS_LIBRARY.find((r) => r.id === newSchTemplateId);
    reportGeneratorService.addScheduledJob({
      templateId: newSchTemplateId,
      templateTitle: template?.title || 'Scheduled Statutory Report',
      frequency: newSchFreq,
      recipients: newSchEmails.split(',').map((e) => e.trim()),
      format: newSchFormat,
      deliveryTime: '08:30 AM',
      nextRun: new Date(Date.now() + 86400000 * 7).toISOString(),
    });
    setScheduledJobs(reportGeneratorService.getScheduledJobs());
    setShowScheduleModal(false);
    setToastMessage('SCHEDULE CREATED: Automated email report job configured successfully!');
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleToggleJob = (id: string) => {
    reportGeneratorService.toggleJobStatus(id);
    setScheduledJobs(reportGeneratorService.getScheduledJobs());
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-100">
      {/* Top Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-2xl flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400 shadow-inner">
              <FileText className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-white uppercase">
                  ADVANCED REPORT BUILDER & EXECUTIVE MIS
                </h1>
                <span className="bg-indigo-950/80 text-indigo-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-indigo-700">
                  STATUTORY MIS
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Custom Report Builder Wizard &bull; 10 Pre-built Statutory Reports &bull; Automated Scheduled Email Dispatcher &bull; PDF, Excel, CSV Exports
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                setActiveTab('BUILDER');
                setWorkflowStep(1);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Custom Report</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <FileCheck2 className="w-5 h-5 text-indigo-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Pre-built Statutory Reports</div>
              <div className="text-sm font-black text-white font-mono">10 Ready Reports</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Data Sources</div>
              <div className="text-sm font-black text-emerald-400 font-mono">8 Data Modules</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Mail className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Scheduled Email Jobs</div>
              <div className="text-sm font-black text-amber-300 font-mono">{scheduledJobs.length} Active Jobs</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Download className="w-5 h-5 text-blue-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Export Formats</div>
              <div className="text-sm font-black text-blue-300 font-mono">PDF, Excel, CSV, JSON</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex border-b border-slate-800 space-x-2 bg-slate-900/60 p-1.5 rounded-xl">
        <button
          onClick={() => setActiveTab('MIS_DASHBOARDS')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'MIS_DASHBOARDS'
              ? 'bg-indigo-600 text-white shadow-md font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Executive MIS Dashboards</span>
        </button>

        <button
          onClick={() => setActiveTab('BUILDER')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'BUILDER'
              ? 'bg-indigo-600 text-white shadow-md font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Custom Report Builder (Wizard)</span>
        </button>

        <button
          onClick={() => setActiveTab('PREBUILT')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'PREBUILT'
              ? 'bg-indigo-600 text-white shadow-md font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Statutory Pre-built Library (10)</span>
        </button>

        <button
          onClick={() => setActiveTab('SCHEDULED')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'SCHEDULED'
              ? 'bg-indigo-600 text-white shadow-md font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Scheduled Email Dispatcher</span>
        </button>
      </div>

      {/* TAB 1: EXECUTIVE MIS DASHBOARDS */}
      {activeTab === 'MIS_DASHBOARDS' && (
        <div className="space-y-6">
          {/* Executive Role Switcher */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Role-Specific Executive Decision Dashboard</span>
            </div>

            <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setMisRoleScope('CENTRAL')}
                className={`px-3 py-1.5 rounded font-bold transition-all ${
                  misRoleScope === 'CENTRAL' ? 'bg-indigo-600 text-white font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                Central Ministry Dashboard
              </button>
              <button
                onClick={() => setMisRoleScope('STATE')}
                className={`px-3 py-1.5 rounded font-bold transition-all ${
                  misRoleScope === 'STATE' ? 'bg-indigo-600 text-white font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                State Administrator Dashboard
              </button>
              <button
                onClick={() => setMisRoleScope('DISTRICT')}
                className={`px-3 py-1.5 rounded font-bold transition-all ${
                  misRoleScope === 'DISTRICT' ? 'bg-indigo-600 text-white font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                District Collector Dashboard
              </button>
            </div>
          </div>

          {/* Central Ministry View */}
          {misRoleScope === 'CENTRAL' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2">
                  <div className="text-xs text-slate-400 font-medium uppercase tracking-wide">National Acquisition Extent</div>
                  <div className="text-2xl font-black text-white font-mono">1.48 Lakh Acres</div>
                  <div className="text-[11px] text-emerald-400 font-bold">+14% vs Previous Quarter</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2">
                  <div className="text-xs text-slate-400 font-medium uppercase tracking-wide">Total Solatium Disbursed</div>
                  <div className="text-2xl font-black text-emerald-400 font-mono">₹4,820 Cr</div>
                  <div className="text-[11px] text-slate-400 font-mono">100% Solatium Added</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2">
                  <div className="text-xs text-slate-400 font-medium uppercase tracking-wide">National SLA Compliance</div>
                  <div className="text-2xl font-black text-indigo-300 font-mono">92.4%</div>
                  <div className="text-[11px] text-indigo-400 font-bold">14-Stage SLA Standard</div>
                </div>
              </div>

              {/* State Comparison Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  State Performance & Acquisition Extent Comparison
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3">State</th>
                        <th className="py-2.5 px-3">Active Projects</th>
                        <th className="py-2.5 px-3">Acquired Extent</th>
                        <th className="py-2.5 px-3">DBT Disbursed</th>
                        <th className="py-2.5 px-3">SLA Compliance</th>
                        <th className="py-2.5 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-sans">
                      <tr>
                        <td className="py-2.5 px-3 font-bold text-white">Andhra Pradesh</td>
                        <td className="py-2.5 px-3 font-mono">14 Projects</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-400">42,800 Acres</td>
                        <td className="py-2.5 px-3 font-mono text-sky-400">₹1,850 Cr</td>
                        <td className="py-2.5 px-3 font-mono text-indigo-300">95.2%</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className="bg-emerald-950 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-800">
                            TOP PERFORMER
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-bold text-white">Maharashtra</td>
                        <td className="py-2.5 px-3 font-mono">18 Projects</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-400">58,200 Acres</td>
                        <td className="py-2.5 px-3 font-mono text-sky-400">₹2,100 Cr</td>
                        <td className="py-2.5 px-3 font-mono text-indigo-300">88.5%</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className="bg-blue-950 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-800">
                            ON TRACK
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* State View */}
          {misRoleScope === 'STATE' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                State Administrator MIS — Andhra Pradesh District Ranking & Pendency
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-medium">Guntur District</div>
                  <div className="text-lg font-black text-amber-300 font-mono mt-1">92.4 Index Score</div>
                  <div className="text-[11px] text-emerald-400 font-bold mt-0.5">Rank #1 State</div>
                </div>
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-medium">Krishna District</div>
                  <div className="text-lg font-black text-amber-300 font-mono mt-1">88.1 Index Score</div>
                  <div className="text-[11px] text-blue-400 font-bold mt-0.5">Rank #2 State</div>
                </div>
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-medium">Visakhapatnam District</div>
                  <div className="text-lg font-black text-amber-300 font-mono mt-1">81.9 Index Score</div>
                  <div className="text-[11px] text-indigo-400 font-bold mt-0.5">Rank #3 State</div>
                </div>
              </div>
            </div>
          )}

          {/* District View */}
          {misRoleScope === 'DISTRICT' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                District Collector Executive Queue — Guntur Sector
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-sans">Pending Sec 15 Objections</div>
                  <div className="text-xl font-black text-amber-400 mt-1">18 Cases</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-sans">DBT Compensation Queue</div>
                  <div className="text-xl font-black text-emerald-400 mt-1">₹42.5 Cr</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-sans">High Court Stay Orders</div>
                  <div className="text-xl font-black text-red-400 mt-1">2 Active Stays</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-sans">R&R Housing Allotment</div>
                  <div className="text-xl font-black text-blue-300 mt-1">142 Families</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CUSTOM REPORT BUILDER WIZARD */}
      {activeTab === 'BUILDER' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          {/* Stepper Progress Bar */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 text-xs font-mono">
            <span className={builderStep === 1 ? 'text-indigo-400 font-black' : 'text-slate-500'}>1. Data Source</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-700" />
            <span className={builderStep === 2 ? 'text-indigo-400 font-black' : 'text-slate-500'}>2. Select Fields</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-700" />
            <span className={builderStep === 3 ? 'text-indigo-400 font-black' : 'text-slate-500'}>3. Apply Filters</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-700" />
            <span className={builderStep === 4 ? 'text-indigo-400 font-black' : 'text-slate-500'}>4. Visualization</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-700" />
            <span className={builderStep === 5 ? 'text-indigo-400 font-black' : 'text-slate-500'}>5. Preview & Export</span>
          </div>

          {/* STEP 1: SELECT DATA SOURCE */}
          {builderStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Step 1: Select Primary Data Source Module
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'PROJECTS', label: 'Projects & SLA', icon: Building2, desc: 'Acquisition projects, corridor SLAs, budget' },
                  { id: 'PARCELS', label: 'Land Parcels', icon: Database, desc: 'Survey numbers, ULPIN, land category, owners' },
                  { id: 'COMPENSATION', label: 'Compensation DBT', icon: Zap, desc: 'Market value, solatium, DBT disbursement' },
                  { id: 'RR', label: 'R&R Entitlements', icon: Layers, desc: 'Displaced families, housing allotments' },
                  { id: 'LEGAL', label: 'Legal & Litigations', icon: AlertTriangle, desc: 'Court cases, stay orders, writ petitions' },
                  { id: 'OBJECTIONS', label: 'Section 15 Objections', icon: FileText, desc: 'Dispute claims, Collector hearing records' },
                  { id: 'SIA', label: 'Social Impact (SIA)', icon: Sparkles, desc: 'SIA studies, Gram Sabha consent %' },
                  { id: 'AUDIT', label: 'Immutable Audit', icon: ShieldCheck, desc: 'Cryptographic SHA-256 audit log events' },
                ].map((ds) => {
                  const Icon = ds.icon;
                  const isSelected = selectedDataSource === ds.id;
                  return (
                    <button
                      key={ds.id}
                      onClick={() => {
                        setSelectedDataSource(ds.id as ReportDataSource);
                        setSelectedFieldKeys(
                          reportGeneratorService.getFieldsForDataSource(ds.id as ReportDataSource).map((f) => f.key)
                        );
                      }}
                      className={`p-4 rounded-xl border text-left transition-all space-y-2 ${
                        isSelected
                          ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <Icon className={`w-6 h-6 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                      <div className="font-bold text-xs">{ds.label}</div>
                      <div className="text-[10px] text-slate-400 leading-tight">{ds.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setWorkflowStep(2)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-md"
                >
                  <span>Next: Select Fields →</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SELECT FIELDS */}
          {builderStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Step 2: Select Fields for {selectedDataSource} Report
                </h3>
                <span className="text-xs font-mono text-indigo-300 font-bold">
                  {selectedFieldKeys.length} Fields Selected
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {availableFields.map((field) => {
                  const isChecked = selectedFieldKeys.includes(field.key);
                  return (
                    <label
                      key={field.key}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-indigo-950/60 border-indigo-700 text-indigo-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleField(field.key)}
                          className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0"
                        />
                        <span className="font-medium">{field.label}</span>
                      </div>
                      <span className="text-[9px] font-mono uppercase bg-slate-900 px-1.5 py-0.5 rounded text-slate-500">
                        {field.type}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setWorkflowStep(1)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs"
                >
                  ← Back
                </button>
                <button
                  onClick={() => setWorkflowStep(3)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-md"
                >
                  <span>Next: Apply Filters →</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: APPLY FILTERS */}
          {builderStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Step 3: Apply Jurisdictional & Scope Filters
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">State Scope</label>
                  <select
                    value={filterState}
                    onChange={(e) => setFilterState(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200"
                  >
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="ALL">All States (National)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">District Scope</label>
                  <select
                    value={filterDistrict}
                    onChange={(e) => setFilterDistrict(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200"
                  >
                    <option value="Guntur">Guntur</option>
                    <option value="Krishna">Krishna</option>
                    <option value="Pune">Pune</option>
                    <option value="Thane">Thane</option>
                    <option value="Visakhapatnam">Visakhapatnam</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setWorkflowStep(2)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs"
                >
                  ← Back
                </button>
                <button
                  onClick={() => setWorkflowStep(4)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-md"
                >
                  <span>Next: Choose Visualization →</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: CHOOSE VISUALIZATION */}
          {builderStep === 4 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Step 4: Select Report Presentation Layout
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'TABLE', label: 'Data Table Grid', icon: TableIcon, desc: 'Standard row & column spreadsheet view' },
                  { id: 'BAR', label: 'Bar Chart Comparison', icon: BarChart3, desc: 'Visual column comparisons across districts' },
                  { id: 'LINE', label: 'Line Trend Chart', icon: TrendingUp, desc: 'Temporal SLA timeline trends' },
                  { id: 'PIE', label: 'Pie Distribution', icon: PieChart, desc: 'Proportional status & budget breakdowns' },
                ].map((vis) => {
                  const Icon = vis.icon;
                  const isSelected = selectedVisualization === vis.id;
                  return (
                    <button
                      key={vis.id}
                      onClick={() => setSelectedVisualization(vis.id as ReportVisualization)}
                      className={`p-4 rounded-xl border text-left transition-all space-y-2 ${
                        isSelected
                          ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <Icon className={`w-6 h-6 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                      <div className="font-bold text-xs">{vis.label}</div>
                      <div className="text-[10px] text-slate-400 leading-tight">{vis.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <label className="text-xs text-slate-400 block mb-1 font-bold uppercase">Report Title</label>
                <input
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-bold"
                />
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setWorkflowStep(3)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs"
                >
                  ← Back
                </button>
                <button
                  onClick={handleGenerateCustomPreview}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-lg"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Report Preview & Export →</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 5 & 6: PREVIEW & EXPORT */}
          {builderStep === 5 && previewOutput && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-black text-white">{previewOutput.title}</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {previewOutput.dataSource} &bull; Generated: {new Date(previewOutput.generatedAt).toLocaleTimeString()}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleExport(previewOutput, 'PDF')}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs flex items-center space-x-1"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>PDF Print</span>
                  </button>
                  <button
                    onClick={() => handleExport(previewOutput, 'EXCEL')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Excel</span>
                  </button>
                  <button
                    onClick={() => handleExport(previewOutput, 'CSV')}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                  <button
                    onClick={() => handleExport(previewOutput, 'JSON')}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg text-xs flex items-center space-x-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>JSON</span>
                  </button>
                </div>
              </div>

              {/* Data Table Preview */}
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      {previewOutput.columns.map((col) => (
                        <th key={col.key} className="py-3 px-3.5 whitespace-nowrap">
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-sans">
                    {previewOutput.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/50">
                        {previewOutput.columns.map((col) => (
                          <td key={col.key} className="py-2.5 px-3.5 font-mono text-slate-200 whitespace-nowrap">
                            {String(row[col.key] || '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => setWorkflowStep(4)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl text-xs"
                >
                  ← Edit Layout
                </button>
                <button
                  onClick={() => {
                    setToastMessage('REPORT TEMPLATE SAVED: Saved to custom templates repository.');
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs"
                >
                  Save Custom Template
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: STATUTORY PRE-BUILT REPORTS LIBRARY */}
      {activeTab === 'PREBUILT' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-indigo-400" />
              <span>RFCTLARR Act 2013 Statutory 10 Pre-built Reports Library</span>
            </div>
            <span className="text-xs font-mono text-indigo-300">10 Official Templates</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PREBUILT_REPORTS_LIBRARY.map((item) => (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3 hover:border-indigo-500/50 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{item.title}</span>
                    <span className="bg-indigo-950 text-indigo-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-indigo-800">
                      {item.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="text-[10px] text-slate-500 font-mono">Category: {item.category}</div>
                  <button
                    onClick={() => handleGeneratePrebuilt(item)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center space-x-1"
                  >
                    <span>Run Report →</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Prebuilt Report Preview Modal */}
          {prebuiltPreview && selectedPrebuilt && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-6 shadow-2xl space-y-4 relative max-h-[90vh] overflow-y-auto">
                <button
                  onClick={() => setPrebuiltPreview(null)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
                  <FileText className="w-6 h-6 text-indigo-400" />
                  <div>
                    <h3 className="text-base font-black text-white uppercase tracking-tight">{selectedPrebuilt.title}</h3>
                    <p className="text-xs text-slate-400">{selectedPrebuilt.description}</p>
                  </div>
                </div>

                {/* Data Table */}
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                      <tr>
                        {prebuiltPreview.columns.map((col) => (
                          <th key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-sans">
                      {prebuiltPreview.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/50">
                          {prebuiltPreview.columns.map((col) => (
                            <td key={col.key} className="py-2 px-3 font-mono text-slate-200 whitespace-nowrap">
                              {String(row[col.key] || '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    onClick={() => handleExport(prebuiltPreview, 'PDF')}
                    className="px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>
                  <button
                    onClick={() => handleExport(prebuiltPreview, 'EXCEL')}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Excel</span>
                  </button>
                  <button
                    onClick={() => handleExport(prebuiltPreview, 'CSV')}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download CSV</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SCHEDULED AUTOMATED EMAIL DISPATCHER */}
      {activeTab === 'SCHEDULED' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-400" />
              <span>Automated Scheduled Email Dispatcher Manager</span>
            </div>

            <button
              onClick={() => setShowScheduleModal(true)}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg text-xs flex items-center space-x-1 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Configure New Schedule</span>
            </button>
          </div>

          {/* Scheduled Jobs Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-3.5">Report Template</th>
                  <th className="py-3 px-3.5">Frequency</th>
                  <th className="py-3 px-3.5">Recipients</th>
                  <th className="py-3 px-3.5">Format</th>
                  <th className="py-3 px-3.5">Next Run</th>
                  <th className="py-3 px-3.5 text-center">Status</th>
                  <th className="py-3 px-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-sans">
                {scheduledJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-800/50">
                    <td className="py-3 px-3.5 font-bold text-white">{job.templateTitle}</td>
                    <td className="py-3 px-3.5 font-mono text-amber-300">{job.frequency}</td>
                    <td className="py-3 px-3.5 font-mono text-slate-300 truncate max-w-[200px]">
                      {job.recipients.join(', ')}
                    </td>
                    <td className="py-3 px-3.5 font-mono text-indigo-300">{job.format}</td>
                    <td className="py-3 px-3.5 font-mono text-slate-400">
                      {new Date(job.nextRun).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3.5 text-center whitespace-nowrap">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          job.status === 'ACTIVE'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleToggleJob(job.id)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[10px] rounded border border-slate-700"
                      >
                        {job.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* New Schedule Modal */}
          {showScheduleModal && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
              <form
                onSubmit={handleSaveSchedule}
                className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 relative"
              >
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
                  <Mail className="w-6 h-6 text-amber-400" />
                  <div>
                    <h3 className="text-base font-black text-white uppercase tracking-tight">
                      CONFIGURE AUTOMATED EMAIL REPORT DISPATCH
                    </h3>
                    <p className="text-xs text-slate-400">Scheduled report delivery configuration</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">Select Report Template</label>
                    <select
                      value={newSchTemplateId}
                      onChange={(e) => setNewSchTemplateId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200"
                    >
                      {PREBUILT_REPORTS_LIBRARY.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Dispatch Frequency</label>
                    <select
                      value={newSchFreq}
                      onChange={(e) => setNewSchFreq(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 font-mono"
                    >
                      <option value="DAILY">DAILY (Every Morning 08:00 AM)</option>
                      <option value="WEEKLY">WEEKLY (Every Monday 09:00 AM)</option>
                      <option value="MONTHLY">MONTHLY (1st Day of Month 08:00 AM)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Recipient Email List (Comma-separated)</label>
                    <input
                      type="text"
                      value={newSchEmails}
                      onChange={(e) => setNewSchEmails(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Export Format</label>
                    <select
                      value={newSchFormat}
                      onChange={(e) => setNewSchFormat(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 font-mono"
                    >
                      <option value="PDF">PDF Document (Formatted)</option>
                      <option value="EXCEL">Excel Spreadsheet (.xlsx)</option>
                      <option value="CSV">CSV Data File (.csv)</option>
                      <option value="JSON">JSON API Format (.json)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg"
                  >
                    Activate Automated Dispatch Schedule
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportStudio;
