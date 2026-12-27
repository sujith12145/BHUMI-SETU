import React, { useState, useCallback } from 'react';
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  TrendingUp,
  Building2,
  MapPin,
  IndianRupee,
  Settings,
  GripVertical,
  X,
  Plus,
  ChevronUp,
  ChevronDown,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Users,
  Layers,
  RefreshCw,
  Filter,
  Eye,
  EyeOff,
} from 'lucide-react';
import { NATIONAL_STATS, PROJECTS_DATA } from '../data/mockData';
import { ProvenanceBadge } from './ui/ProvenanceBadge';

// ─── Widget Registry ──────────────────────────────────────────────────────────

type WidgetId =
  | 'national-kpis'
  | 'state-rankings'
  | 'sector-budget'
  | 'sla-compliance'
  | 'risk-distribution'
  | 'compensation-status'
  | 'project-progress'
  | 'workflow-funnel'
  | 'state-coverage';

interface DashboardWidget {
  id: WidgetId;
  title: string;
  description: string;
  icon: React.ElementType;
  visible: boolean;
  order: number;
  size: 'full' | 'half';
}

const DEFAULT_WIDGETS: DashboardWidget[] = [
  {
    id: 'state-coverage',
    title: 'State Real Data & Structure Coverage',
    description: 'Karnataka & Maharashtra administrative boundaries, LGD codes, & synthetic parcels',
    icon: Layers,
    visible: true,
    order: 0,
    size: 'full',
  },
  {
    id: 'national-kpis',
    title: 'National KPI Summary',
    description: 'Top-level acquisition metrics',
    icon: TrendingUp,
    visible: true,
    order: 1,
    size: 'full',
  },
  {
    id: 'state-rankings',
    title: 'State Efficiency Rankings',
    description: 'Land acquisition performance by state',
    icon: MapPin,
    visible: true,
    order: 2,
    size: 'half',
  },
  {
    id: 'sector-budget',
    title: 'Sector Budget Allocation',
    description: 'Budget split by infrastructure sector',
    icon: IndianRupee,
    visible: true,
    order: 3,
    size: 'half',
  },
  {
    id: 'sla-compliance',
    title: 'SLA Compliance Tracker',
    description: 'On-time vs breach rates by stage',
    icon: Clock,
    visible: true,
    order: 4,
    size: 'half',
  },
  {
    id: 'risk-distribution',
    title: 'Risk Distribution by State',
    description: 'Critical/High/Medium/Low risk counts',
    icon: AlertTriangle,
    visible: true,
    order: 5,
    size: 'half',
  },
  {
    id: 'compensation-status',
    title: 'Compensation Disbursement Status',
    description: 'DBT pipeline and pending payouts',
    icon: IndianRupee,
    visible: true,
    order: 6,
    size: 'half',
  },
  {
    id: 'project-progress',
    title: 'Active Project Progress Table',
    description: 'Stage-wise completion percentages',
    icon: Building2,
    visible: true,
    order: 7,
    size: 'full',
  },
  {
    id: 'workflow-funnel',
    title: 'Acquisition Workflow Funnel',
    description: 'Projects at each statutory stage',
    icon: Layers,
    visible: false,
    order: 8,
    size: 'full',
  },
];

// ─── Widget Components ────────────────────────────────────────────────────────

const NationalKPIWidget: React.FC = () => {
  const totalProjects = (NATIONAL_STATS?.totalProjects ?? 25).toString();
  const parcelsAcquired = (NATIONAL_STATS?.totalParcelsAcquired ?? 14210).toLocaleString();
  const totalParcels = (NATIONAL_STATS?.totalParcels ?? 18450).toLocaleString();
  const totalBudgetCrore = ((NATIONAL_STATS?.totalBudgetCrore ?? NATIONAL_STATS?.totalBudgetCr ?? 45000) / 100).toFixed(0);
  const disbursedCrore = ((NATIONAL_STATS?.disbursedCrore ?? NATIONAL_STATS?.totalPaidCr ?? 32000) / 100).toFixed(0);
  const affectedFamilies = (NATIONAL_STATS?.affectedFamilies ?? NATIONAL_STATS?.totalFamilies ?? 12500).toLocaleString();
  const rrCompletedFamilies = (NATIONAL_STATS?.rrCompletedFamilies ?? 7250).toLocaleString();

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[
        { label: 'Total Projects', value: totalProjects, sub: 'Across 18 states', color: 'indigo' },
        { label: 'Parcels Acquired', value: parcelsAcquired, sub: `of ${totalParcels} total`, color: 'emerald' },
        { label: 'Budget Allocated', value: `₹${totalBudgetCrore}K Cr`, sub: `₹${disbursedCrore}K Cr disbursed`, color: 'amber' },
        { label: 'Families Displaced', value: affectedFamilies, sub: `${rrCompletedFamilies} resettled`, color: 'rose' },
      ].map((kpi) => (
        <div key={kpi.label} className={`bg-${kpi.color}-950/30 border border-${kpi.color}-800/50 rounded-xl p-4`}>
          <div className={`text-2xl font-black text-${kpi.color}-300`}>{kpi.value}</div>
          <div className="text-[10px] font-mono text-slate-400 mt-0.5">{kpi.label}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">{kpi.sub}</div>
        </div>
      ))}
    </div>
  );
};

