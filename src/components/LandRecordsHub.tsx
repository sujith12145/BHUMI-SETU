import React, { useState } from 'react';
import {
  FileText,
  BarChart3,
  Upload,
  Layers,
  UserCheck,
  Copy,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { LandRecordDashboard } from './landRecords/LandRecordDashboard';
import { DocumentUploader } from './landRecords/DocumentUploader';
import { SplitScreenViewer } from './landRecords/SplitScreenViewer';
import { VerificationQueue } from './landRecords/VerificationQueue';
import { DuplicateResolver } from './landRecords/DuplicateResolver';
import { ConflictMatrixView } from './landRecords/ConflictMatrixView';
import { DocumentAnalyticsCenter } from './landRecords/DocumentAnalyticsCenter';

export const LandRecordsHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<
    'dashboard' | 'upload' | 'viewer' | 'verification' | 'duplicates' | 'conflicts'
  >('dashboard');

  const [selectedDocId, setSelectedDocId] = useState<string>('DOC-GNT-1242A');
  const [selectedRecordId, setSelectedRecordId] = useState<string>('EXTRACT-DOC-GNT-1242A');

  const handleDocumentProcessed = (docId: string, recordId: string) => {
    setSelectedDocId(docId);
    setSelectedRecordId(recordId);
    setActiveSubTab('viewer');
  };

  return (
    <div className="space-y-6 font-sans text-left">
      {/* Module Title Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <FileText className="w-6 h-6 text-amber-400" />
            <h1 className="text-xl font-black text-white uppercase tracking-tight">
              SIH 26018 SMART LAND RECORD DIGITIZATION & DOCUMENT AI
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Multilingual OCR &bull; Bounding Box Extraction &bull; Automated Validation &bull; GIS Parcel Match &bull; Risk Feed
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-[10px] bg-emerald-950 text-emerald-300 font-mono font-bold px-3 py-1 rounded border border-emerald-800 flex items-center gap-1.5 shadow">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            SIH 26018 + 26016 INTEGRATED
          </span>
        </div>
      </div>

      {/* GOLDEN DEMO QUICK-LAUNCH BANNER (SIH JUDGE EVALUATION SCENARIO) */}
      <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-indigo-950/70 border border-amber-500/50 rounded-xl p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-black uppercase font-mono tracking-wider">
                SIH GOLDEN JUDGE DEMO
              </span>
              <h3 className="text-sm font-bold text-white">
                NH-48 Corridor Expansion &bull; Tadikonda Village &bull; Survey 124/2A
              </h3>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              13.28% Area Discrepancy (2.35 Ac Document vs. 2.71 Ac GIS Cadastral) &bull; Triggers Statutory Field Inspection Directive
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => {
              setSelectedDocId('DOC-GNT-1242A');
              setSelectedRecordId('EXTRACT-DOC-GNT-1242A');
              setActiveSubTab('viewer');
            }}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow-lg flex items-center gap-1.5 transition-all transform hover:scale-105"
          >
            <span>LAUNCH OFFICER DOSSIER</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs font-mono">
        {[
          { id: 'dashboard', label: '1. Document AI Dashboard', icon: BarChart3 },
          { id: 'upload', label: '2. Ingest & Upload Deed', icon: Upload },
          { id: 'viewer', label: '3. Split-Screen OCR & Extractor', icon: Sparkles },
          { id: 'verification', label: '4. Officer Review Queue', icon: UserCheck },
          { id: 'duplicates', label: '5. Duplicate Resolver', icon: Copy },
          { id: 'conflicts', label: '6. 4-Way Conflict Matrix', icon: Layers },
        ].map((t) => {
          const Icon = t.icon;
          const isSelected = activeSubTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveSubTab(t.id as any)}
              className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                isSelected
                  ? 'bg-amber-500 text-slate-950 shadow font-black'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${isSelected ? 'text-slate-950' : 'text-slate-400'}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-VIEW RENDERER */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-6">
          <DocumentAnalyticsCenter />
          <LandRecordDashboard onNavigateSubTab={setActiveSubTab as any} />
        </div>
      )}
      {activeSubTab === 'upload' && <DocumentUploader onDocumentProcessed={handleDocumentProcessed} />}
      {activeSubTab === 'viewer' && (
        <SplitScreenViewer docId={selectedDocId} recordId={selectedRecordId} onNavigateSubTab={setActiveSubTab as any} />
      )}
      {activeSubTab === 'verification' && (
        <VerificationQueue
          onSelectTask={(dId, rId) => {
            setSelectedDocId(dId);
            setSelectedRecordId(rId);
            setActiveSubTab('viewer');
          }}
        />
      )}
      {activeSubTab === 'duplicates' && <DuplicateResolver />}
      {activeSubTab === 'conflicts' && <ConflictMatrixView recordId={selectedRecordId} />}
    </div>
  );
};

export default LandRecordsHub;
