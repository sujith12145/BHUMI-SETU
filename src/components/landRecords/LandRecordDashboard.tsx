import React from 'react';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  Search,
  Filter,
  BarChart3,
  Clock,
  ShieldCheck,
  Building2,
  Copy,
  MapPin,
  HelpCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';

export const LandRecordDashboard: React.FC<{ onNavigateSubTab: (tab: string) => void }> = ({ onNavigateSubTab }) => {
  const kpis = [
    { label: 'Documents Processed', val: '1,420', sub: 'Total Ingested Vault', color: 'text-indigo-400', icon: FileText },
    { label: 'Extraction Accuracy', val: '94.2%', sub: 'Character Level', color: 'text-emerald-400', icon: ShieldCheck },
    { label: 'Pending Verification', val: '42', sub: 'Action Required', color: 'text-amber-400', icon: Clock },
    { label: 'High Confidence (≥85%)', val: '1,120', sub: 'Auto Passed', color: 'text-emerald-300', icon: CheckCircle2 },
    { label: 'Med Confidence (60-84%)', val: '210', sub: 'Minor Warnings', color: 'text-amber-300', icon: AlertTriangle },
    { label: 'Low Confidence (<60%)', val: '90', sub: 'Manual Audit', color: 'text-red-400', icon: AlertTriangle },
    { label: 'Validation Errors', val: '28', sub: 'Rule Violations', color: 'text-red-400', icon: AlertTriangle },
    { label: 'Duplicate Records', val: '14', sub: 'Candidates Flagged', color: 'text-purple-400', icon: Copy },
    { label: 'GIS Parcel Matches', val: '1,380', sub: '97.1% Spatial Match', color: 'text-sky-400', icon: MapPin },
    { label: 'Records Needing Review', val: '42', sub: 'Officer Queue', color: 'text-amber-400', icon: HelpCircle },
  ];

  const trendData = [
    { month: 'Apr', docs: 180, verified: 172 },
    { month: 'May', docs: 240, verified: 231 },
    { month: 'Jun', docs: 310, verified: 295 },
    { month: 'Jul', docs: 420, verified: 401 },
    { month: 'Aug', docs: 510, verified: 489 },
    { month: 'Sep', docs: 640, verified: 612 },
  ];

  const confData = [
    { name: 'High Confidence (≥85%)', value: 1120, color: '#10b981' },
    { name: 'Medium Confidence (60-84%)', value: 210, color: '#f59e0b' },
    { name: 'Low Confidence (<60%)', value: 90, color: '#ef4444' },
  ];

  const errorCategories = [
    { name: 'Area Mismatch', count: 18, color: '#f59e0b' },
    { name: 'Survey No Invalid', count: 12, color: '#ef4444' },
    { name: 'Ownership Mismatch', count: 8, color: '#3b82f6' },
    { name: 'Duplicate Record', count: 14, color: '#a855f7' },
  ];

  const stateProgress = [
    { state: 'Andhra Pradesh', docs: 520, pct: 94 },
    { state: 'Gujarat', docs: 380, pct: 91 },
    { state: 'Maharashtra', docs: 310, pct: 88 },
    { state: 'Madhya Pradesh', docs: 210, pct: 85 },
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Model Disclaimer Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-indigo-950/80 border border-indigo-800 text-indigo-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                MODEL: BHUMI-SETU DOCUMENT AI — DEMONSTRATION MODEL
              </span>
              <span className="text-[10px] text-slate-400 font-mono">PaddleOCR v3.2 Adapter Interface</span>
            </div>
            <h2 className="text-sm font-bold text-white mt-0.5">
              Multilingual Land Record OCR, Bounding Box Extraction & Automated Validation Pipeline
            </h2>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => onNavigateSubTab('upload')}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4 text-slate-950" />
            <span>Upload New Record PDF</span>
          </button>
        </div>
      </div>

      {/* 10 KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 text-xs">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="bg-slate-900 border border-slate-800 p-3 rounded-xl shadow space-y-1">
            <span className="text-[9px] font-bold text-slate-400 block truncate">{kpi.label}</span>
            <span className={`text-base font-black font-mono block ${kpi.color}`}>{kpi.val}</span>
            <span className="text-[9px] text-slate-500 block truncate">{kpi.sub}</span>
          </div>
        ))}
      </div>

      {/* 4 Recharts Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* Chart 1: Processing Trend */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h3 className="font-bold text-white text-xs uppercase flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              Monthly Document Processing Trend
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Total Ingested vs Verified</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="docs" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} name="Total Docs" />
                <Area type="monotone" dataKey="verified" stroke="#10b981" fill="#10b981" fillOpacity={0.2} name="Verified" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Confidence Distribution */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h3 className="font-bold text-white text-xs uppercase flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              OCR Confidence Score Distribution
            </h3>
            <span className="text-[10px] font-mono text-slate-400">1,420 Extracted Records</span>
          </div>
          <div className="h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={confData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                  {confData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Validation Error Categories */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h3 className="font-bold text-white text-xs uppercase flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Validation Rule Violation Categories
            </h3>
            <span className="text-[10px] font-mono text-slate-400">52 Active Warnings/Errors</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={errorCategories} layout="vertical">
                <XAxis type="number" stroke="#64748b" fontSize={10} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={130} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: State Progress */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h3 className="font-bold text-white text-xs uppercase flex items-center gap-2">
              <Building2 className="w-4 h-4 text-sky-400" />
              State Land Record Digitization Progress
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Bhulekh Sync Status</span>
          </div>
          <div className="space-y-3 font-mono pt-2">
            {stateProgress.map((st) => (
              <div key={st.state} className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-white text-xs font-bold">{st.state}</span>
                  <span className="text-emerald-400 font-bold text-xs">{st.pct}% Digitized</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${st.pct}%` }}></div>
                </div>
                <span className="text-[10px] text-slate-400 block">{st.docs} Documents Processed</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
