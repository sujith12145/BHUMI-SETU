import React, { useState } from 'react';
import { MapContainer, TileLayer, Polygon, useMap } from 'react-leaflet';
import { readinessCalculator, ReadinessScoreResult } from '../services/readinessCalculator';
import { PROJECTS_DATA, AUDIT_LOGS_DATA } from '../data/mockData';
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Building2,
  UploadCloud,
  MapPin,
  Plus,
  Trash2,
  FileText,
  Check,
  CheckCircle,
  BarChart3,
  Globe,
} from 'lucide-react';

import { permissionService } from '../authorization/permissionService';
import { UserSession } from '../auth/types';

interface ProposalWizardProps {
  onNavigateTab: (tab: any) => void;
  currentUser?: UserSession | null;
}

// Demo boundary coordinates for Leaflet preview
const DEMO_BOUNDARY: [number, number][] = [
  [16.4200, 80.4500],
  [16.4350, 80.5200],
  [16.4000, 80.5300],
  [16.3900, 80.4600],
];

export const ProposalWizard: React.FC<ProposalWizardProps> = ({ onNavigateTab, currentUser = null }) => {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [submittedTrackingId, setSubmittedTrackingId] = useState('');

  // Step 1: Basic Information
  const [name, setName] = useState('NH-16 Bypass & Logistics Corridor');
  const [type, setType] = useState<'Highways' | 'Railways' | 'Solar/Energy' | 'Aviation' | 'Industrial'>('Highways');
  const [agency, setAgency] = useState('NHAI (National Highways Authority of India)');
  const [state, setState] = useState('Andhra Pradesh');
  const [district, setDistrict] = useState('Guntur');
  const [targetDate, setTargetDate] = useState('2026-12-31');

  // Step 2: Land Requirement
  const [acresRequired, setAcresRequired] = useState(1250);
  const [estimatedParcels, setEstimatedParcels] = useState(340);
  const [estimatedFamilies, setEstimatedFamilies] = useState(1850);

  // Step 3: Boundary
  const [boundaryUploaded, setBoundaryUploaded] = useState(true);
  const [boundaryFileName, setBoundaryFileName] = useState('NH16_Corridor_Alignment.geojson');

  // Step 4: Affected Villages
  const [villages, setVillages] = useState<string[]>(['Tadikonda', 'Mangalagiri', 'Pedakakani']);
  const [newVillageInput, setNewVillageInput] = useState('');

  // Step 5: Affected Families
  const [agrWorkersCount, setAgrWorkersCount] = useState(1200);
  const [homesteadCount, setHomesteadCount] = useState(450);
  const [tenantsCount, setTenantsCount] = useState(200);

  // Step 6: Documents
  const [documents, setDocuments] = useState([
    { name: 'Social Impact Assessment (SIA) Clearance', status: 'UPLOADED' },
    { name: 'Gazette Sec 20A Draft Notification', status: 'UPLOADED' },
    { name: 'Joint Feasibility Engineering Report', status: 'UPLOADED' },
    { name: 'Land Schedule A Survey Extract', status: 'UPLOADED' },
    { name: 'Title Search & Encumbrance Certificate', status: 'PENDING' },
  ]);

  const handleAddVillage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVillageInput.trim()) return;
    setVillages([...villages, newVillageInput.trim()]);
    setNewVillageInput('');
  };

  const handleRemoveVillage = (idx: number) => {
    setVillages(villages.filter((_, i) => i !== idx));
  };

  const toggleDocumentStatus = (idx: number) => {
    setDocuments(
      documents.map((d, i) =>
        i === idx ? { ...d, status: d.status === 'UPLOADED' ? 'PENDING' : 'UPLOADED' } : d
      )
    );
  };

  // Readiness Score Calculation
  const uploadedDocsCount = documents.filter((d) => d.status === 'UPLOADED').length;
  const readinessResult: ReadinessScoreResult = readinessCalculator.calculateReadiness({
    hasName: !!name,
    hasAgency: !!agency,
    acresRequired,
    estimatedParcels,
    boundaryUploaded,
    villagesCount: villages.length,
    familiesEstimated: estimatedFamilies,
    documentsUploadedCount: uploadedDocsCount,
    totalDocumentsRequired: documents.length,
    hasLegalClearance: true,
    hasSIA: true,
  });

  const handleSubmitForScrutiny = () => {
    if (currentUser && !permissionService.canExecuteAction(currentUser, 'proposal:submit')) {
      alert(`PERMISSION DENIED: Role [${currentUser.badgeLabel}] is not authorized to submit statutory proposals.`);
      return;
    }
    const trackingId = `PROP-2026-${state.substring(0, 2).toUpperCase()}-${Math.floor(Math.random() * 8999 + 1000)}`;
    setSubmittedTrackingId(trackingId);

    // Create new Project in Mock Data
    const newProject = {
      id: `proj-${Date.now()}`,
      code: trackingId,
      name,
      type,
      sector: `Ministry of ${type}`,
      state,
      district,
      agency,
      progressPct: 5,
      landAcquiredPct: 0,
      compPaidPct: 0,
      rrPct: 0,
      possessionPct: 0,
      totalBudgetCr: 450,
      disbursedCr: 0,
      totalAcres: acresRequired,
      acquiredAcres: 0,
      totalParcelsCount: estimatedParcels,
      acquiredParcelsCount: 0,
      disputedParcelsCount: 0,
      affectedFamiliesCount: estimatedFamilies,
      currentStage: '01 Proposal Scrutiny',
      startDate: new Date().toISOString().substring(0, 10),
      targetDate,
      riskPrediction: {
        projectId: trackingId,
        riskScore: 25,
        riskBand: 'LOW' as const,
        delayProbability: 15,
        predictedDelayDays: 0,
        originalCompletionDate: targetDate,
        predictedCompletionDate: targetDate,
        factors: [],
        recommendedActions: ['Proceed with District Scrutiny Approval'],
        estimatedDaysSaved: 0,
      },
    };

    PROJECTS_DATA.unshift(newProject);

    // Create Audit Log Event
    AUDIT_LOGS_DATA.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      actorName: agency,
      actorRole: 'Project Implementing Agency',
      action: 'Proposal Submitted for Scrutiny',
      entityType: 'Proposal',
      entityId: trackingId,
      newValue: `Readiness Score: ${readinessResult.overallScore}/100`,
      reason: '7-Step Scrutiny Wizard Submitted',
    });

    setSubmitted(true);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 1. Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-6 h-6 text-indigo-400" />
            <h2 className="text-lg font-black text-white">NEW LAND ACQUISITION PROPOSAL SCRUTINY WIZARD</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            7-Step Statutory Scrutiny Submission & Automated Project Readiness Audit Engine
          </p>
        </div>

        <div className="text-right shrink-0">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Project Readiness Score</span>
          <div className="text-2xl font-black font-mono text-emerald-400">{readinessResult.overallScore} / 100</div>
        </div>
      </div>

      {/* 2. 7-Step Stepper Navigation Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xl overflow-x-auto">
        <div className="flex items-center space-x-1.5 min-w-max text-xs">
          {[
            '1. Basic Info',
            '2. Land Requirement',
            '3. Boundary GIS',
            '4. Villages',
            '5. Families',
            '6. Documents',
            '7. Review & Submit',
          ].map((stg, i) => (
            <button
              key={i}
              onClick={() => setStep(i + 1)}
              className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
                step === i + 1
                  ? 'bg-indigo-600 text-white border-indigo-400 shadow-md scale-105'
                  : step > i + 1
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800 font-semibold'
                  : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-white'
              }`}
            >
              {stg}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Step Content Card */}
      {!submitted ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
          {/* STEP 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Step 1: Basic Project Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Project Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Acquisition Sector Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-bold"
                  >
                    <option value="Highways">Highways</option>
                    <option value="Railways">Railways</option>
                    <option value="Solar/Energy">Solar/Energy</option>
                    <option value="Aviation">Aviation</option>
                    <option value="Industrial">Industrial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Implementing Agency</label>
                  <input
                    type="text"
                    value={agency}
                    onChange={(e) => setAgency(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">District</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Target Completion Date</label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Land Requirement */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Step 2: Land Requirement & Estimates
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Total Land Required (Acres)</label>
                  <input
                    type="number"
                    value={acresRequired}
                    onChange={(e) => setAcresRequired(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Estimated Cadastral Parcels</label>
                  <input
                    type="number"
                    value={estimatedParcels}
                    onChange={(e) => setEstimatedParcels(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Estimated Affected Families</label>
                  <input
                    type="number"
                    value={estimatedFamilies}
                    onChange={(e) => setEstimatedFamilies(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Boundary GIS Upload & Map Preview */}
          {step === 3 && (
            <div className="space-y-4 text-xs">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Step 3: GIS Boundary Upload & Map Preview
              </h3>

              <div className="bg-slate-950 border-2 border-dashed border-indigo-500/50 p-6 rounded-2xl text-center space-y-2">
                <UploadCloud className="w-8 h-8 text-indigo-400 mx-auto" />
                <div className="font-bold text-white text-sm">Upload KML, Shapefile, or GeoJSON Vector Alignment</div>
                <p className="text-slate-400 text-[11px]">Current File: <span className="font-mono text-indigo-300">{boundaryFileName}</span></p>
              </div>

              {/* Leaflet Map Preview */}
              <div className="h-64 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-inner">
                <MapContainer center={[16.4172, 80.4532]} zoom={13} scrollWheelZoom={false} className="h-full w-full">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Polygon positions={DEMO_BOUNDARY} pathOptions={{ color: '#6366f1', fillColor: '#6366f1', fillOpacity: 0.3 }} />
                </MapContainer>
              </div>
            </div>
          )}

          {/* STEP 4: Affected Villages */}
          {step === 4 && (
            <div className="space-y-4 text-xs">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Step 4: Affected Villages Identification
              </h3>

              <form onSubmit={handleAddVillage} className="flex gap-2">
                <input
                  type="text"
                  value={newVillageInput}
                  onChange={(e) => setNewVillageInput(e.target.value)}
                  placeholder="Enter village name..."
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Village
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                {villages.map((v, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between font-bold text-white">
                    <span>{v}</span>
                    <button onClick={() => handleRemoveVillage(idx)} className="text-slate-500 hover:text-red-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: Affected Families Breakdown */}
          {step === 5 && (
            <div className="space-y-4 text-xs">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Step 5: Affected Families Category Estimate
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-slate-400 font-semibold">Agricultural Landowners</label>
                  <input
                    type="number"
                    value={agrWorkersCount}
                    onChange={(e) => setAgrWorkersCount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold"
                  />
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-slate-400 font-semibold">Homestead Dwellers</label>
                  <input
                    type="number"
                    value={homesteadCount}
                    onChange={(e) => setHomesteadCount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold"
                  />
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-slate-400 font-semibold">Tenant Farmers & Workers</label>
                  <input
                    type="number"
                    value={tenantsCount}
                    onChange={(e) => setTenantsCount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Statutory Documents */}
          {step === 6 && (
            <div className="space-y-4 text-xs">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Step 6: Statutory Document Verification Checklist
              </h3>

              <div className="space-y-2">
                {documents.map((doc, idx) => (
                  <div
                    key={idx}
                    onClick={() => toggleDocumentStatus(idx)}
                    className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between cursor-pointer hover:border-slate-700 transition-all"
                  >
                    <span className="font-bold text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-400" /> {doc.name}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      doc.status === 'UPLOADED'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {doc.status === 'UPLOADED' ? '✓ Uploaded' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 7: Review & PROJECT READINESS SCORE */}
          {step === 7 && (
            <div className="space-y-5 text-xs">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                Step 7: Final Review & Project Readiness Audit
              </h3>

              {/* Centerpiece: PROJECT READINESS SCORE */}
              <div className="bg-gradient-to-r from-emerald-950/80 via-emerald-900/60 to-slate-900 border border-emerald-500/80 p-5 rounded-2xl space-y-4 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Automated Readiness Score</div>
                    <div className="text-3xl font-black font-mono text-emerald-300 mt-1">
                      {readinessResult.overallScore} / 100
                    </div>
                  </div>
                  <span className="px-3 py-1.5 bg-emerald-600 text-white font-black text-xs font-mono rounded-lg shadow">
                    STATUS: {readinessResult.status}
                  </span>
                </div>

                {/* 5 Component Explanation Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-center pt-2 border-t border-emerald-800/60">
                  <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-400 font-sans">Land Data</div>
                    <div className="font-bold text-white text-sm">{readinessResult.components.landDataQuality}</div>
                  </div>
                  <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-400 font-sans">Documents</div>
                    <div className="font-bold text-white text-sm">{readinessResult.components.documentCompleteness}</div>
                  </div>
                  <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-400 font-sans">GIS Boundary</div>
                    <div className="font-bold text-white text-sm">{readinessResult.components.gisBoundaryQuality}</div>
                  </div>
                  <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-400 font-sans">Legal Clearance</div>
                    <div className="font-bold text-white text-sm">{readinessResult.components.legalClearance}</div>
                  </div>
                  <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-400 font-sans">R&R Survey</div>
                    <div className="font-bold text-white text-sm">{readinessResult.components.rrSurveyCoverage}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              disabled={step === 1}
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs font-bold rounded-lg flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Previous Step
            </button>

            {step < 7 ? (
              <button
                onClick={() => setStep(step + 1)}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-md"
              >
                Next Step <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmitForScrutiny}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>SUBMIT FOR SCRUTINY</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Submission Success Screen */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 bg-emerald-950 border border-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
          <h2 className="text-xl font-black text-white">PROPOSAL SUBMITTED FOR SCRUTINY</h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            Proposal <strong>{name}</strong> has been logged into the National Land Acquisition Registry with Tracking Reference{' '}
            <strong className="font-mono text-indigo-400">{submittedTrackingId}</strong>.
          </p>
          <div className="pt-2 flex justify-center space-x-3">
            <button
              onClick={() => onNavigateTab('workflow')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow"
            >
              Track in Workflow Engine &rarr;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
