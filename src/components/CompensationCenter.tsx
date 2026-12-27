import React, { useState } from 'react';
import {
  CompensationCase,
  RFCTLARRCalculationResult,
  ComparableSale,
  RREntitlementResult,
  CompensationRevision,
} from '../types';
import { anomalyService } from '../services/anomalyService';
import { encumbranceService } from '../services/encumbrance/encumbranceService';
import { RFCTLARRCalculatorService } from '../services/compensation/rfctlarrCalculatorService';
import { formatINR, formatLakhs } from '../domain/formatters';
import {
  IndianRupee,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Building2,
  MapPin,
  ExternalLink,
  Eye,
  X,
  Clock,
  Check,
  UserCheck,
  TrendingUp,
  FileCheck2,
  Calculator,
  Home,
  Map,
  FileText,
  Play,
  RotateCcw,
  Scale,
  Sparkles,
  Layers,
  Award,
  Trees,
  Wheat,
  Sliders,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

import { permissionService } from '../authorization/permissionService';
import { UserSession } from '../auth/types';

interface CompensationCenterProps {
  onNavigateTab: (tab: any) => void;
  currentUser?: UserSession | null;
}

const SEEDED_COMPENSATION_CASES: CompensationCase[] = [
  {
    id: 'COMP-10293',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    parcelId: 'p-10293',
    ulpin: 'AP-GNT-THR-0128-0002',
    surveyNo: '128/2',
    village: 'Thullur',
    beneficiaryName: 'Venkateswara Rao & Co-sharers',
    aadhaarMasked: 'XXXX-XXXX-4821',
    bankAccountMasked: 'XXXX-XXXX-9912',
    ifscCode: 'SBIN0001892',
    marketValueLakhs: 93.67,
    solatiumLakhs: 187.34,
    interestLakhs: 33.72,
    otherComponentsLakhs: 6.90,
    totalAssessedLakhs: 415.30,
    approvedAmountLakhs: 415.30,
    paymentStatus: 'PENDING',
    pendingDays: 14,
    valuationAnomaly: false,
    marketRateLakhs: 19.43,
    villageMedianLakhs: 18.00,
    timeline: [
      { stage: '1. RFCTLARR Calculated', date: '2026-02-10', status: 'COMPLETED', actor: 'RFCTLARR Calculation Engine' },
      { stage: '2. Collector Approved', date: '2026-02-20', status: 'COMPLETED', actor: 'District Collector Guntur' },
      { stage: '3. Treasury Sanctioned', date: '2026-03-01', status: 'COMPLETED', actor: 'State Finance Dept' },
      { stage: '4. DBT Payment', date: '2026-09-07', status: 'PENDING', actor: 'PFMS Treasury Portal' },
    ],
  },
  {
    id: 'COMP-10297',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    parcelId: 'p-10297',
    ulpin: 'ULPIN-AP-GNT-132C',
    surveyNo: '132/C',
    village: 'Pedakakani',
    beneficiaryName: 'Anji Reddy',
    aadhaarMasked: 'XXXX-XXXX-7781',
    bankAccountMasked: 'XXXX-XXXX-3341',
    ifscCode: 'HDFC0000214',
    marketValueLakhs: 47.25,
    solatiumLakhs: 47.25,
    interestLakhs: 5.40,
    otherComponentsLakhs: 2.10,
    totalAssessedLakhs: 102.00,
    approvedAmountLakhs: 102.00,
    paymentStatus: 'SANCTIONED',
    pendingDays: 22,
    valuationAnomaly: true,
    marketRateLakhs: 8.75,
    villageMedianLakhs: 2.45,
    timeline: [
      { stage: '1. Assessed', date: '2026-02-15', status: 'COMPLETED', actor: 'Revenue Valuation Officer' },
      { stage: '2. Approved', date: '2026-02-28', status: 'COMPLETED', actor: 'District Collector Guntur' },
      { stage: '3. Treasury Sanctioned', date: '2026-03-02', status: 'COMPLETED', actor: 'State Finance Dept' },
      { stage: '4. Audit Hold', date: '2026-03-05', status: 'AUDIT_HOLD', actor: 'Special Audit Engine' },
    ],
  },
  {
    id: 'COMP-10295',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    parcelId: 'p-10295',
    ulpin: 'ULPIN-AP-GNT-1304',
    surveyNo: '130/4',
    village: 'Mangalagiri',
    beneficiaryName: 'Koteswara Rao',
    aadhaarMasked: 'XXXX-XXXX-1143',
    bankAccountMasked: 'XXXX-XXXX-8821',
    ifscCode: 'SBIN0001892',
    marketValueLakhs: 36.60,
    solatiumLakhs: 36.60,
    interestLakhs: 0.00,
    otherComponentsLakhs: 0.00,
    totalAssessedLakhs: 73.20,
    approvedAmountLakhs: 73.20,
    paymentStatus: 'PAID',
    paymentRef: 'PFMS-2026-AP-98124',
    pendingDays: 0,
    valuationAnomaly: false,
    marketRateLakhs: 6.00,
    villageMedianLakhs: 5.80,
    timeline: [
      { stage: '1. Assessed', date: '2026-01-10', status: 'COMPLETED', actor: 'Revenue Valuation Officer' },
      { stage: '2. Approved', date: '2026-01-25', status: 'COMPLETED', actor: 'District Collector Guntur' },
      { stage: '3. Treasury Sanctioned', date: '2026-02-05', status: 'COMPLETED', actor: 'State Finance Dept' },
      { stage: '4. DBT Credited', date: '2026-03-04', status: 'CREDITED', actor: 'PFMS e-Payment Gateway' },
    ],
  },
];

export const CompensationCenter: React.FC<CompensationCenterProps> = ({ onNavigateTab, currentUser = null }) => {
  const [cases, setCases] = useState<CompensationCase[]>(SEEDED_COMPENSATION_CASES);
  const [selectedCase, setSelectedCase] = useState<CompensationCase | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active Studio Tab Mode
  const [activeTab, setActiveTab] = useState<'calculator' | 'rr_entitlements' | 'comparables' | 'revisions' | 'overview' | 'demo'>('calculator');

  // RFCTLARR Calculation Engine State
  const [calcResult, setCalcResult] = useState<RFCTLARRCalculationResult>(
    RFCTLARRCalculatorService.getSampleCalculationForParcel('AP-GNT-0128')
  );

  // R&R Entitlements State (Part D)
  const [selectedFamilyId, setSelectedFamilyId] = useState('aff-crda-001');
  const [rrResult, setRrResult] = useState<RREntitlementResult>(
    RFCTLARRCalculatorService.calculateRREntitlement({
      familyId: 'aff-crda-001',
      headName: 'Venkateswara Rao & Co-sharers',
      village: 'Thullur',
      district: 'Guntur',
      isRural: true,
      acquiredAreaAcres: 4.82,
      familyMembersCount: 6,
      isBpl: true,
      isArtisan: true,
      artisanTrade: 'Weaver / Agriculture Worker',
      housingOption: 'CASH_GRANT',
      employmentChoice: 'CASH_GRANT',
    })
  );

  // Revisions State (Part F)
  const [revisions, setRevisions] = useState<CompensationRevision[]>([
    {
      id: 'rev-001',
      calculationId: 'calc-AP-GNT-0128',
      parcelId: 'p-amc-001',
      surveyNo: '128/2',
      revisedBy: 'Venkateswara Rao (Landowner Objection)',
      revisedAt: '2026-02-18 11:30',
      previousTotalRs: 38500000,
      newTotalRs: 41529538,
      revisionReason: 'Owner submitted 2 recent SRO sale deeds within 1 km radius showing higher commercial rate (₹20.5L/acre).',
      status: 'APPROVED',
      collectorNotes: 'Approved by District Collector Guntur based on verified SRO deed #SRO-THR-2023-4812.',
    },
  ]);

  // Demo Stepper State (Part I)
  const [demoStep, setDemoStep] = useState<number>(1);

  // Anomaly Report
  const anomalyReport = anomalyService.analyzeValuationAnomaly(8.75, 2.45);

  const handleDisburseDBT = (c: CompensationCase) => {
    if (currentUser && !permissionService.canExecuteAction(currentUser, 'compensation:disburse')) {
      setToastMessage(`PERMISSION DENIED: Role [${currentUser.badgeLabel}] is not authorized to disburse statutory compensation.`);
      setTimeout(() => setToastMessage(null), 4000);
      return;
    }
    const updated = cases.map((item) =>
      item.id === c.id
        ? {
            ...item,
            paymentStatus: 'PAID' as const,
            paymentRef: `PFMS-2026-${Math.floor(Math.random() * 89999 + 10000)}`,
            pendingDays: 0,
          }
        : item
    );
    setCases(updated);
    if (selectedCase && selectedCase.id === c.id) {
      setSelectedCase({
        ...selectedCase,
        paymentStatus: 'PAID',
        paymentRef: `PFMS-2026-${Math.floor(Math.random() * 89999 + 10000)}`,
        pendingDays: 0,
      });
    }
    setToastMessage(`DBT Payment of ₹${c.totalAssessedLakhs} Lakhs successfully disbursed for ${c.beneficiaryName}!`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Submit Calculation Handler
  const handleAcceptCalculation = () => {
    setToastMessage(`Statutory Compensation of ₹${(calcResult.totalCompensationRs / 100000).toFixed(2)} Lakhs (₹${calcResult.totalCompensationRs.toLocaleString('en-IN')}) accepted and submitted for Collector Approval!`);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Demo Flow Stepper (Part I)
  const runDemoStep = (step: number) => {
    setDemoStep(step);

    if (step === 1) {
      setActiveTab('calculator');
    } else if (step === 2) {
      setActiveTab('calculator');
    } else if (step === 3) {
      setActiveTab('comparables');
    } else if (step === 4) {
      setActiveTab('calculator');
    } else if (step === 5) {
      setActiveTab('calculator');
    } else if (step === 6) {
      setActiveTab('calculator');
    } else if (step === 7) {
      setActiveTab('calculator');
    } else if (step === 8) {
      setActiveTab('calculator');
    } else if (step === 9) {
      handleAcceptCalculation();
      setActiveTab('calculator');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <IndianRupee className="w-6 h-6 text-sky-400" />
            <h2 className="text-lg font-black text-white uppercase tracking-wider">
              AUTOMATIC COMPENSATION CALCULATOR (RFCTLARR ACT 2013)
            </h2>
            <span className="px-2.5 py-0.5 rounded bg-sky-950 text-sky-300 font-mono text-[10px] border border-sky-800 font-bold">
              Schedule I, II & III Statutory Formula
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated Market Valuation &bull; Distance-based Rural Multiplier &bull; 100% Solatium &bull; 12% p.a. Interest &bull; SRO Comparables &bull; R&R Entitlements
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => {
              setActiveTab('demo');
              setDemoStep(1);
            }}
            className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-sky-600 hover:from-amber-600 hover:to-sky-700 text-white font-black text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all"
          >
            <Play className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
            <span>Launch Part I Interactive Demo Stepper &rarr;</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STUDIO SUB-NAVIGATION BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 shadow-md flex items-center justify-between overflow-x-auto gap-2">
        <div className="flex items-center space-x-1 min-w-max text-xs">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              activeTab === 'calculator' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>RFCTLARR Calculator (Part C)</span>
          </button>

          <button
            onClick={() => setActiveTab('rr_entitlements')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              activeTab === 'rr_entitlements' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>R&R Entitlements (Part D)</span>
          </button>

          <button
            onClick={() => setActiveTab('comparables')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              activeTab === 'comparables' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>SRO Comparables (Part H)</span>
          </button>

          <button
            onClick={() => setActiveTab('revisions')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              activeTab === 'revisions' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Appeal & Revisions (Part F)</span>
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              activeTab === 'overview' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>DBT Disbursement Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('demo')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              activeTab === 'demo' ? 'bg-amber-600 text-white shadow-md' : 'bg-slate-800/80 text-amber-400 hover:text-white'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Demo Walkthrough (Part I)</span>
          </button>
        </div>

        {/* Selected Parcel Badge */}
        <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-300 shrink-0 hidden md:flex items-center gap-2">
          <span className="text-slate-500">Parcel:</span>
          <span className="font-bold text-sky-400">AP-GNT-0128 (Survey 128/2)</span>
          <span className="px-1.5 py-0.2 rounded bg-sky-950 text-sky-300 text-[9px] border border-sky-800 font-bold">
            4.82 Acres
          </span>
        </div>
      </div>

      {/* TAB 1: RFCTLARR COMPENSATION CALCULATOR (PART C Wireframe Matching) */}
      {activeTab === 'calculator' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
            <div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
                PART C &bull; RFCTLARR ACT 2013 STATUTORY CALCULATOR
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                COMPENSATION CALCULATION &mdash; Parcel: AP-GNT-0128
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Automated calculation per Schedule I: (Market Value x Multiplier) + Assets + Solatium (100%) + Interest (12% p.a.)
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold text-emerald-400 px-3 py-1.5 rounded bg-emerald-950 border border-emerald-800">
                Total: ₹{(calcResult.totalCompensationRs / 100000).toFixed(2)} Lakhs
              </span>
            </div>
          </div>

          {/* Part C Wireframe Container */}
          <div className="border border-slate-700/80 rounded-xl p-5 bg-slate-950 font-mono space-y-4 shadow-inner text-xs">
            <div className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center justify-between font-sans">
              <span>┌────────────────────────────────────────────────────────┐</span>
              <span className="text-sky-400 font-mono text-xs font-bold">STATUTORY COMPENSATION AWARD SHEET</span>
            </div>

            <div className="space-y-4 font-mono leading-relaxed">
              {/* LAND DETAILS */}
              <div className="space-y-1 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                <div className="font-bold text-sky-300 text-xs font-sans uppercase tracking-wider">LAND DETAILS:</div>
                <div className="text-slate-300">Area: <span className="font-bold text-white">4.82 acres</span></div>
                <div className="text-slate-300">Land Type: <span className="font-bold text-white">Wet (Bagayat)</span></div>
                <div className="text-slate-300">Classification: <span className="font-bold text-white">Agricultural</span></div>
              </div>

              {/* MARKET VALUE */}
              <div className="space-y-1.5 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                <div className="font-bold text-sky-300 text-xs font-sans uppercase tracking-wider">MARKET VALUE:</div>
                <div className="text-slate-300">Circle Rate: <span className="font-bold text-white">₹18,00,000/acre</span></div>
                <div className="text-slate-300">Comparable Sale 1: <span className="font-bold text-white">₹20,50,000/acre</span> <span className="text-slate-500 font-sans text-[10px]">(SRO-THR-2023-4812, 0.8 km)</span></div>
                <div className="text-slate-300">Comparable Sale 2: <span className="font-bold text-white">₹19,80,000/acre</span> <span className="text-slate-500 font-sans text-[10px]">(SRO-THR-2023-5102, 1.4 km)</span></div>
                <div className="text-emerald-400 font-bold border-t border-slate-800/80 pt-1">Average Market Value: ₹19,43,333/acre</div>
                <div className="text-slate-300 pt-1">Multiplier (Rural): <span className="font-bold text-amber-400">2.0x</span> <span className="text-slate-500 font-sans text-[10px]">(Distance to municipality 12.5 km &gt; 10 km)</span></div>
                <div className="text-slate-300">Adjusted Value: <span className="font-bold text-white">₹38,86,667/acre</span></div>
                <div className="text-indigo-300 font-bold pt-1">Total Land Value: ₹1,87,33,733</div>
              </div>

              {/* ASSETS */}
              <div className="space-y-1 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                <div className="font-bold text-sky-300 text-xs font-sans uppercase tracking-wider">ASSETS & ATTACHMENTS:</div>
                <div className="text-slate-300">Structure (House): <span className="font-bold text-white">₹4,50,000</span></div>
                <div className="text-slate-300">Well: <span className="font-bold text-white">₹1,20,000</span></div>
                <div className="text-slate-300">Trees (10 mango): <span className="font-bold text-white">₹75,000</span></div>
                <div className="text-slate-300">Standing Crops: <span className="font-bold text-white">₹45,000</span></div>
              </div>

              {/* SUBTOTAL */}
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-700 flex items-center justify-between text-sm font-bold">
                <span className="text-slate-300 font-sans">SUBTOTAL (Land + Assets):</span>
                <span className="text-white">₹1,94,23,733</span>
              </div>

              {/* STATUTORY ADDITIONS */}
              <div className="space-y-1.5 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                <div className="font-bold text-sky-300 text-xs font-sans uppercase tracking-wider">STATUTORY ADDITIONS:</div>
                <div className="text-slate-300">Solatium (100%): <span className="font-bold text-emerald-400">₹1,87,33,733</span> <span className="text-slate-500 font-sans text-[10px]">(RFCTLARR Act Section 30)</span></div>
                <div className="text-slate-300">Additional Interest (12% × 18 mo): <span className="font-bold text-amber-400">₹33,72,072</span> <span className="text-slate-500 font-sans text-[10px]">(RFCTLARR Act Section 30(3))</span></div>
              </div>

              {/* TOTAL COMPENSATION */}
              <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 p-4 rounded-xl border border-emerald-500 flex flex-col sm:flex-row items-center justify-between gap-2 text-base font-black shadow-xl">
                <span className="text-emerald-300 font-sans uppercase tracking-wider">TOTAL STATUTORY COMPENSATION:</span>
                <span className="text-emerald-400 text-xl font-mono">₹4,15,29,538</span>
              </div>
            </div>

            {/* Action Buttons matching Part C wireframe */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-800 font-sans">
              <button
                onClick={() => {
                  setActiveTab('revisions');
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center space-x-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>[Revise]</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('revisions');
                }}
                className="px-4 py-2 bg-amber-950 hover:bg-amber-900 text-amber-300 font-bold text-xs rounded-xl border border-amber-800 flex items-center space-x-1.5"
              >
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>[Request Review]</span>
              </button>

              <button
                onClick={handleAcceptCalculation}
                className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>[Accept & Submit for Approval]</span>
              </button>
            </div>

            <div className="text-sm font-bold text-slate-200 border-t border-slate-800 pt-2 text-right font-sans">
              <span>└────────────────────────────────────────────────────────┘</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: R&R ENTITLEMENT CALCULATOR (PART D) */}
      {activeTab === 'rr_entitlements' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
              PART D &bull; R&R ENTITLEMENT ENGINE (SCHEDULES II & III)
            </span>
            <h3 className="text-lg font-black text-white mt-1">
              REHABILITATION & RESETTLEMENT FAMILY ENTITLEMENT CALCULATOR
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated computation per Schedule II & III of RFCTLARR Act 2013 for displaced families
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Input Selector */}
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-4">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Select Displaced Family
              </h4>

              <select
                value={selectedFamilyId}
                onChange={(e) => setSelectedFamilyId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-xs font-bold"
              >
                <option value="aff-crda-001">Venkateswara Rao & Family (Thullur)</option>
                <option value="aff-crda-002">Krishna Murthy Family (Velagapudi)</option>
                <option value="aff-crda-003">Lakshmi Devi W/o Ramaiah (Mandadam)</option>
              </select>

              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2 text-xs">
                <div className="text-slate-400">Head of Family: <span className="font-bold text-white">{rrResult.headName}</span></div>
                <div className="text-slate-400">Location: <span className="font-bold text-white">Thullur Mandal, Guntur</span></div>
                <div className="text-slate-400">Acquired Area: <span className="font-bold text-sky-400">4.82 Acres</span></div>
                <div className="text-slate-400">BPL Status: <span className="font-bold text-emerald-400">Verified BPL Card</span></div>
                <div className="text-slate-400">Artisan Trade: <span className="font-bold text-indigo-300">Agricultural Weaver</span></div>
              </div>
            </div>

            {/* Right: R&R Breakdown Table */}
            <div className="lg:col-span-2 bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                  RFCTLARR Schedule II & III Line-Item Entitlements
                </h4>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  Total R&R Package: ₹{rrResult.totalRREntitlementRs.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between bg-slate-900 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-300 font-sans">1. Housing Construction / Allotment Grant:</span>
                  <span className="text-white font-bold">₹{rrResult.housingGrantRs.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-300 font-sans">2. Land-for-Land Allotment (25% of Acquired):</span>
                  <span className="text-sky-300 font-bold">{rrResult.landForLandAreaAcres} Acres</span>
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-300 font-sans">3. Subsistence Allowance (₹3,000 x 12 months):</span>
                  <span className="text-white font-bold">₹{rrResult.subsistenceAllowanceRs.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-300 font-sans">4. Transportation / Shifting Allowance:</span>
                  <span className="text-white font-bold">₹{rrResult.transportationAllowanceRs.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-300 font-sans">5. One-Time Resettlement Grant:</span>
                  <span className="text-white font-bold">₹{rrResult.resettlementGrantRs.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-300 font-sans">6. Cattle Shed / Petty Shop Grant:</span>
                  <span className="text-white font-bold">₹{rrResult.cattleShedShopGrantRs.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-300 font-sans">7. Rural Artisan Skill Training Grant:</span>
                  <span className="text-white font-bold">₹{rrResult.artisanTrainingGrantRs.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between bg-slate-900 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-300 font-sans">8. Employment Choice (1 Job or Cash Grant):</span>
                  <span className="text-emerald-400 font-bold">₹{rrResult.employmentGrantRs.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between bg-emerald-950/80 p-3 rounded border border-emerald-800 font-black text-sm">
                  <span className="text-emerald-300 font-sans">TOTAL FAMILY R&R PACKAGE:</span>
                  <span className="text-emerald-400">₹{rrResult.totalRREntitlementRs.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SRO COMPARABLES MANAGER (PART H) */}
      {activeTab === 'comparables' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
              PART H &bull; SUB-REGISTRAR COMPARABLES MANAGEMENT
            </span>
            <h3 className="text-lg font-black text-white mt-1">
              SUB-REGISTRAR SALE DEEDS COMPARABLES & WEIGHTING ENGINE
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Integrated with Sub-Registrar Office (SRO) deed registration data weighted by recency and distance
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950 font-mono text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">SRO Reg No</th>
                  <th className="p-3">Location & Vicinity</th>
                  <th className="p-3">Sale Date</th>
                  <th className="p-3">Area</th>
                  <th className="p-3">Per Acre Rate</th>
                  <th className="p-3">Distance</th>
                  <th className="p-3">Recency Wt</th>
                  <th className="p-3">Distance Wt</th>
                  <th className="p-3 text-right">Combined Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {calcResult.breakdownItems ? (
                  [
                    { reg: 'SRO-THR-2023-4812', loc: 'Thullur Survey 125/1', date: '10-Nov-2023', area: '2.10a', rate: '₹20,50,000', dist: '0.8 km', rw: '0.90', dw: '1.00', cw: '0.94' },
                    { reg: 'SRO-THR-2023-5102', loc: 'Velagapudi Survey 140/3', date: '18-Sep-2023', area: '3.50a', rate: '₹19,80,000', dist: '1.4 km', rw: '0.80', dw: '0.90', cw: '0.84' },
                    { reg: 'SRO-THR-2023-3910', loc: 'Mandadam Survey 201/A', date: '05-Aug-2023', area: '1.80a', rate: '₹18,00,000', dist: '2.2 km', rw: '0.80', dw: '0.80', cw: '0.80' },
                  ].map((c) => (
                    <tr key={c.reg} className="hover:bg-slate-900/50">
                      <td className="p-3 text-indigo-400 font-bold">{c.reg}</td>
                      <td className="p-3 text-white font-sans font-bold">{c.loc}</td>
                      <td className="p-3 text-slate-300">{c.date}</td>
                      <td className="p-3 text-slate-300">{c.area}</td>
                      <td className="p-3 text-emerald-400 font-bold">{c.rate}/acre</td>
                      <td className="p-3 text-amber-400">{c.dist}</td>
                      <td className="p-3 text-slate-400">{c.rw}</td>
                      <td className="p-3 text-slate-400">{c.dw}</td>
                      <td className="p-3 text-right font-bold text-sky-400">{c.cw}</td>
                    </tr>
                  ))
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: APPEAL & REVISIONS (PART F) */}
      {activeTab === 'revisions' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
              PART F &bull; APPEAL & REVISION WORKFLOW
            </span>
            <h3 className="text-lg font-black text-white mt-1">
              BENEFICIARY APPEAL & COLLECTOR REVISION TRACKER
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Tracks valuation objections, re-assessments with new comparables, and District Collector final approvals
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950 font-mono text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Revision ID</th>
                  <th className="p-3">Survey No</th>
                  <th className="p-3">Submitted By</th>
                  <th className="p-3">Previous Award</th>
                  <th className="p-3">Revised Award</th>
                  <th className="p-3">Revision Reason</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {revisions.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/50">
                    <td className="p-3 text-indigo-400 font-bold">{r.id}</td>
                    <td className="p-3 text-white font-bold">Survey {r.surveyNo}</td>
                    <td className="p-3 text-slate-300 font-sans">{r.revisedBy}</td>
                    <td className="p-3 text-slate-400">₹{(r.previousTotalRs / 100000).toFixed(2)} L</td>
                    <td className="p-3 text-emerald-400 font-bold">₹{(r.newTotalRs / 100000).toFixed(2)} L</td>
                    <td className="p-3 text-slate-300 font-sans text-[11px]">{r.revisionReason}</td>
                    <td className="p-3 text-right">
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-800 text-[10px]">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: OVERVIEW & ANOMALY ENGINE */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
              <div className="text-[10px] font-bold text-slate-400 uppercase">1. Total Assessed</div>
              <div className="text-base font-black text-white font-mono mt-1">₹42,820 Cr</div>
              <div className="text-[9px] text-slate-500 mt-0.5">Statutory Award Baseline</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
              <div className="text-[10px] font-bold text-indigo-400 uppercase">2. Collector Approved</div>
              <div className="text-base font-black text-indigo-300 font-mono mt-1">₹38,450 Cr</div>
              <div className="text-[9px] text-indigo-400 mt-0.5">89.7% Approved</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
              <div className="text-[10px] font-bold text-sky-400 uppercase">3. Sanctioned</div>
              <div className="text-base font-black text-sky-300 font-mono mt-1">₹35,120 Cr</div>
              <div className="text-[9px] text-sky-400 mt-0.5">82.0% Sanctioned</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
              <div className="text-[10px] font-bold text-amber-400 uppercase">4. Payment Initiated</div>
              <div className="text-base font-black text-amber-300 font-mono mt-1">₹32,800 Cr</div>
              <div className="text-[9px] text-amber-400 mt-0.5">76.5% In Transit</div>
            </div>

            <div className="bg-emerald-950/60 border border-emerald-800 rounded-xl p-4 shadow-xl">
              <div className="text-[10px] font-bold text-emerald-300 uppercase">5. Disbursed</div>
              <div className="text-base font-black text-emerald-400 font-mono mt-1">₹31,204 Cr</div>
              <div className="text-[9px] text-emerald-300 mt-0.5">72.8% Credited</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
              <div className="text-[10px] font-bold text-red-400 uppercase">6. Pending Disbursal</div>
              <div className="text-base font-black text-red-300 font-mono mt-1">₹11,616 Cr</div>
              <div className="text-[9px] text-red-400 mt-0.5">27.2% Pending</div>
            </div>
          </div>

          {/* Cases Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-3">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Landowner Compensation Disbursement Cases ({cases.length})
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                  <tr>
                    <th className="p-3">Case ID</th>
                    <th className="p-3">Parcel</th>
                    <th className="p-3">Beneficiary</th>
                    <th className="p-3">Assessed</th>
                    <th className="p-3">Approved</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-mono">
                  {cases.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/50">
                      <td className="p-3 font-bold text-white">{c.id}</td>
                      <td className="p-3 font-sans text-sky-400 font-bold">Survey {c.surveyNo}</td>
                      <td className="p-3 font-sans text-white">{c.beneficiaryName}</td>
                      <td className="p-3 text-slate-200">₹{c.totalAssessedLakhs} L</td>
                      <td className="p-3 text-emerald-400 font-bold">₹{c.approvedAmountLakhs} L</td>
                      <td className="p-3 font-sans">
                        <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold text-[10px]">
                          {c.paymentStatus}
                        </span>
                      </td>
                      <td className="p-3 text-right font-sans">
                        <button
                          onClick={() => handleDisburseDBT(c)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded"
                        >
                          Disburse DBT
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: 9-STEP INTERACTIVE DEMO WALKTHROUGH (PART I) */}
      {activeTab === 'demo' && (
        <div className="bg-slate-900 border border-amber-900/80 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-800/40 pb-4 gap-3">
            <div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded bg-amber-500 text-slate-950">
                PART I &bull; DEMO FLOW WALKTHROUGH
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                9-STEP RFCTLARR COMPENSATION CALCULATOR DEMO
              </h3>
            </div>

            <div className="flex items-center space-x-2">
              <button
                disabled={demoStep === 1}
                onClick={() => runDemoStep(demoStep - 1)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg border border-slate-700"
              >
                &larr; Prev Step
              </button>
              <span className="text-xs font-mono font-bold text-amber-400 px-2">
                Step {demoStep} of 9
              </span>
              <button
                disabled={demoStep === 9}
                onClick={() => runDemoStep(demoStep + 1)}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow"
              >
                Next Step &rarr;
              </button>
            </div>
          </div>

          {/* Stepper Visual Bar */}
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 text-center text-[10px] font-mono font-bold">
            {[
              '1. Open Calc',
              '2. Auto-fill',
              '3. SRO Deeds',
              '4. Market Rate',
              '5. Multiplier',
              '6. Assets Value',
              '7. Solatium',
              '8. Total Award',
              '9. Accept & Submit',
            ].map((st, i) => (
              <div
                key={i}
                onClick={() => runDemoStep(i + 1)}
                className={`p-2 rounded-lg cursor-pointer border transition-all ${
                  demoStep === i + 1
                    ? 'bg-amber-600 text-white border-amber-400 shadow-lg scale-105'
                    : demoStep > i + 1
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    : 'bg-slate-950 text-slate-500 border-slate-800'
                }`}
              >
                {st}
              </div>
            ))}
          </div>

          {/* Step Active Card */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-amber-400 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>
                Demonstrating Step {demoStep}: {
                  [
                    'LAO opens compensation calculator for parcel AP-GNT-0128',
                    'System auto-fills area (4.82 acres), land type (Wet Bagayat)',
                    'Chooses from 3 comparable sales from Sub-Registrar feed',
                    'System computes weighted market value (₹19,43,333/acre)',
                    'Applies rural distance multiplier (>10km = 2.0x)',
                    'Adds assets (House ₹4.5L, Well ₹1.2L), trees (₹75k), standing crops (₹45k)',
                    'Computes 100% Solatium (₹1,87,33,733) and 12% p.a. Additional Interest (₹33,72,072)',
                    'Displays final compensation breakdown matching exact wireframe (₹4,15,29,538)',
                    'LAO accepts and submits for Collector approval',
                  ][demoStep - 1]
                }
              </span>
            </h4>
            <p className="text-xs text-slate-300">
              {
                [
                  'LAO accesses the RFCTLARR Compensation Calculator studio for parcel AP-GNT-0128 (Survey 128/2, Thullur).',
                  'The calculation engine pulls verified land record attributes: 4.82 acres, Wet (Bagayat) agricultural classification.',
                  'System loads SRO registered sale deeds within 2 km radius (₹20,50,000/acre, ₹19,80,000/acre, ₹18,00,000/acre).',
                  'System evaluates the market value baseline: ₹19,43,333 per acre.',
                  'Applies RFCTLARR Section 26 distance-based rural factor: 2.0x multiplier for distance >10 km from municipality.',
                  'Incorporates PWD & Agricultural valuation reports: Structure ₹4.5L, Open Well ₹1.2L, 10 Mango Trees ₹75k, Crops ₹45k.',
                  'Calculates RFCTLARR Section 30 statutory additions: 100% Solatium (₹1,87,33,733) and 12% p.a. Additional Interest for 18 months (₹33,72,072).',
                  'Renders the final statutory award calculation sheet matching the exact Part C wireframe: ₹4,15,29,538.',
                  'LAO submits the completed award calculation sheet for District Collector approval and PFMS DBT treasury sanction.',
                ][demoStep - 1]
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