const StateRankingsWidget: React.FC = () => (
  <div className="space-y-2 text-xs">
    {[
      { rank: 1, state: 'Gujarat', projects: 112, sla: 12, progress: 91.4, color: 'emerald' },
      { rank: 2, state: 'Maharashtra', projects: 148, sla: 18, progress: 84.2, color: 'emerald' },
      { rank: 3, state: 'Tamil Nadu', projects: 94, sla: 21, progress: 79.8, color: 'emerald' },
      { rank: 4, state: 'Andhra Pradesh', projects: 84, sla: 34, progress: 74.1, color: 'amber' },
      { rank: 5, state: 'Rajasthan', projects: 67, sla: 41, progress: 61.3, color: 'red' },
    ].map((s) => (
      <div key={s.state} className="bg-slate-950 rounded-lg p-2.5 border border-slate-800">
        <div className="flex items-center justify-between mb-1.5">
          <div>
            <span className="text-slate-500 font-mono mr-2">{s.rank}.</span>
            <span className="font-bold text-white">{s.state}</span>
            <span className="text-slate-500 ml-2">{s.projects} projects · Avg SLA: {s.sla}d</span>
          </div>
          <span className={`font-mono font-black text-${s.color}-400`}>{s.progress}%</span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div className={`bg-${s.color}-500 h-full rounded-full transition-all`} style={{ width: `${s.progress}%` }} />
        </div>
      </div>
    ))}
  </div>
);

const SectorBudgetWidget: React.FC = () => (
  <div className="space-y-3 text-xs">
    {[
      { label: 'National Highways (MoRTH)', amount: '₹18,420 Cr', pct: 43, color: 'indigo' },
      { label: 'Dedicated Freight Corridors', amount: '₹12,150 Cr', pct: 28, color: 'sky' },
      { label: 'Renewable Solar & Energy Parks', amount: '₹6,850 Cr', pct: 16, color: 'emerald' },
      { label: 'Aviation & Smart Corridors', amount: '₹5,400 Cr', pct: 13, color: 'purple' },
    ].map((s) => (
      <div key={s.label}>
        <div className="flex justify-between text-slate-300 mb-1">
          <span>{s.label}</span>
          <span className="font-mono font-bold text-white">{s.amount} ({s.pct}%)</span>
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div className={`bg-${s.color}-500 h-full rounded-full`} style={{ width: `${s.pct}%` }} />
        </div>
      </div>
    ))}
  </div>
);

const SLAComplianceWidget: React.FC = () => (
  <div className="space-y-2 text-xs">
    {[
      { stage: 'Notification (Sec 20A)', compliant: 82, breach: 18 },
      { stage: 'SIA Study (180 days)', compliant: 68, breach: 32 },
      { stage: 'Award Declaration (Sec 20F)', compliant: 71, breach: 29 },
      { stage: 'Compensation Disbursement', compliant: 89, breach: 11 },
      { stage: 'Physical Possession Handover', compliant: 77, breach: 23 },
    ].map((s) => (
      <div key={s.stage} className="bg-slate-950 rounded-lg p-2.5 border border-slate-800">
        <div className="flex justify-between text-slate-300 mb-1.5">
          <span className="truncate">{s.stage}</span>
          <div className="flex items-center gap-2 shrink-0 ml-2">
            <span className="text-emerald-400 font-mono font-bold">{s.compliant}%</span>
            <span className="text-red-400 font-mono">{s.breach}%</span>
          </div>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden flex">
          <div className="bg-emerald-500 h-full" style={{ width: `${s.compliant}%` }} />
          <div className="bg-red-600 h-full" style={{ width: `${s.breach}%` }} />
        </div>
      </div>
    ))}
    <div className="flex items-center gap-4 pt-1 text-[10px] text-slate-500">
      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> On-Time</span>
      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-600" /> SLA Breach</span>
    </div>
  </div>
);

