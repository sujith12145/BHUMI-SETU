import React, { useState } from 'react';
import {
  Scale,
  Building2,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  ArrowRight,
  Upload,
  UserCheck,
  ShieldAlert,
  FileCheck2,
  ExternalLink,
  Search,
  Filter,
  Check,
  RefreshCw,
  Landmark,
  FileSpreadsheet,
  Layers,
  Sparkles,
  PhoneCall,
  Lock,
  Unlock,
} from 'lucide-react';
import { UserSession } from '../auth/types';
import { PARCELS_DATA } from '../data/mockData';
import { encumbranceService } from '../services/encumbrance/encumbranceService';
import {
  Encumbrance,
  EncumbranceType,
  EncumbranceStatus,
  ResolutionStage,
  ENCUMBRANCE_TYPE_LABELS,
  RESOLUTION_STAGE_STEPS,
  SQL_SCHEMA_DDL,
} from '../services/encumbrance/types';
import { PossessionGateService } from '../services/possession/gate';

interface EncumbranceManagementProps {
  onNavigateTab: (tab: any) => void;
  currentUser?: UserSession | null;
}

export type EncumbranceSubTab = 'dashboard' | 'register' | 'workflow' | 'parcel-view' | 'demo-flow' | 'schema';

export const EncumbranceManagement: React.FC<EncumbranceManagementProps> = ({
  onNavigateTab,
  currentUser = null,
}) => {
  const [activeTab, setActiveTab] = useState<EncumbranceSubTab>('dashboard');
  const [selectedParcelId, setSelectedParcelId] = useState<string>('p-10293');
  const [selectedEncumbranceId, setSelectedEncumbranceId] = useState<string>('ENC-SBI-0128');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form State for Part A (Registration)
  const [regParcelId, setRegParcelId] = useState<string>('p-10293');
  const [regType, setRegType] = useState<EncumbranceType>('MORTGAGE');
  const [regHolderName, setRegHolderName] = useState<string>('State Bank of India (Guntur Branch)');
  const [regHolderContact, setRegHolderContact] = useState<string>('+91 863 2234911 / sbi.guntur@sbi.co.in');
  const [regAmount, setRegAmount] = useState<string>('1250000');
  const [regDate, setRegDate] = useState<string>('2022-03-15');
  const [regNumber, setRegNumber] = useState<string>('SRO-GNT-2022-1234');
  const [regDocUrl, setRegDocUrl] = useState<string>('https://bhumi-setu.gov.in/docs/mortgage-sbi-1282.pdf');
  const [regExpiryDate, setRegExpiryDate] = useState<string>('2032-03-14');
  const [regStatus, setRegStatus] = useState<EncumbranceStatus>('ACTIVE');

  // Workflow State for Part B
  const [wfNotes, setWfNotes] = useState<string>('');
  const [wfSettlementAmount, setWfSettlementAmount] = useState<string>('1250000');
  const [wfNocUrl, setWfNocUrl] = useState<string>('https://bhumi-setu.gov.in/docs/noc-sbi-guntur-signed.pdf');
  const [wfOfficer, setWfOfficer] = useState<string>('K. Venkateshwarlu (LAO Guntur)');
  const [wfBankRef, setWfBankRef] = useState<string>('SBI-NOC-2026-AP-8812');

  // Demo Flow State for Part H (11 Steps)
  const [demoStep, setDemoStep] = useState<number>(1);

  const summary = encumbranceService.getEncumbranceSummary('proj-nh48');
  const allEncumbrances = encumbranceService.getAllEncumbrances();
  const targetParcelEncumbrances = encumbranceService.getEncumbrancesByParcel(selectedParcelId);
  const selectedEncumbrance = encumbranceService.getEncumbranceById(selectedEncumbranceId) || allEncumbrances[0];

  const showNotification = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parcel = PARCELS_DATA.find((p) => p.id === regParcelId) || PARCELS_DATA[0];

    const newEnc = encumbranceService.registerEncumbrance(
      {
        parcelId: parcel.id,
        surveyNo: parcel.surveyNo,
        village: parcel.village,
        projectId: parcel.projectId,
        encumbranceType: regType,
        holderName: regHolderName,
        holderContact: regHolderContact,
        amount: regAmount ? parseFloat(regAmount) : undefined,
        registrationDate: regDate,
        registrationNumber: regNumber,
        documentUrl: regDocUrl,
        expiryDate: regExpiryDate || undefined,
        status: regStatus,
        resolutionNotes: 'Encumbrance newly registered via Sub-Registrar verification form.',
        officerResponsible: currentUser?.name || 'Revenue Officer',
      },
      currentUser
    );

    showNotification(`✅ Encumbrance ${newEnc.id} successfully registered for Survey ${parcel.surveyNo}!`);
    setSelectedEncumbranceId(newEnc.id);
    setSelectedParcelId(parcel.id);
    setActiveTab('parcel-view');
  };

  const handleAdvanceWorkflow = (newStage: ResolutionStage) => {
    if (!selectedEncumbrance) return;
    const res = encumbranceService.updateResolutionStage(
      selectedEncumbrance.id,
      newStage,
      wfNotes || `Advanced resolution stage to ${newStage}`,
      currentUser,
      {
        nocUrl: newStage === 'RESOLVED' ? wfNocUrl : undefined,
        settlementAmount: wfSettlementAmount ? parseFloat(wfSettlementAmount) : undefined,
        bankConfirmationRef: wfBankRef,
        officerResponsible: wfOfficer,
      }
    );

    if (res.success) {
      showNotification(`🎉 Encumbrance advanced to stage: ${newStage}!`);
      setWfNotes('');
    }
  };

  // Execute Step for Demo Stepper (Part H)
  const handleExecuteDemoStep = (stepNumber: number) => {
    setDemoStep(stepNumber);
    if (stepNumber === 1) {
      setSelectedParcelId('p-10293');
      showNotification('Step 1: Revenue Officer detects active mortgage on Survey 128/2 via Sub-Registrar records.');
    } else if (stepNumber === 2) {
      setRegParcelId('p-10293');
      setRegHolderName('State Bank of India (Guntur Branch)');
      setRegAmount('1250000');
      showNotification('Step 2: Mortgage details registered with SBI loan credentials.');
    } else if (stepNumber === 3) {
      setRegDocUrl('https://bhumi-setu.gov.in/docs/mortgage-deed-sbi.pdf');
      showNotification('Step 3: SBI Mortgage Deed uploaded to immutable document vault.');
    } else if (stepNumber === 4) {
      setActiveTab('parcel-view');
      setSelectedParcelId('p-10293');
      showNotification('Step 4: LAO opens parcel AP-GNT-0128 → sees active SBI Mortgage.');
    } else if (stepNumber === 5) {
      onNavigateTab('compensation');
      showNotification('Step 5: Compensation calculation shows ₹12.50 Lakhs bank escrow deduction.');
    } else if (stepNumber === 6) {
      onNavigateTab('possession');
      showNotification('Step 6: Possession gate blocked due to Rule 5: ENCUMBRANCE_RESOLVED.');
    } else if (stepNumber === 7) {
      setActiveTab('workflow');
      setSelectedEncumbranceId('ENC-SBI-0128');
      handleAdvanceWorkflow('NEGOTIATION');
      showNotification('Step 7: LAO contacts SBI & negotiates settlement amount of ₹12.50 Lakhs.');
    } else if (stepNumber === 8) {
      setWfNocUrl('https://bhumi-setu.gov.in/docs/noc-sbi-signed.pdf');
      showNotification('Step 8: Uploaded No-Objection Certificate (NOC) from SBI.');
    } else if (stepNumber === 9) {
      handleAdvanceWorkflow('RESOLVED');
      showNotification('Step 9: Encumbrance marked RESOLVED with zero outstanding dues.');
    } else if (stepNumber === 10) {
      onNavigateTab('possession');
      showNotification('Step 10: Possession gate UNBLOCKED! All statutory pre-conditions satisfied.');
    } else if (stepNumber === 11) {
      onNavigateTab('audit');
      showNotification('Step 11: End-to-end Encumbrance resolution audit trail entry complete.');
    }
  };

  const gateResp = PossessionGateService.canTakePossession(selectedParcelId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans text-left">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Scale className="w-6 h-6 text-amber-400" />
            <h2 className="text-lg font-black text-white">BHUMI-SETU — ENCUMBRANCE & MORTGAGE TRACKING MODULE</h2>
            <span className="px-2.5 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] border border-amber-800 font-bold">
              RFCTLARR Statutory Clearance
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Mortgages, Leases, Liens, Easements & Sub-Registrar NOC Resolution Workflow Engine
          </p>
        </div>

        {/* Sub-Tab Navigation Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'dashboard', label: '📊 Summary Dashboard' },
            { id: 'register', label: '➕ Register Encumbrance' },
            { id: 'workflow', label: '⚡ Resolution Workflow' },
            { id: 'parcel-view', label: '📍 Parcel View' },
            { id: 'demo-flow', label: '🚀 Demo Flow (11 Steps)' },
            { id: 'schema', label: '💾 DB Schema' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as EncumbranceSubTab)}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="bg-amber-950 border border-amber-800 text-amber-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-amber-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* ================================================== */}
      {/* PART G: DASHBOARD VIEW */}
      {/* ================================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Exact Requirements Grid: PART G */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  ENCUMBRANCE SUMMARY — NH-48 Corridor Project
                </h3>
                <p className="text-xs text-slate-400">Sub-Registrar Encumbrance Metrics & Settlement Valuations</p>
              </div>
              <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 font-mono text-xs font-bold border border-indigo-800">
                Total Settlement Amount: ₹{summary.totalSettlementAmountLakhs / 100} Cr (₹{summary.totalSettlementAmountLakhs} Lakhs)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Encumbered Parcels</div>
                <div className="text-2xl font-black text-white font-mono mt-1">{summary.totalEncumberedParcels}</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Title Blocked</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-red-900/60">
                <div className="text-[10px] font-bold text-red-400 uppercase">Mortgages</div>
                <div className="text-2xl font-black text-red-300 font-mono mt-1">{summary.mortgages}</div>
                <div className="text-[9px] text-red-400 mt-0.5">Bank / NBFC Dues</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-amber-900/60">
                <div className="text-[10px] font-bold text-amber-400 uppercase">Leases</div>
                <div className="text-2xl font-black text-amber-300 font-mono mt-1">{summary.leases}</div>
                <div className="text-[9px] text-amber-400 mt-0.5">Tenancy Rights</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-sky-900/60">
                <div className="text-[10px] font-bold text-sky-400 uppercase">Liens</div>
                <div className="text-2xl font-black text-sky-300 font-mono mt-1">{summary.liens}</div>
                <div className="text-[9px] text-sky-400 mt-0.5">Revenue / Tax Claims</div>
              </div>

              <div className="bg-emerald-950/60 p-4 rounded-xl border border-emerald-800">
                <div className="text-[10px] font-bold text-emerald-300 uppercase">Resolved</div>
                <div className="text-2xl font-black text-emerald-400 font-mono mt-1">{summary.resolved}</div>
                <div className="text-[9px] text-emerald-300 mt-0.5">NOC Clear</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-amber-900/80">
                <div className="text-[10px] font-bold text-amber-300 uppercase">Pending</div>
                <div className="text-2xl font-black text-amber-400 font-mono mt-1">{summary.pending}</div>
                <div className="text-[9px] text-amber-300 mt-0.5">In Negotiation</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-indigo-900/60">
                <div className="text-[10px] font-bold text-indigo-300 uppercase">Settlement Pool</div>
                <div className="text-lg font-black text-indigo-300 font-mono mt-1">₹2.4 Cr</div>
                <div className="text-[9px] text-indigo-400 mt-0.5">Escrow Allocated</div>
              </div>
            </div>
          </div>

          {/* Registered Encumbrances Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-3">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                All Project Encumbrances ({allEncumbrances.length})
              </h3>
              <button
                onClick={() => setActiveTab('register')}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-lg shadow flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Encumbrance</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                  <tr>
                    <th className="p-3">Encumbrance ID</th>
                    <th className="p-3">Parcel & Survey</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Holder Name</th>
                    <th className="p-3">Reg No & Date</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Workflow Stage</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-mono">
                  {allEncumbrances.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-800/50 transition-all">
                      <td className="p-3 font-bold text-white">{e.id}</td>
                      <td className="p-3 font-sans">
                        <div className="font-bold text-sky-400">Survey {e.surveyNo}</div>
                        <div className="text-[10px] text-slate-400">{e.village}</div>
                      </td>
                      <td className="p-3 font-sans">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-[10px] font-bold border border-slate-700">
                          {e.encumbranceType}
                        </span>
                      </td>
                      <td className="p-3 font-sans">
                        <div className="font-bold text-white">{e.holderName}</div>
                        <div className="text-[10px] text-slate-400">{e.holderContact}</div>
                      </td>
                      <td className="p-3 text-slate-300">
                        <div>{e.registrationNumber}</div>
                        <div className="text-[10px] text-slate-500">{e.registrationDate}</div>
                      </td>
                      <td className="p-3 font-bold text-amber-400">
                        {e.amount ? `₹${(e.amount / 100000).toFixed(2)} L` : 'N/A'}
                      </td>
                      <td className="p-3 font-sans">
                        <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 text-[10px] font-mono font-bold border border-indigo-800">
                          {e.resolutionStage}
                        </span>
                      </td>
                      <td className="p-3 font-sans">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            e.status === 'RESOLVED'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-red-950 text-red-300 border border-red-800'
                          }`}
                        >
                          {e.status}
                        </span>
                      </td>
                      <td className="p-3 text-right font-sans">
                        <button
                          onClick={() => {
                            setSelectedEncumbranceId(e.id);
                            setSelectedParcelId(e.parcelId);
                            setActiveTab('workflow');
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] rounded border border-slate-700"
                        >
                          Manage →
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

      {/* ================================================== */}
      {/* PART A: ENCUMBRANCE REGISTRATION FORM (/encumbrances/new) */}
      {/* ================================================== */}
      {activeTab === 'register' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-5 max-w-3xl mx-auto">
          <div className="border-b border-slate-800 pb-3">
            <span className="px-2.5 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800">
              ROUTE: /encumbrances/new
            </span>
            <h3 className="text-lg font-black text-white mt-1">PART A: ENCUMBRANCE REGISTRATION FORM</h3>
            <p className="text-xs text-slate-400">
              Record new bank mortgage, lease, lien, easement, court attachment, or co-op charge.
            </p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Linked Parcel ID */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Select Linked Parcel ID *:</label>
                <select
                  value={regParcelId}
                  onChange={(e) => setRegParcelId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                >
                  {PARCELS_DATA.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} &bull; Survey {p.surveyNo} ({p.village}, {p.district})
                    </option>
                  ))}
                </select>
              </div>

              {/* Encumbrance Type */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Encumbrance Type *:</label>
                <select
                  value={regType}
                  onChange={(e) => setRegType(e.target.value as EncumbranceType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                >
                  <option value="MORTGAGE">Mortgage (Bank/NBFC)</option>
                  <option value="LEASE">Lease (Agricultural/Commercial)</option>
                  <option value="LIEN">Lien (Government/Private)</option>
                  <option value="EASEMENT">Easement (Right of way)</option>
                  <option value="ATTACHMENT">Attachment (Court order)</option>
                  <option value="CHARGE">Charge (Co-operative society)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Holder Name */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Holder Name (Bank / Person / Institution) *:</label>
                <input
                  type="text"
                  required
                  value={regHolderName}
                  onChange={(e) => setRegHolderName(e.target.value)}
                  placeholder="e.g. State Bank of India, Ramesh Reddy"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                />
              </div>

              {/* Holder Contact */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Holder Contact Details:</label>
                <input
                  type="text"
                  value={regHolderContact}
                  onChange={(e) => setRegHolderContact(e.target.value)}
                  placeholder="Phone / Email / Nodal Office"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Amount */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Encumbrance Amount (₹):</label>
                <input
                  type="number"
                  value={regAmount}
                  onChange={(e) => setRegAmount(e.target.value)}
                  placeholder="e.g. 1250000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-amber-400 font-mono font-bold"
                />
              </div>

              {/* Registration Date */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Registration Date *:</label>
                <input
                  type="date"
                  required
                  value={regDate}
                  onChange={(e) => setRegDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono"
                />
              </div>

              {/* Registration Number */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Reg Number (Sub-Registrar) *:</label>
                <input
                  type="text"
                  required
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  placeholder="e.g. SRO-GNT-2022-1234"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Document Upload */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Document Upload (Deed / Agreement URL):</label>
                <input
                  type="text"
                  value={regDocUrl}
                  onChange={(e) => setRegDocUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sky-400 font-mono text-[11px]"
                />
              </div>

              {/* Expiry Date */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Expiry Date (if applicable):</label>
                <input
                  type="date"
                  value={regExpiryDate}
                  onChange={(e) => setRegExpiryDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono"
                />
              </div>
            </div>

            {/* Status */}
            <div className="space-y-1">
              <label className="text-slate-400 font-bold">Initial Encumbrance Status *:</label>
              <select
                value={regStatus}
                onChange={(e) => setRegStatus(e.target.value as EncumbranceStatus)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
              >
                <option value="ACTIVE">ACTIVE (Outstanding Dues / Title Blocked)</option>
                <option value="RESOLVED">RESOLVED (NOC Received / Cleared)</option>
                <option value="DISPUTED">DISPUTED (Contested in Court / Tribunal)</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-amber-600 hover:bg-amber-500 text-white font-black text-xs rounded-lg shadow flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>REGISTER ENCUMBRANCE ENTRY</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================================================== */}
      {/* PART B: ENCUMBRANCE RESOLUTION WORKFLOW */}
      {/* ================================================== */}
      {activeTab === 'workflow' && selectedEncumbrance && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold">
                  {selectedEncumbrance.id} &bull; {selectedEncumbrance.encumbranceType}
                </span>
                <h3 className="text-xl font-black text-white mt-1">{selectedEncumbrance.holderName}</h3>
                <div className="text-xs text-slate-400 mt-0.5">
                  Survey No {selectedEncumbrance.surveyNo} ({selectedEncumbrance.village}) &bull; Reg No: {selectedEncumbrance.registrationNumber}
                </div>
              </div>

              <div className="text-right font-mono">
                <div className="text-xs text-slate-400 font-sans">Claimed Amount</div>
                <div className="text-xl font-black text-amber-400">
                  {selectedEncumbrance.amount ? `₹${(selectedEncumbrance.amount / 100000).toFixed(2)} Lakhs` : 'N/A'}
                </div>
              </div>
            </div>

            {/* 5-Stage Stepper Bar: PART B */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                STATUTORY RESOLUTION STAGE PIPELINE: DETECTED → NOTIFIED → NEGOTIATION → SETTLED → RESOLVED
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {RESOLUTION_STAGE_STEPS.map((step, idx) => {
                  const isCurrent = selectedEncumbrance.resolutionStage === step.stage;
                  const isPast =
                    RESOLUTION_STAGE_STEPS.findIndex((s) => s.stage === selectedEncumbrance.resolutionStage) >= idx;

                  return (
                    <div
                      key={step.stage}
                      onClick={() => handleAdvanceWorkflow(step.stage)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isCurrent
                          ? 'bg-amber-950/80 border-amber-500 text-amber-200 ring-2 ring-amber-500/30'
                          : isPast
                          ? 'bg-slate-900 border-emerald-800/80 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="font-bold text-xs">{step.label}</div>
                      <div className="text-[10px] mt-1 line-clamp-2">{step.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Workflow Action Panel & History Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Advance Stage Form */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
                Advance Stage & Update Communication Log
              </h3>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-bold">Officer Responsible:</label>
                    <input
                      type="text"
                      value={wfOfficer}
                      onChange={(e) => setWfOfficer(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-bold">Agreed Settlement Amount (₹):</label>
                    <input
                      type="number"
                      value={wfSettlementAmount}
                      onChange={(e) => setWfSettlementAmount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-amber-400 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-bold">No-Objection Certificate (NOC Upload URL):</label>
                    <input
                      type="text"
                      value={wfNocUrl}
                      onChange={(e) => setWfNocUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sky-300 font-mono text-[11px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-bold">Bank Escalation / Ref Confirmation:</label>
                    <input
                      type="text"
                      value={wfBankRef}
                      onChange={(e) => setWfBankRef(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-indigo-300 font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold">Communication Log & Case Notes:</label>
                  <textarea
                    rows={3}
                    value={wfNotes}
                    onChange={(e) => setWfNotes(e.target.value)}
                    placeholder="Enter discussion notes, bank meeting details, or NOC clearance terms..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-medium"
                  />
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => handleAdvanceWorkflow('NOTIFIED')}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold rounded-lg border border-slate-700"
                  >
                    Mark NOTIFIED
                  </button>
                  <button
                    onClick={() => handleAdvanceWorkflow('NEGOTIATION')}
                    className="px-3 py-1.5 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 font-bold rounded-lg border border-indigo-800"
                  >
                    Set NEGOTIATION
                  </button>
                  <button
                    onClick={() => handleAdvanceWorkflow('SETTLED')}
                    className="px-3 py-1.5 bg-amber-950 hover:bg-amber-900 text-amber-300 font-bold rounded-lg border border-amber-800"
                  >
                    Mark SETTLED
                  </button>
                  <button
                    onClick={() => handleAdvanceWorkflow('RESOLVED')}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Upload NOC & Mark RESOLVED</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Audit Log / History */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
                Communication & Action Log
              </h3>

              <div className="space-y-3 text-xs max-h-72 overflow-y-auto pr-1">
                {encumbranceService.getHistory(selectedEncumbrance.id).map((h) => (
                  <div key={h.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 font-mono">
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>{h.createdAt.substring(0, 16).replace('T', ' ')}</span>
                      <span className="text-indigo-400 font-bold">{h.stage}</span>
                    </div>
                    <div className="font-bold text-white font-sans">{h.action}</div>
                    <div className="text-[11px] text-slate-300 font-sans">{h.notes}</div>
                    <div className="text-[9px] text-slate-500 font-sans">By: {h.actorName} ({h.actorRole})</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART C: PARCEL-LEVEL ENCUMBRANCE VIEW */}
      {/* ================================================== */}
      {activeTab === 'parcel-view' && (
        <div className="space-y-5 max-w-3xl mx-auto">
          {/* Parcel Selector */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex items-center justify-between">
            <div className="text-xs font-bold text-slate-300">Select Parcel for Encumbrance Inspection:</div>
            <select
              value={selectedParcelId}
              onChange={(e) => setSelectedParcelId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
            >
              {PARCELS_DATA.map((p) => (
                <option key={p.id} value={p.id}>
                  Parcel {p.ulpin} &bull; Survey {p.surveyNo} ({p.village})
                </option>
              ))}
            </select>
          </div>

          {/* EXACT CARD DESIGN FROM PART C SPEC */}
          <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl overflow-hidden shadow-2xl space-y-0">
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                ENCUMBRANCES — Parcel AP-GNT-0128 (Survey {selectedParcelId === 'p-10293' ? '128/2' : '132/C'})
              </h3>
              <span className="text-xs font-mono text-slate-400">
                {targetParcelEncumbrances.filter((e) => e.status === 'ACTIVE').length} Active Blockers
              </span>
            </div>

            <div className="p-5 space-y-4">
              {/* Item 1: MORTGAGE */}
              <div className="bg-slate-950 border border-red-900/80 p-4 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
                    <span className="font-bold text-red-300 text-sm">🔴 MORTGAGE (Active)</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-950 text-amber-300 rounded border border-amber-800 font-bold">
                    STATUS: NEGOTIATION IN PROGRESS
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-300 pt-1">
                  <div>Holder: <strong>State Bank of India</strong></div>
                  <div>Amount: <strong className="text-amber-400">₹12,50,000</strong></div>
                  <div>Registered: 15-Mar-2022</div>
                  <div>Reg No: SRO-GNT-2022-1234</div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => {
                      setSelectedEncumbranceId('ENC-SBI-0128');
                      setActiveTab('workflow');
                    }}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => {
                      setSelectedEncumbranceId('ENC-SBI-0128');
                      setActiveTab('workflow');
                    }}
                    className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded shadow"
                  >
                    Upload NOC
                  </button>
                </div>
              </div>

              {/* Item 2: LEASE */}
              <div className="bg-slate-950 border border-amber-900/80 p-4 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                    <span className="font-bold text-amber-300 text-sm">🟡 LEASE (Active)</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700 font-bold">
                    STATUS: NEGOTIATION PENDING
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-300 pt-1">
                  <div>Holder: <strong>Ramesh Reddy (tenant)</strong></div>
                  <div>Period: <strong>2020-2025</strong></div>
                  <div>Amount: <strong className="text-amber-400">₹50,000/year</strong></div>
                  <div>Reg No: SRO-GNT-2020-5512</div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => {
                      setSelectedEncumbranceId('ENC-LEASE-0128');
                      setActiveTab('workflow');
                    }}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => alert('Contacting Tenant Ramesh Reddy: +91 94401 28912')}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded shadow flex items-center space-x-1"
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>Contact Tenant</span>
                  </button>
                </div>
              </div>

              {/* Item 3: LIEN */}
              <div className="bg-slate-950 border border-emerald-900/80 p-4 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                    <span className="font-bold text-emerald-300 text-sm">✅ LIEN (Resolved)</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-950 text-emerald-300 rounded border border-emerald-800 font-bold">
                    CLEARED: 10-Jan-2026
                  </span>
                </div>

                <div className="flex justify-between text-xs font-mono text-slate-400 pt-1">
                  <span>Holder: Commercial Taxes Dept AP</span>
                  <span>Amount Cleared: ₹1.20 Lakhs</span>
                </div>

                <div className="flex justify-end pt-2 border-t border-slate-800">
                  <a
                    href="https://bhumi-setu.gov.in/docs/noc-cto-1282.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 text-xs font-bold rounded border border-emerald-800 flex items-center space-x-1"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>View NOC</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART H: DEMO FLOW STEPPER (11 STEPS) */}
      {/* ================================================== */}
      {activeTab === 'demo-flow' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-5">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <span className="px-2.5 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800">
                PART H: INTERACTIVE DEMO FLOW
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                End-to-End Encumbrance Detection to Possession Gate Clearance (11 Steps)
              </h3>
            </div>

            <button
              onClick={() => setDemoStep(1)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Stepper</span>
            </button>
          </div>

          <div className="space-y-3">
            {[
              { step: 1, label: '1. Revenue officer detects mortgage on parcel', action: 'Detect Mortgage' },
              { step: 2, label: '2. Registers encumbrance with SBI details', action: 'Register SBI Entry' },
              { step: 3, label: '3. Uploads mortgage deed', action: 'Upload Deed' },
              { step: 4, label: '4. LAO opens parcel → sees active mortgage', action: 'Inspect Parcel' },
              { step: 5, label: '5. Compensation calculation shows deduction', action: 'View Compensation' },
              { step: 6, label: '6. Possession gate blocked', action: 'Check Gate Status' },
              { step: 7, label: '7. LAO contacts SBI, negotiates settlement', action: 'Negotiate SBI' },
              { step: 8, label: '8. Uploads NOC from SBI', action: 'Upload SBI NOC' },
              { step: 9, label: '9. Encumbrance marked resolved', action: 'Mark Resolved' },
              { step: 10, label: '10. Possession gate unblocked', action: 'Unblock Gate' },
              { step: 11, label: '11. Audit trail complete', action: 'Verify Audit Trail' },
            ].map((s) => {
              const isActive = demoStep === s.step;
              const isDone = demoStep > s.step;

              return (
                <div
                  key={s.step}
                  onClick={() => handleExecuteDemoStep(s.step)}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-950/90 border-amber-500 text-amber-200 ring-2 ring-amber-500/30'
                      : isDone
                      ? 'bg-slate-950 border-emerald-800 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-3 font-semibold text-xs">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold text-[11px] ${
                        isDone ? 'bg-emerald-600 text-white' : isActive ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isDone ? '✓' : s.step}
                    </span>
                    <span>{s.label}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleExecuteDemoStep(s.step);
                    }}
                    className={`px-3 py-1 rounded text-xs font-bold shadow ${
                      isActive ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    Execute Step {s.step} →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* PART F: DATABASE SCHEMA VIEW */}
      {/* ================================================== */}
      {activeTab === 'schema' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                PART F: DATABASE DDL SCHEMA
              </span>
              <h3 className="text-base font-black text-white mt-1">PostgreSQL Database Schema Definition</h3>
            </div>
          </div>

          <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto">
            {SQL_SCHEMA_DDL}
          </pre>
        </div>
      )}
    </div>
  );
};

export default EncumbranceManagement;
