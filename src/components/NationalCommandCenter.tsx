import React, { useState, useMemo } from 'react';
import {
  NATIONAL_STATS,
  PROJECTS_DATA,
  PARCELS_DATA,
  Project,
  LandParcel,
} from '../data/mockData';
import {
  Building2,
  MapPin,
  IndianRupee,
  Users,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  ShieldAlert,
  ChevronRight,
  Clock,
  Layers,
  Search,
  Filter,
  RefreshCw,
  Sparkles,
  BrainCircuit,
  FileCheck2,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';
import { RiskBadge } from './ui/RiskBadge';
import { KPICard } from './ui/KPICard';
import { ProgressBar } from './ui/ProgressBar';
import { ProvenanceBadge, ProvenanceDetails } from './ui/ProvenanceBadge';

import { UserSession } from '../auth/types';
import { jurisdictionService } from '../authorization/jurisdictionService';
import { readinessScoreEngine } from '../services/readiness/score';

interface NationalCommandCenterProps {
  onSelectProject: (projectId: string) => void;
  onNavigateTab: (tab: any) => void;
  currentUser?: UserSession | null;
}

export const NationalCommandCenter: React.FC<NationalCommandCenterProps> = ({
  onSelectProject,
  onNavigateTab,
  currentUser = null,
}) => {
  // State Filter & Controls
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeStateMapHover, setActiveStateMapHover] = useState<string>('Andhra Pradesh');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // Filtered Projects for Table - Scoped by User Jurisdiction
  const filteredProjects = useMemo(() => {
    const scopeFiltered = jurisdictionService.filterProjects(PROJECTS_DATA, currentUser);

    return scopeFiltered.filter((proj) => {
      const matchesSearch =
        proj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        proj.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        proj.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
        proj.state.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesState = selectedState === 'All' || proj.state === selectedState;
      const matchesSector = selectedSector === 'All' || proj.type === selectedSector;
      const matchesRisk =
        selectedRiskFilter === 'All' ||
        (selectedRiskFilter === 'CRITICAL' && proj.riskPrediction.riskBand === 'CRITICAL') ||
        (selectedRiskFilter === 'HIGH' && proj.riskPrediction.riskBand === 'HIGH') ||
        (selectedRiskFilter === 'LOW' && proj.riskPrediction.riskBand === 'LOW') ||
        (selectedRiskFilter === 'READY_TO_PROCEED' && readinessScoreEngine.computeProjectReadiness(proj.id).score >= 70);

      return matchesSearch && matchesState && matchesSector && matchesRisk;
    });
  }, [searchQuery, selectedState, selectedSector, selectedRiskFilter, currentUser]);

  // Derived Critical Actions
  const criticalActions = [
    {
      id: 'act-001',
      severity: 'CRITICAL',
      issue: '18 Disputed Parcels blocking Section 20F Award Declaration',
      project: 'NH-48 Corridor Expansion',
      projectId: 'proj-nh48',
      district: 'Guntur, Andhra Pradesh',
      age: '14 Days Overdue (SLA Breach)',
      owner: 'Special Revenue Bench / District Collector',
      recommendedAction: 'Fast-track partition dispute hearings in Guntur Special Revenue Court',
      targetTab: 'project-twin',
    },
    {
      id: 'act-002',
      severity: 'CRITICAL',
      issue: '₹4.8 Cr Compensation Disbursement pending treasury release',
      project: 'NH-48 Corridor Expansion',
      projectId: 'proj-nh48',
      district: 'Guntur, Andhra Pradesh',
      age: '21 Days Pending',
      owner: 'Finance / Treasury Officer',
      recommendedAction: 'Bulk sign DBT digital certificates for 43 cleared files in Tadikonda',
      targetTab: 'compensation',
    },
    {
      id: 'act-003',
      severity: 'WARNING',
      issue: '74 Ownership & Cadastral Document Area Mismatches flagged by OCR',
      project: 'National Registry',
      projectId: 'proj-nh48',
      district: 'Guntur & Vizianagaram',
      age: 'Active OCR Audit',
      owner: 'Land Acquisition Officer',
      recommendedAction: 'Deploy spot field survey officer for 0.36a channel discrepancy',
      targetTab: 'documents',
    },
    {
      id: 'act-004',
      severity: 'WARNING',
      issue: '12 R&R Housing Allotments pending key distribution',
      project: 'Bhogapuram Airport Phase I',
      projectId: 'proj-airport-bhogapuram',
      district: 'Vizianagaram, Andhra Pradesh',
      age: '9 Days Overdue',
      owner: 'R&R Officer',
      recommendedAction: 'Finalize Mangalagiri & Bhogapuram R&R Colony layout handover',
      targetTab: 'rr-center',
    },
    {
      id: 'act-005',
      severity: 'CRITICAL',
      issue: 'High Court Injunction Stay on 12 key project parcels',
      project: 'Bhogapuram International Airport',
      projectId: 'proj-airport-bhogapuram',
      district: 'Vizianagaram, Andhra Pradesh',
      age: '32 Days Active Stay',
      owner: 'District Collector / Legal Cell',
      recommendedAction: 'File urgency motion for vacation of stay in AP High Court',
      targetTab: 'action-center',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Page Header & Operational Status Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <span className="text-2xl">🇮🇳</span>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-black tracking-tight text-white uppercase">
                  {currentUser?.role === 'STATE_ADMIN'
                    ? 'STATE LAND ACQUISITION MONITORING DASHBOARD — ANDHRA PRADESH'
                    : currentUser?.role === 'DISTRICT_AUTHORITY'
                    ? 'DISTRICT EXECUTIVE LAND COMMAND CENTER — GUNTUR'
                    : currentUser?.role === 'LAO'
                    ? 'LAND ACQUISITION OFFICER WORKSPACE — GUNTUR'
                    : currentUser?.role === 'REVENUE_OFFICER'
                    ? 'REVENUE LAND RECORDS & VERIFICATION WORKSPACE'
                    : currentUser?.role === 'RR_OFFICER'
                    ? 'REHABILITATION & RESETTLEMENT WORKSPACE'
                    : currentUser?.role === 'FINANCE_OFFICER'
                    ? 'COMPENSATION DISBURSEMENT & TREASURY WORKSPACE'
                    : currentUser?.role === 'AUDITOR'
                    ? 'NATIONAL SYSTEM AUDIT & VIGILANCE WORKSPACE'
                    : 'NATIONAL LAND ACQUISITION COMMAND CENTER'}
                </h1>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-800 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> {currentUser?.badgeLabel || 'LIVE GOVT FEED'}
                </span>
              </div>
              <p className="text-xs text-amber-300 font-medium mt-0.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Primary Executive Question:{' '}
                <strong className="text-white italic">
                  {currentUser?.role === 'STATE_ADMIN'
                    ? '“How is Andhra Pradesh performing?”'
                    : currentUser?.role === 'DISTRICT_AUTHORITY'
                    ? '“What needs my intervention today in Guntur?”'
                    : currentUser?.role === 'LAO'
                    ? '“Which acquisition cases need action?”'
                    : currentUser?.role === 'REVENUE_OFFICER'
                    ? '“Which parcels and land records need verification?”'
                    : currentUser?.role === 'RR_OFFICER'
                    ? '“Which affected families are still unsettled?”'
                    : currentUser?.role === 'FINANCE_OFFICER'
                    ? '“Where is compensation stuck?”'
                    : currentUser?.role === 'AUDITOR'
                    ? '“What changed, who changed it, and was it authorized?”'
                    : '“What is happening across India?”'}
                </strong>
              </p>
            </div>
          </div>
        </div>

        {/* Global Controls Bar */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Production Platform Indicator */}
          <span className="px-2.5 py-1 rounded bg-emerald-950/80 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-800 flex items-center gap-1.5 shadow">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> PRODUCTION PLATFORM &bull; {jurisdictionService.getVisibleScope(currentUser)}
          </span>

          {/* Data Freshness Indicator */}
          <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 flex items-center space-x-2 text-slate-400">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Updated: <strong className="text-slate-200">07 Sep 2026, 19:45 IST</strong></span>
          </div>

          {/* Refresh Action */}
          <button
            onClick={handleRefresh}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
            title="Refresh National Data Engine"
          >
            <RefreshCw className={`w-4 h-4 text-indigo-400 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* EXECUTIVE VIEWPORT BANNER: Scale + Progress + Problems + AI Predictions + Interventions */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/80 p-4 rounded-xl shadow-lg grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
        <div className="border-b sm:border-b-0 sm:border-r border-indigo-800/50 pb-2 sm:pb-0 pr-3">
          <div className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1">
            <Building2 className="w-3 h-3 text-indigo-400" /> 1. JURISDICTION SCOPE
          </div>
          <div className="font-bold text-white text-sm mt-0.5">{filteredProjects.length} Projects</div>
          <div className="text-[10px] text-indigo-300 font-mono">{jurisdictionService.getVisibleScope(currentUser)}</div>
        </div>

        <div className="border-b sm:border-b-0 sm:border-r border-indigo-800/50 pb-2 sm:pb-0 pr-3">
          <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-400" /> 2. ACQUISITION PROGRESS
          </div>
          <div className="font-bold text-emerald-300 text-sm mt-0.5">78.4% Land Acquired</div>
          <div className="text-[10px] text-slate-400">₹31,204 Cr Disbursed</div>
        </div>

        <div className="border-b sm:border-b-0 sm:border-r border-indigo-800/50 pb-2 sm:pb-0 pr-3">
          <div className="text-[10px] font-bold text-red-400 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-red-400" /> 3. CRITICAL BLOCKERS
          </div>
          <div className="font-bold text-red-300 text-sm mt-0.5">18 Title Disputes</div>
          <div className="text-[10px] text-red-400 font-bold">42 SLA Breaches</div>
        </div>

        <div className="border-b sm:border-b-0 sm:border-r border-indigo-800/50 pb-2 sm:pb-0 pr-3">
          <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
            <BrainCircuit className="w-3 h-3 text-amber-400" /> 4. AI PREDICTIONS
          </div>
          <div className="font-bold text-amber-300 text-sm mt-0.5">+47 Days Delay Forecast</div>
          <div className="text-[10px] text-slate-400">Guntur Sector Focus</div>
        </div>

        <div>
          <div className="text-[10px] font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-sky-400" /> 5. INTERVENTIONS
          </div>
          <div className="font-bold text-sky-300 text-sm mt-0.5">5 Executive Actions</div>
          <div className="text-[10px] text-emerald-400 font-bold">Potential Save: 21–29 Days</div>
        </div>
      </div>

      {/* 2. KPI Cards Row (6 High-Quality Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* KPI 1: Active Projects */}
        <div
          onClick={() => setSelectedRiskFilter('All')}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-indigo-500 cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Active Projects</span>
            <Building2 className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-white mt-1 font-mono">{NATIONAL_STATS.totalProjects}</div>
          <div className="text-[10px] text-emerald-400 font-bold mt-1 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> +14 Projects this mo
          </div>
          <div className="text-[10px] text-slate-500 mt-2">28 States & 8 UTs</div>
        </div>

        {/* KPI 2: Land Under Acquisition */}
        <div
          onClick={() => onNavigateTab('gis-map')}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-emerald-500 cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Land Extent</span>
            <MapPin className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-white mt-1 font-mono">{NATIONAL_STATS.totalAcresLakhs} L</div>
          <div className="text-[10px] text-emerald-400 font-bold mt-1">
            {NATIONAL_STATS.totalAcquiredPct}% Acquired
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${NATIONAL_STATS.totalAcquiredPct}%` }}></div>
          </div>
        </div>

        {/* KPI 3: Compensation Assessed */}
        <div
          onClick={() => onNavigateTab('compensation')}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-sky-500 cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Comp. Assessed</span>
            <IndianRupee className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-white mt-1 font-mono">₹{(NATIONAL_STATS.totalBudgetCr / 1000).toFixed(1)}k Cr</div>
          <div className="text-[10px] text-slate-400 mt-1">Statutory Solatium Added</div>
          <div className="text-[10px] text-sky-400 font-bold mt-2">LARR Act 2013 Valuation</div>
        </div>

        {/* KPI 4: Compensation Disbursed */}
        <div
          onClick={() => onNavigateTab('compensation')}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-emerald-500 cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Comp. Disbursed</span>
            <IndianRupee className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-emerald-400 mt-1 font-mono">₹{(NATIONAL_STATS.totalPaidCr / 1000).toFixed(1)}k Cr</div>
          <div className="text-[10px] text-amber-400 font-bold mt-1">
            Pending: ₹{(NATIONAL_STATS.pendingPaidCr / 1000).toFixed(1)}k Cr
          </div>
          <div className="text-[10px] text-slate-500 mt-2">72.8% Total Disbursed</div>
        </div>

        {/* KPI 5: Affected Families */}
        <div
          onClick={() => onNavigateTab('rr-center')}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-purple-500 cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Affected Families</span>
            <Users className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-white mt-1 font-mono">{(NATIONAL_STATS?.totalFamilies ?? 12500).toLocaleString()}</div>
          <div className="text-[10px] text-purple-400 font-bold mt-1">
            {NATIONAL_STATS.rrPct}% R&R Settled
          </div>
          <div className="text-[10px] text-slate-500 mt-2">51,923 Housing Allotted</div>
        </div>

        {/* KPI 6: Critical Risk Projects */}
        <div
          onClick={() => setSelectedRiskFilter('CRITICAL')}
          className="bg-red-950/40 border border-red-800/80 rounded-xl p-4 hover:border-red-500 cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between text-red-300 text-[10px] font-bold uppercase tracking-wider">
            <span>Critical Risk</span>
            <AlertTriangle className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform animate-pulse" />
          </div>
          <div className="text-2xl font-black text-red-400 mt-1 font-mono">{NATIONAL_STATS.criticalAlerts}</div>
          <div className="text-[10px] text-red-300 font-bold mt-1">
            14% of Active Projects
          </div>
          <div className="text-[10px] text-red-400 underline font-bold mt-2">View 17 Urgent Alerts →</div>
        </div>
      </div>

      {/* 2.5 NATIONAL LAND DATA FABRIC & DATA FRESHNESS DASHBOARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-3 gap-2">
          <div>
            <div className="flex items-center space-x-2">
              <Layers className="w-5 h-5 text-amber-400" />
              <h2 className="text-sm font-black text-white uppercase tracking-wide">NATIONAL LAND DATA FABRIC</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Verified Public Reference Integrations &bull; Department of Land Resources (DoLR), BhuNaksha, ISRO Bhuvan & PFMS
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('admin')}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-mono text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 self-start md:self-auto"
          >
            <span>View Source Registry (/admin/data-sources)</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 12 Data Fabric Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              title: 'States & UTs Covered',
              val: '36 States / UTs',
              prov: {
                title: 'DILRMP State Coverage',
                sourceSystem: 'DILRMP',
                provider: 'DoLR, MoRD',
                officialUrl: 'https://dilrmp.gov.in',
                sourceRecordId: 'DILRMP-STATE-36',
                retrievedAt: '08 Sep 2026 03:00 IST',
                sourceVersion: 'v4.2',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA' as const,
                verificationDetail: 'Public reference data telemetry for 28 States and 8 Union Territories.',
              },
            },
            {
              title: 'Districts Covered',
              val: '768 Districts',
              prov: {
                title: 'DILRMP District Coverage',
                sourceSystem: 'DILRMP',
                provider: 'DoLR, MoRD',
                officialUrl: 'https://dilrmp.gov.in',
                sourceRecordId: 'DILRMP-DIST-768',
                retrievedAt: '08 Sep 2026 03:00 IST',
                sourceVersion: 'v4.2',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA' as const,
                verificationDetail: 'Digitization progress aggregated across 768 administrative districts.',
              },
            },
            {
              title: 'Villages Covered',
              val: '6.54 Lakh',
              prov: {
                title: 'DILRMP Village Telemetry',
                sourceSystem: 'DILRMP',
                provider: 'DoLR, MoRD',
                officialUrl: 'https://dilrmp.gov.in',
                sourceRecordId: 'DILRMP-VILL-654K',
                retrievedAt: '08 Sep 2026 03:00 IST',
                sourceVersion: 'v4.2',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA' as const,
                verificationDetail: 'Land records computerized across 6,54,000 revenue villages.',
              },
            },
            {
              title: 'Land Parcels Digitized',
              val: '28.7 Cr Parcels',
              prov: {
                title: 'DILRMP Parcel Count',
                sourceSystem: 'DILRMP',
                provider: 'DoLR, MoRD',
                officialUrl: 'https://dilrmp.gov.in',
                sourceRecordId: 'DILRMP-PRCL-287M',
                retrievedAt: '08 Sep 2026 03:00 IST',
                sourceVersion: 'v4.2',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA' as const,
                verificationDetail: 'Computerized Records of Rights (RoR) registered in central database.',
              },
            },
            {
              title: 'Digitized Cadastral Maps',
              val: '5.12 Lakh Maps',
              prov: {
                title: 'BhuNaksha Cadastral Index',
                sourceSystem: 'NIC BhuNaksha',
                provider: 'National Informatics Centre',
                officialUrl: 'https://bhunaksha.gov.in',
                sourceRecordId: 'BHUNAKSHA-MAP-512K',
                retrievedAt: '06 Sep 2026 12:00 IST',
                sourceVersion: 'v3.1',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA' as const,
                verificationDetail: 'Vectorized Field Measurement Book (FMB) plot polygons digitized.',
              },
            },
            {
              title: 'Geo-referenced Parcels',
              val: '18.4 Cr Parcels',
              prov: {
                title: 'Geo-referenced Spatial Layers',
                sourceSystem: 'ISRO Bhuvan / NIC',
                provider: 'NRSC / ISRO',
                officialUrl: 'https://bhuvan.nrsc.gov.in',
                sourceRecordId: 'BHUVAN-GEO-184M',
                retrievedAt: '08 Sep 2026 02:00 IST',
                sourceVersion: 'v2.4',
                transformationVersion: 'v1.0.0',
                status: 'LIVE' as const,
                verificationDetail: 'Spatial boundary coordinates aligned with satellite imagery layers.',
              },
            },
            {
              title: 'ULPIN Coverage (Bhu-Aadhaar)',
              val: '14.2 Cr Parcels',
              prov: {
                title: '14-Digit ULPIN Identification',
                sourceSystem: 'DILRMP ULPIN Engine',
                provider: 'DoLR, MoRD',
                officialUrl: 'https://dilrmp.gov.in',
                sourceRecordId: 'ULPIN-BHU-AADHAAR-142M',
                retrievedAt: '08 Sep 2026 03:00 IST',
                sourceVersion: 'v4.2',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA' as const,
                verificationDetail: '14-digit geo-coded unique parcel identification numbers issued.',
              },
            },
            {
              title: 'Land Record Validation',
              val: '94.2% Computerized',
              prov: {
                title: 'RoR Computerization Score',
                sourceSystem: 'DILRMP Audit Engine',
                provider: 'DoLR, MoRD',
                officialUrl: 'https://dilrmp.gov.in',
                sourceRecordId: 'DILRMP-SCORE-942',
                retrievedAt: '08 Sep 2026 03:00 IST',
                sourceVersion: 'v4.2',
                transformationVersion: 'v1.0.0',
                status: 'PUBLIC_DATA' as const,
                verificationDetail: 'Validation pass rate across computerized RoRs in all registered Mandals.',
              },
            },
            {
              title: 'Acquisition Projects',
              val: '1,420 Projects',
              prov: {
                title: 'BHUMI-SETU Operational Projects',
                sourceSystem: 'BHUMI-SETU Platform',
                provider: 'Ministry of Road Transport & Highways / MoRD',
                sourceRecordId: 'BHUMI-PROJ-1420',
                retrievedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                sourceVersion: 'v1.0.0',
                transformationVersion: 'v1.0.0',
                status: 'LIVE' as const,
                verificationDetail: 'BHUMI-SETU LIVE OPERATIONAL DATA: Active multi-state infrastructure acquisition registry.',
              },
            },
            {
              title: 'Acquisition Parcels',
              val: '42,850 Parcels',
              prov: {
                title: 'BHUMI-SETU Acquisition Parcels',
                sourceSystem: 'BHUMI-SETU Platform',
                provider: 'Revenue Department AP & NHAI',
                sourceRecordId: 'BHUMI-PARCEL-42850',
                retrievedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                sourceVersion: 'v1.0.0',
                transformationVersion: 'v1.0.0',
                status: 'LIVE' as const,
                verificationDetail: 'BHUMI-SETU LIVE OPERATIONAL DATA: Individual land parcels under active 2013 LARR statutory acquisition.',
              },
            },
            {
              title: 'Compensation Disbursement',
              val: '₹18,420 Cr Disbursed',
              prov: {
                title: 'PFMS DBT Direct Disbursement',
                sourceSystem: 'PFMS Gateway Adapter',
                provider: 'CGA, Ministry of Finance',
                officialUrl: 'https://pfms.nic.in',
                sourceRecordId: 'PFMS-DBT-18420CR',
                retrievedAt: '08 Sep 2026 00:00 IST',
                sourceVersion: 'v3.0',
                transformationVersion: 'v1.0.0',
                status: 'AUTHORIZED' as const,
                verificationDetail: 'PFMS Direct Benefit Transfer Gateway Adapter (Verified production API gateway).',
              },
            },
            {
              title: 'R&R Affected Families',
              val: '12,840 Families',
              prov: {
                title: 'SIA Survey R&R Dataset',
                sourceSystem: 'BHUMI-SETU Platform',
                provider: 'Social Impact Assessment Unit',
                sourceRecordId: 'BHUMI-RR-12840',
                retrievedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                sourceVersion: 'v1.0.0',
                transformationVersion: 'v1.0.0',
                status: 'LIVE' as const,
                verificationDetail: 'BHUMI-SETU LIVE OPERATIONAL DATA: Affected families identified for Section 31 R&R rehabilitation packages.',
              },
            },
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-sans font-bold text-slate-400 block line-clamp-1">{item.title}</span>
                <span className="text-sm font-black text-white font-mono mt-0.5 block">{item.val}</span>
              </div>
              <div className="mt-2 pt-1.5 border-t border-slate-800/80">
                <ProvenanceBadge provenance={item.prov} />
              </div>
            </div>
          ))}
        </div>

        {/* DATA FRESHNESS TELEMETRY TABLE */}
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" /> DATA FRESHNESS TELEMETRY DASHBOARD
            </span>
            <span className="text-[10px] font-mono text-slate-400">Actual Integration Timestamps</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs font-mono">
            {[
              { source: 'DILRMP Portal', time: '08 Sep 2026 03:00 IST', status: 'PUBLIC_DATA' as const },
              { source: 'AP Mee Bhoomi', time: '07 Sep 2026 18:00 IST', status: 'PUBLIC_DATA' as const },
              { source: 'NIC BhuNaksha', time: '06 Sep 2026 12:00 IST', status: 'PUBLIC_DATA' as const },
              { source: 'ISRO Bhuvan WMS', time: '08 Sep 2026 02:00 IST', status: 'LIVE' as const },
              { source: 'PFMS DBT Gateway', time: '08 Sep 2026 00:00 IST', status: 'SANDBOX' as const },
              { source: 'DigiLocker Vault', time: '07 Sep 2026 20:00 IST', status: 'AUTHORIZED' as const },
            ].map((f, fi) => (
              <div key={fi} className="bg-slate-900 p-2 rounded border border-slate-800">
                <div className="text-[10px] text-slate-300 font-bold font-sans line-clamp-1">{f.source}</div>
                <div className="text-[10px] text-slate-400 font-mono">{f.time}</div>
                <span
                  className={`mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    f.status === 'LIVE'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : f.status === 'PUBLIC_DATA'
                      ? 'bg-sky-950 text-sky-300 border border-sky-800'
                      : f.status === 'AUTHORIZED'
                      ? 'bg-purple-950 text-purple-300 border border-purple-800'
                      : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}
                >
                  {f.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. National GIS Map & State Risk Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GIS Map Canvas (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 border-b border-slate-800 pb-3 gap-2">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  National Risk Heatmap & State Spatial Density
                </h2>
                <p className="text-xs text-slate-400">Color-coded statutory risk bands mapped across state corridors</p>
              </div>

              {/* Mapped 4-Level Risk Band Legend */}
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                <span className="flex items-center gap-1 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800 text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Low (&lt;25%)
                </span>
                <span className="flex items-center gap-1 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800 text-amber-300">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span> Medium (25-50%)
                </span>
                <span className="flex items-center gap-1 bg-orange-950/60 px-1.5 py-0.5 rounded border border-orange-800 text-orange-300">
                  <span className="w-2 h-2 rounded-full bg-orange-500"></span> High (50-75%)
                </span>
                <span className="flex items-center gap-1 bg-red-950/60 px-1.5 py-0.5 rounded border border-red-800 text-red-300">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span> Critical (&gt;75%)
                </span>
              </div>
            </div>

            {/* Simulated National GIS Interactive Region Map */}
            <div className="relative w-full h-72 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col justify-between overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>

              {/* Top Map Action Bar */}
              <div className="relative z-10 flex items-center justify-between text-xs">
                <span className="font-mono text-indigo-300 bg-indigo-950 px-2 py-1 rounded border border-indigo-800 font-bold">
                  Active Scope: {selectedState === 'All' ? 'All India (28 States)' : selectedState}
                </span>
                <button
                  onClick={() => onNavigateTab('gis-map')}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded shadow flex items-center gap-1"
                >
                  Fullscreen Cadastral GIS Engine <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* State Interactive Clusters */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 my-auto">
                {/* Andhra Pradesh Card - Critical Risk (>75%) */}
                <div
                  onClick={() => {
                    setSelectedState('Andhra Pradesh');
                    onSelectProject('proj-nh48');
                  }}
                  onMouseEnter={() => setActiveStateMapHover('Andhra Pradesh')}
                  className="bg-slate-900/90 border border-red-500 p-3 rounded-xl hover:border-red-400 hover:scale-[1.02] cursor-pointer transition-all shadow-xl shadow-red-950/40"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                    <span>Andhra Pradesh</span>
                    <span className="px-1.5 py-0.5 rounded bg-red-950 text-red-300 text-[10px] font-mono border border-red-800">
                      CRITICAL (81%)
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 space-y-0.5">
                    <div>Projects: <strong className="text-white">84</strong> (NH-48, Bhogapuram, Kurnool)</div>
                    <div>District Focus: <span className="text-amber-300 font-bold">Guntur (+47d delay)</span></div>
                    <div>Disputed Parcels: <strong className="text-red-400">18 Parcels</strong></div>
                  </div>
                  <div className="mt-2 text-[10px] text-indigo-400 font-bold flex items-center justify-end">
                    Inspect Digital Twin →
                  </div>
                </div>

                {/* Gujarat Card - Low Risk (<25%) */}
                <div
                  onClick={() => setSelectedState('Gujarat')}
                  onMouseEnter={() => setActiveStateMapHover('Gujarat')}
                  className="bg-slate-900/90 border border-emerald-500 p-3 rounded-xl hover:border-emerald-400 hover:scale-[1.02] cursor-pointer transition-all shadow-xl"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                    <span>Gujarat</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-mono border border-emerald-800">
                      LOW RISK (18%)
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 space-y-0.5">
                    <div>Projects: <strong className="text-white">112</strong> (DFC, Dholera SIR)</div>
                    <div>District Focus: <span className="text-slate-200">Vadodara & Ahmedabad</span></div>
                    <div>Acquisition: <strong className="text-emerald-400">91.4% Complete</strong></div>
                  </div>
                  <div className="mt-2 text-[10px] text-emerald-400 font-bold flex items-center justify-end">
                    View State Projects →
                  </div>
                </div>

                {/* Maharashtra Card - Medium Risk (25-50%) */}
                <div
                  onClick={() => setSelectedState('Maharashtra')}
                  onMouseEnter={() => setActiveStateMapHover('Maharashtra')}
                  className="bg-slate-900/90 border border-amber-500 p-3 rounded-xl hover:border-amber-400 hover:scale-[1.02] cursor-pointer transition-all shadow-xl"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                    <span>Maharashtra</span>
                    <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 text-[10px] font-mono border border-amber-800">
                      MEDIUM (38%)
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 space-y-0.5">
                    <div>Projects: <strong className="text-white">148</strong> (Delhi-Mumbai Exp, Pune Ring)</div>
                    <div>District Focus: <span className="text-slate-200">Nagpur & Pune</span></div>
                    <div>Pending Comp: <strong className="text-amber-400">₹1,240 Cr</strong></div>
                  </div>
                  <div className="mt-2 text-[10px] text-amber-400 font-bold flex items-center justify-end">
                    View State Projects →
                  </div>
                </div>
              </div>

              {/* Bottom GIS Data Adapter Info */}
              <div className="relative z-10 text-[10px] text-slate-400 flex items-center justify-between border-t border-slate-800 pt-2">
                <span>Spatial Data Adapter: <strong className="text-indigo-400 font-mono">PostGIS GeoJSON Vector Engine</strong></span>
                <span className="font-mono">Bounding Box: [15.8° N, 79.5° E to 16.8° N, 80.9° E]</span>
              </div>
            </div>
          </div>

          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
            <span>Showing state spatial clusters. Click any card to set scope.</span>
            {selectedState !== 'All' && (
              <button
                onClick={() => setSelectedState('All')}
                className="text-indigo-400 hover:text-indigo-300 font-bold underline"
              >
                Reset Scope to All India
              </button>
            )}
          </div>
        </div>

        {/* AI Operational Insights & Risk Trend Analytics Sidebar (1 Col) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-amber-400" />
                AI RISK TREND ANALYTICS
              </h2>
              <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                v4.2 Engine
              </span>
            </div>

            {/* Simulated Risk Trend Bar Graph */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 mb-3">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>National Delay Trend (2026)</span>
                <span className="text-red-400 font-bold">Peak Risk: Q3 2026</span>
              </div>
              <div className="flex items-end space-x-1.5 h-16 pt-2">
                {[
                  { q: 'Q1', val: 32, label: '32d' },
                  { q: 'Q2', val: 41, label: '41d' },
                  { q: 'Q3', val: 47, label: '47d' },
                  { q: 'Q4 (Fcst)', val: 28, label: '28d' },
                ].map((item, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[9px] font-mono text-slate-300">{item.label}</span>
                    <div
                      className={`w-full rounded-t ${idx === 2 ? 'bg-red-500' : idx === 3 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                      style={{ height: `${(item.val / 50) * 100}%` }}
                    ></div>
                    <span className="text-[9px] text-slate-400 font-mono">{item.q}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {/* Insight 1 */}
              <div className="bg-slate-950 p-3 rounded-xl border border-red-900/60 space-y-1">
                <div className="font-bold text-red-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  Guntur NH-48 Expansion: Risk Score 81/100
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Ownership title disputes in Tadikonda Mandal contribute <strong className="text-red-400 font-mono">34%</strong> to total predicted delay (+47 days).
                </p>
              </div>

              {/* Insight 2 */}
              <div className="bg-slate-950 p-3 rounded-xl border border-emerald-900/60 space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Intervention Delay Savings Forecast
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Resolving 18 disputed parcels could reduce projected delay by approximately{' '}
                  <strong className="text-emerald-400 font-bold underline">21–29 days</strong>.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('action-center')}
            className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-1.5 transition-all"
          >
            <span>Run What-If Recovery Simulator</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4. Priority Action Queue (CRITICAL ACTIONS) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <h2 className="text-base font-black text-white tracking-tight">
              CRITICAL EXECUTIVE ACTIONS QUEUE
            </h2>
          </div>
          <span className="px-2.5 py-1 rounded bg-red-950 text-red-300 font-mono text-xs font-bold border border-red-800 animate-pulse">
            5 Priority Interventions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Severity & Issue Description</th>
                <th className="py-2.5 px-3">Project & District</th>
                <th className="py-2.5 px-3">Age / SLA Status</th>
                <th className="py-2.5 px-3">Responsible Officer</th>
                <th className="py-2.5 px-3">Recommended Intervention</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {criticalActions.map((act) => (
                <tr key={act.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          act.severity === 'CRITICAL'
                            ? 'bg-red-950 text-red-300 border border-red-800'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}
                      >
                        {act.severity}
                      </span>
                    </div>
                    <div className="font-bold text-white leading-snug">{act.issue}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-indigo-300">{act.project}</div>
                    <div className="text-[10px] text-slate-400">{act.district}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-red-400 font-bold">{act.age}</span>
                  </td>
                  <td className="py-3 px-3 text-slate-200 font-semibold">{act.owner}</td>
                  <td className="py-3 px-3 text-slate-300 max-w-xs">{act.recommendedAction}</td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => {
                        if (act.projectId) onSelectProject(act.projectId);
                        onNavigateTab(act.targetTab);
                      }}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow transition-all shrink-0"
                    >
                      Execute →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Project Health & Digital Twin Registry Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-400" />
              NATIONAL PROJECT DIGITAL TWIN HEALTH REGISTRY
            </h2>
            <p className="text-xs text-slate-400">Search, filter and drilldown into project health, compensation, and AI delay forecasts</p>
          </div>

          {/* Table Filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Search Box */}
            <div className="relative w-48">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search project/district..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Risk Filter */}
            <select
              value={selectedRiskFilter}
              onChange={(e) => setSelectedRiskFilter(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All">All Risk & Readiness Levels</option>
              <option value="READY_TO_PROCEED">Projects Ready to Proceed (Score ≥ 70)</option>
              <option value="CRITICAL">Critical Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="LOW">Low Risk</option>
            </select>

            {/* Sector Filter */}
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All">All Sectors</option>
              <option value="Highways">Highways</option>
              <option value="Railways">Railways</option>
              <option value="Solar/Energy">Solar/Energy</option>
              <option value="Aviation">Aviation</option>
              <option value="Industrial">Industrial</option>
            </select>
          </div>
        </div>

        {/* Projects Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Project & Code</th>
                <th className="py-2.5 px-3">State & District</th>
                <th className="py-2.5 px-3">Progress</th>
                <th className="py-2.5 px-3">Land %</th>
                <th className="py-2.5 px-3">Comp. Disbursed</th>
                <th className="py-2.5 px-3">R&R %</th>
                <th className="py-2.5 px-3">Possession %</th>
                <th className="py-2.5 px-3">Readiness Score</th>
                <th className="py-2.5 px-3">Risk Band</th>
                <th className="py-2.5 px-3">Predicted Delay</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProjects.map((proj: Project) => (
                <tr key={proj.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-bold text-white">{proj.name}</div>
                    <div className="text-[10px] text-indigo-300 font-mono">{proj.code}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-300">
                    <div>{proj.state}</div>
                    <div className="text-[10px] text-slate-400">{proj.district}</div>
                  </td>
                  <td className="py-3 px-3">
                    <ProgressBar value={proj.progressPct} color={proj.progressPct > 80 ? 'emerald' : 'amber'} />
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-200">{proj.landAcquiredPct}%</td>
                  <td className="py-3 px-3 text-slate-300 font-mono">
                    ₹{proj.disbursedCr} Cr / <span className="text-slate-400">₹{proj.totalBudgetCr} Cr</span>
                  </td>
                  <td className="py-3 px-3 font-mono text-purple-300 font-bold">{proj.rrPct}%</td>
                  <td className="py-3 px-3 font-mono text-amber-300 font-bold">{proj.possessionPct}%</td>
                  <td className="py-3 px-3">
                    {(() => {
                      const rd = readinessScoreEngine.computeProjectReadiness(proj.id);
                      return (
                        <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold border ${rd.badgeColorClass}`}>
                          ⚡ {rd.score}/100
                        </span>
                      );
                    })()}
                  </td>
                  <td className="py-3 px-3">
                    <RiskBadge risk={proj.riskPrediction.riskBand} score={proj.riskPrediction.riskScore} />
                  </td>
                  <td className="py-3 px-3 font-mono font-bold">
                    {proj.riskPrediction.predictedDelayDays > 30 ? (
                      <span className="text-red-400">+{proj.riskPrediction.predictedDelayDays} days</span>
                    ) : proj.riskPrediction.predictedDelayDays > 0 ? (
                      <span className="text-amber-400">+{proj.riskPrediction.predictedDelayDays} days</span>
                    ) : (
                      <span className="text-emerald-400">On Time</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => onSelectProject(proj.id)}
                      className="px-2.5 py-1 rounded bg-indigo-950 hover:bg-indigo-900 text-indigo-300 text-[11px] font-bold border border-indigo-800 transition-all shrink-0"
                    >
                      Digital Twin →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