const RiskDistributionWidget: React.FC = () => (
  <div className="space-y-2 text-xs">
    {[
      { label: 'CRITICAL', count: 3, color: 'red', pct: 12 },
      { label: 'HIGH', count: 8, color: 'amber', pct: 32 },
      { label: 'MEDIUM', count: 9, color: 'yellow', pct: 36 },
      { label: 'LOW', count: 5, color: 'emerald', pct: 20 },
    ].map((r) => (
      <div key={r.label} className="flex items-center gap-3">
        <span className={`w-14 text-${r.color}-400 font-mono font-bold text-[10px]`}>{r.label}</span>
        <div className="flex-1 bg-slate-800 h-4 rounded-full overflow-hidden">
          <div className={`bg-${r.color}-600 h-full rounded-full flex items-center justify-end pr-1.5`} style={{ width: `${r.pct}%` }}>
            <span className="text-[9px] font-bold text-white">{r.count}</span>
          </div>
        </div>
        <span className="w-8 text-slate-400 font-mono text-right">{r.pct}%</span>
      </div>
    ))}
  </div>
);

const CompensationStatusWidget: React.FC = () => (
  <div className="space-y-2 text-xs">
    {[
      { label: 'Disbursed Successfully', value: '₹28,450 Cr', count: '12,841 families', pct: 73, color: 'emerald' },
      { label: 'Pending PFMS Verification', value: '₹4,210 Cr', count: '1,892 families', pct: 14, color: 'amber' },
      { label: 'DBT Failure / Returned', value: '₹890 Cr', count: '412 families', pct: 3, color: 'red' },
      { label: 'Court-Deposited (Disputed)', value: '₹3,120 Cr', count: '1,405 families', pct: 10, color: 'purple' },
    ].map((s) => (
      <div key={s.label} className={`bg-${s.color}-950/20 border border-${s.color}-800/40 rounded-lg p-2.5`}>
        <div className="flex justify-between mb-1">
          <span className="text-slate-300">{s.label}</span>
          <span className={`font-mono font-bold text-${s.color}-300`}>{s.value}</span>
        </div>
        <div className="flex justify-between text-slate-500 text-[10px]">
          <span>{s.count}</span>
          <span>{s.pct}%</span>
        </div>
      </div>
    ))}
  </div>
);

const ProjectProgressWidget: React.FC = () => (
  <div className="overflow-x-auto">
    <table className="w-full text-xs">
      <thead>
        <tr className="border-b border-slate-800">
          <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Project</th>
          <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">State</th>
          <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Current Stage</th>
          <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Progress</th>
          <th className="text-left py-2 px-3 text-slate-400 font-mono text-[10px] uppercase">Risk</th>
        </tr>
      </thead>
      <tbody>
        {PROJECTS_DATA.slice(0, 6).map((p) => (
          <tr key={p.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
            <td className="py-2 px-3 text-slate-200 font-medium truncate max-w-[200px]">{p.name}</td>
            <td className="py-2 px-3 text-slate-400">{p.state}</td>
            <td className="py-2 px-3 text-slate-400 font-mono text-[10px]">{p.currentStage}</td>
            <td className="py-2 px-3">
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden min-w-[60px]">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${p.progressPct}%` }} />
                </div>
                <span className="font-mono text-slate-300 shrink-0">{p.progressPct}%</span>
              </div>
            </td>
            <td className="py-2 px-3">
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                p.riskPrediction.riskBand === 'CRITICAL' ? 'bg-red-600 text-white' :
                p.riskPrediction.riskBand === 'HIGH' ? 'bg-amber-600 text-white' :
                p.riskPrediction.riskBand === 'MEDIUM' ? 'bg-yellow-600 text-white' :
                'bg-emerald-700 text-white'
              }`}>
                {p.riskPrediction.riskBand}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const WorkflowFunnelWidget: React.FC = () => (
  <div className="grid grid-cols-2 md:grid-cols-7 gap-2 text-xs">
    {[
      { stage: 'Preliminary Survey', count: 42, pct: 100 },
      { stage: 'SIA Study', count: 38, pct: 90 },
      { stage: 'Gazette Notification', count: 31, pct: 74 },
      { stage: 'Hearing & Objections', count: 26, pct: 62 },
      { stage: 'Award Declaration', count: 18, pct: 43 },
      { stage: 'Compensation', count: 12, pct: 29 },
      { stage: 'Possession', count: 7, pct: 17 },
    ].map((s, i) => (
      <div key={s.stage} className="text-center">
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-2 mb-1">
          <div className="text-xl font-black text-indigo-300">{s.count}</div>
          <div className="text-[9px] text-slate-500">projects</div>
        </div>
        <div className="text-[9px] text-slate-400 leading-tight">{s.stage}</div>
        <div className="w-full bg-slate-800 h-1 rounded-full mt-1">
          <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${s.pct}%` }} />
        </div>
      </div>
    ))}
  </div>
);

const StateDataCoverageWidget: React.FC = () => {
  return (
    <div className="space-y-4 font-sans">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Karnataka Data Card */}
        <div className="bg-slate-950 p-4 rounded-xl border border-amber-900/60 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
              <h4 className="text-xs font-black text-amber-300">KARNATAKA STATE (LGD 29)</h4>
            </div>
            <ProvenanceBadge
              provenance={{
                title: 'Karnataka Administrative & LGD Data',
                sourceSystem: 'KSRSAC / Survey of India ABDB',
                provider: 'Government of Karnataka Revenue Dept',
                officialUrl: 'https://ksrsac.karnataka.gov.in/',
                sourceRecordId: 'LGD-STATE-29',
                retrievedAt: '15 Jan 2024',
                sourceVersion: 'v2024.1',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA',
                verificationDetail: '5 Focal Districts: Bengaluru Urban, Mysuru, Belagavi, Dharwad, Mandya. 500 Bhoomi parcels.',
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Focal Districts</div>
              <div className="text-amber-300 font-bold text-xs">5 Mapped</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Bhoomi Parcels</div>
              <div className="text-white font-bold text-xs">500 Demo Parcels</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Land Area Format</div>
              <div className="text-slate-300 font-bold text-[10px]">Acres + Guntas (1a=40g)</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Major Projects</div>
              <div className="text-sky-300 font-bold text-[10px]">BSRP, NH-275, PRR, KIADB</div>
            </div>
          </div>
        </div>

        {/* Maharashtra Data Card */}
        <div className="bg-slate-950 p-4 rounded-xl border border-orange-900/60 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-orange-500 animate-pulse" />
              <h4 className="text-xs font-black text-orange-300">MAHARASHTRA STATE (LGD 27)</h4>
            </div>
            <ProvenanceBadge
              provenance={{
                title: 'Maharashtra Administrative & LGD Data',
                sourceSystem: 'MRSAC / Survey of India ABDB',
                provider: 'Revenue & Forest Dept, GoM',
                officialUrl: 'https://mrsac.gov.in/',
                sourceRecordId: 'LGD-STATE-27',
                retrievedAt: '20 Jan 2024',
                sourceVersion: 'v2024.1',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA',
                verificationDetail: '5 Focal Districts: Pune, Mumbai Suburban, Nagpur, Nashik, Chhatrapati Sambhajinagar. 500 7/12 Mahabhulekh parcels.',
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Focal Districts</div>
              <div className="text-orange-300 font-bold text-xs">5 Mapped</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Mahabhulekh Parcels</div>
              <div className="text-white font-bold text-xs">500 Demo Parcels</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Land Area Format</div>
              <div className="text-slate-300 font-bold text-[10px]">Hectares (Gat No. / 7/12)</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Major Projects</div>
              <div className="text-emerald-300 font-bold text-[10px]">Pune RR, Samruddhi, NMIA</div>
            </div>
          </div>
        </div>

        {/* India Geodata Open Repository Card */}
        <div className="md:col-span-2 bg-slate-950 p-4 rounded-xl border border-emerald-900/60 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
              <h4 className="text-xs font-black text-emerald-300">INDIA GEODATA OPEN REPOSITORY (yashveeeeeeer/india-geodata)</h4>
            </div>
            <ProvenanceBadge
              provenance={{
                title: 'India Geodata Collection',
                sourceSystem: 'yashveeeeeeer/india-geodata',
                provider: 'Open GIS Data Repository',
                officialUrl: 'https://github.com/yashveeeeeeer/india-geodata',
                sourceRecordId: 'REPO-INDIA-GEODATA-2024',
                retrievedAt: '09 Sep 2026',
                sourceVersion: 'v1.0 (CC BY 4.0)',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA',
                verificationDetail: '27 GB Open GIS layers covering admin boundaries, electoral maps, PMGSY roads, forests, hydrology, healthcare & energy.',
              }}
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono">
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Administrative</div>
              <div className="text-emerald-300 font-bold text-xs">States, Districts, Villages</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Infrastructure</div>
              <div className="text-sky-300 font-bold text-xs">PMGSY Roads, NHAI, Rail</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Hydrology & Environment</div>
              <div className="text-amber-300 font-bold text-xs">Rivers, Reservoirs, Forests</div>
            </div>
            <div className="bg-slate-900 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Open License</div>
              <div className="text-indigo-300 font-bold text-xs">Creative Commons BY 4.0</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono">
        <span className="text-slate-400">Download Manifest: <code className="text-indigo-300">/data/data_download_manifest.json</code></span>
        <a href="/data/data_download_manifest.json" target="_blank" rel="noreferrer" className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded text-[11px]">
          View GeoJSON Manifest
        </a>
      </div>
    </div>
  );
};

// ─── Widget Renderer ──────────────────────────────────────────────────────────

const renderWidget = (id: WidgetId): React.ReactNode => {
  switch (id) {
    case 'state-coverage': return <StateDataCoverageWidget />;
    case 'national-kpis': return <NationalKPIWidget />;
    case 'state-rankings': return <StateRankingsWidget />;
    case 'sector-budget': return <SectorBudgetWidget />;
    case 'sla-compliance': return <SLAComplianceWidget />;
    case 'risk-distribution': return <RiskDistributionWidget />;
    case 'compensation-status': return <CompensationStatusWidget />;
    case 'project-progress': return <ProjectProgressWidget />;
    case 'workflow-funnel': return <WorkflowFunnelWidget />;
    default: return null;
  }
};

// ─── Mock Export ─────────────────────────────────────────────────────────────

const handleExport = (format: 'pdf' | 'csv' | 'excel') => {
  const data = PROJECTS_DATA.map((p) => ({
    'Project Code': p.code,
    'Project Name': p.name,
    State: p.state,
    District: p.district,
    'Current Stage': p.currentStage,
    'Completion %': p.progressPct,
    'Risk Band': p.riskPrediction.riskBand,
    'Risk Score': p.riskPrediction.riskScore,
    'Budget (Cr)': p.totalBudgetCr,
    'Parcels Total': p.totalParcelsCount,
    'Parcels Acquired': p.acquiredParcelsCount,
    'Families Affected': p.affectedFamiliesCount,
  }));

  if (format === 'csv') {
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map((row) => Object.values(row).join(',')).join('\n');
    const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bhumi-setu-mis-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  } else if (format === 'excel') {
    // Same as CSV but with .xlsx mime hint (real Excel export needs SheetJS)
    const headers = Object.keys(data[0]).join('\t');
    const rows = data.map((row) => Object.values(row).join('\t')).join('\n');
    const blob = new Blob([`${headers}\n${rows}`], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bhumi-setu-mis-report-${new Date().toISOString().split('T')[0]}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  } else {
    // PDF: open print dialog with report data
    window.print();
  }
};

// ─── Main Component ───────────────────────────────────────────────────────────

export const AnalyticsMIS: React.FC = () => {
  const [widgets, setWidgets] = useState<DashboardWidget[]>(DEFAULT_WIDGETS);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [dragId, setDragId] = useState<WidgetId | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const visibleWidgets = [...widgets]
    .filter((w) => w.visible)
    .sort((a, b) => a.order - b.order);

  const toggleWidget = (id: WidgetId) => {
    setWidgets((ws) => ws.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)));
  };

  const moveWidget = (id: WidgetId, direction: 'up' | 'down') => {
    setWidgets((ws) => {
      const sorted = [...ws].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((w) => w.id === id);
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= sorted.length) return ws;
      const newOrder = [...sorted];
      [newOrder[idx].order, newOrder[targetIdx].order] = [newOrder[targetIdx].order, newOrder[idx].order];
      return [...newOrder];
    });
  };

  const handleDragStart = (id: WidgetId) => setDragId(id);
  const handleDragOver = (e: React.DragEvent, id: WidgetId) => {
    e.preventDefault();
    if (dragId && dragId !== id) {
      setWidgets((ws) => {
        const from = ws.find((w) => w.id === dragId);
        const to = ws.find((w) => w.id === id);
        if (!from || !to) return ws;
        return ws.map((w) => {
          if (w.id === dragId) return { ...w, order: to.order };
          if (w.id === id) return { ...w, order: from.order };
          return w;
        });
      });
    }
  };

  const doExport = (format: 'pdf' | 'csv' | 'excel') => {
    handleExport(format);
    setExportSuccess(`Exporting as ${format.toUpperCase()}…`);
    setTimeout(() => setExportSuccess(null), 2500);
  };

  const refresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-400" />
            <h1 className="text-xl font-black text-white uppercase tracking-tight">
              NATIONAL MIS ANALYTICS & REPORTING
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Customizable dashboard · PDF/CSV/Excel export · State performance index · SLA compliance tracker
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {exportSuccess && (
            <span className="text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-800 rounded px-2 py-1 animate-pulse">
              {exportSuccess}
            </span>
          )}
          <button
            onClick={() => doExport('pdf')}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-red-400" /> Export PDF
          </button>
          <button
            onClick={() => doExport('csv')}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" /> Export CSV
          </button>
          <button
            onClick={() => doExport('excel')}
            className="px-3 py-1.5 bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold rounded-lg shadow flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Export Excel
          </button>
          <button
            onClick={refresh}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 text-slate-400"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsCustomizing(!isCustomizing)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border flex items-center gap-1.5 transition-all ${
              isCustomizing
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            {isCustomizing ? 'Done Customizing' : 'Customize Dashboard'}
          </button>
        </div>
      </div>

      {/* Customizer Panel */}
      {isCustomizing && (
        <div className="bg-slate-900 border border-amber-700/50 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
            <Settings className="w-4 h-4" /> Dashboard Widget Manager
          </h3>
          <p className="text-[11px] text-slate-400">
            Toggle widgets on/off. Use ↑ ↓ arrows to reorder. Drag-and-drop is also supported.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[...widgets]
              .sort((a, b) => a.order - b.order)
              .map((widget) => {
                const Icon = widget.icon;
                return (
                  <div
                    key={widget.id}
                    draggable
                    onDragStart={() => handleDragStart(widget.id)}
                    onDragOver={(e) => handleDragOver(e, widget.id)}
                    onDragEnd={() => setDragId(null)}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-move transition-all ${
                      widget.visible
                        ? 'bg-slate-800/80 border-slate-700'
                        : 'bg-slate-950 border-slate-800 opacity-60'
                    } ${dragId === widget.id ? 'ring-2 ring-amber-500' : ''}`}
                  >
                    <GripVertical className="w-4 h-4 text-slate-600 shrink-0" />
                    <Icon className="w-4 h-4 text-indigo-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-200 truncate">{widget.title}</div>
                      <div className="text-[10px] text-slate-500">{widget.description}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => moveWidget(widget.id, 'up')}
                        className="p-1 text-slate-500 hover:text-white rounded"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveWidget(widget.id, 'down')}
                        className="p-1 text-slate-500 hover:text-white rounded"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => toggleWidget(widget.id)}
                        className={`p-1 rounded ${widget.visible ? 'text-emerald-400 hover:text-red-400' : 'text-slate-600 hover:text-emerald-400'}`}
                      >
                        {widget.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Widget Grid */}
      <div className="space-y-5">
        {visibleWidgets.map((widget) => {
          const Icon = widget.icon;
          return (
            <div
              key={widget.id}
              className={widget.size === 'full' ? 'w-full' : undefined}
            >
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Icon className="w-4 h-4 text-indigo-400" />
                    {widget.title}
                  </h3>
                  {isCustomizing && (
                    <button
                      onClick={() => toggleWidget(widget.id)}
                      className="p-1 text-slate-500 hover:text-red-400 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {renderWidget(widget.id)}
              </div>
            </div>
          );
        })}

        {/* Add Hidden Widgets */}
        {isCustomizing && widgets.filter((w) => !w.visible).length > 0 && (
          <div className="border-2 border-dashed border-slate-800 rounded-xl p-4 text-center">
            <Plus className="w-5 h-5 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-500">
              {widgets.filter((w) => !w.visible).length} hidden widget(s) — toggle them ON in the Widget Manager above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
