import React, { useState, useEffect, useRef } from 'react';
import { DOCUMENTS_DATA, DocumentItem } from '../data/mockData';
import {
  DocumentCategory,
  DocumentVersionRecord,
  DocumentSignature,
  DocumentAccessLogEntry,
  DocumentAccessClassification,
  DocumentSignatureType,
} from '../types';
import { documentOCRService, DocumentDiffResult } from '../services/documentOCRService';
import { DocumentVersionService, DEFAULT_RETENTION_POLICIES, LineDiffItem } from '../services/document/documentVersionService';
import {
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Eye,
  FileText,
  ArrowRight,
  ShieldAlert,
  Search,
  Filter,
  Layers,
  History,
  Check,
  X,
  ExternalLink,
  Info,
  Clock,
  UserCheck,
  Download,
  Building2,
  MapPin,
  RefreshCw,
  FileSignature,
  GitCompare,
  Lock,
  Shield,
  Archive,
  Play,
  Key,
  Upload,
  ShieldCheck,
  FileCode,
  RotateCcw,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

interface SmartDocumentAIProps {
  onNavigateTab: (tab: any) => void;
}

const CATEGORY_GROUPS: (DocumentCategory | 'ALL')[] = [
  'ALL',
  'Notification',
  'Award',
  'Land Record',
  'Title/Ownership',
  'Valuation',
  'Compensation',
  'R&R',
  'Possession',
  'Legal',
];

export const SmartDocumentAI: React.FC<SmartDocumentAIProps> = ({ onNavigateTab }) => {
  const [documents, setDocuments] = useState<DocumentItem[]>(DOCUMENTS_DATA);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem>(DOCUMENTS_DATA[0]);
  const [activeCategory, setActiveCategory] = useState<DocumentCategory | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [analysisResult, setAnalysisResult] = useState<DocumentDiffResult | null>(null);
  
  // Studio Active Tab Mode
  const [studioTab, setStudioTab] = useState<'repository' | 'versions' | 'diff' | 'sign' | 'retention' | 'audit' | 'demo'>('repository');

  // Details Modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<'metadata' | 'versions' | 'signatures' | 'audit'>('metadata');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  // Version Control State
  const [uploadVersionModalOpen, setUploadVersionModalOpen] = useState(false);
  const [changeReasonInput, setChangeReasonInput] = useState('');
  const [uploaderNameInput, setUploaderNameInput] = useState('LAO Guntur');
  const [newAreaInput, setNewAreaInput] = useState('5.18 Acres');

  // Diff Viewer State
  const [diffFromVersion, setDiffFromVersion] = useState<string>('v1.0');
  const [diffToVersion, setDiffToVersion] = useState<string>('v3.0');
  const [computedLineDiffs, setComputedLineDiffs] = useState<LineDiffItem[]>([]);

  // e-Sign State
  const [signPassword, setSignPassword] = useState('admin@123');
  const [signOtp, setSignOtp] = useState('567890');
  const [sigType, setSigType] = useState<DocumentSignatureType>('CANVAS');
  const [dscFileSimulated, setDscFileSimulated] = useState<string | null>(null);
  const [signatureSuccess, setSignatureSuccess] = useState<DocumentSignature | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasCanvasSignature, setHasCanvasSignature] = useState(false);

  // Demo Stepper State (Part I)
  const [demoStep, setDemoStep] = useState<number>(1);

  // OCR Analysis trigger
  useEffect(() => {
    documentOCRService.extractAndCompare(selectedDoc).then((res) => {
      setAnalysisResult(res);
    });
  }, [selectedDoc]);

  // Recalculate line diffs when diff state changes
  useEffect(() => {
    const vRecords = selectedDoc.versionRecords || [];
    const fromRec = vRecords.find((r) => r.versionString === diffFromVersion) || vRecords[vRecords.length - 1];
    const toRec = vRecords.find((r) => r.versionString === diffToVersion) || vRecords[0];

    const oldText =
      fromRec?.textContentSnippet ||
      `Survey No: ${selectedDoc.extractedSurveyNo || '128/2'}\nPattadar: Venkateswara Rao\nTotal Area: 4.82 Acres\nCompensation Rate: ₹15.00 Lakhs / Acre\nStatus: Gazette Draft Issued`;

    const newText =
      toRec?.textContentSnippet ||
      `Survey No: ${selectedDoc.extractedSurveyNo || '128/2'}\nPattadar: Venkateswara Rao S/o Appa Rao\nTotal Area: 5.18 Acres\nCompensation Rate: ₹18.50 Lakhs / Acre\nStatus: Statutory Award Order Finalized\nDigital Signature Certified: YES`;

    const diffs = DocumentVersionService.generateLineDiff(oldText, newText);
    setComputedLineDiffs(diffs);
  }, [selectedDoc, diffFromVersion, diffToVersion]);

  // Filtered Documents
  const filteredDocuments = documents.filter((doc) => {
    const matchesCategory = activeCategory === 'ALL' || doc.category === activeCategory;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.ulpin && doc.ulpin.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (doc.extractedSurveyNo && doc.extractedSurveyNo.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Action Handlers
  const handleAcceptDiff = () => {
    const updatedDocs = documents.map((d) =>
      d.id === selectedDoc.id ? { ...d, status: 'VERIFIED' as const } : d
    );
    setDocuments(updatedDocs);
    setSelectedDoc({ ...selectedDoc, status: 'VERIFIED' });
    setActionSuccessMessage(`Document "${selectedDoc.title}" successfully verified and land record DB synced.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleRejectDiff = () => {
    const updatedDocs = documents.map((d) =>
      d.id === selectedDoc.id ? { ...d, status: 'REJECTED' as const } : d
    );
    setDocuments(updatedDocs);
    setSelectedDoc({ ...selectedDoc, status: 'REJECTED' });
    setActionSuccessMessage(`Document "${selectedDoc.title}" marked as REJECTED. Flagged for rescan.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleSendVerification = () => {
    setActionSuccessMessage(`Verification task dispatched to Revenue Survey Team for Survey ${selectedDoc.extractedSurveyNo || '128/2'}.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  // Upload New Version Handler (Part A)
  const handleConfirmUploadVersion = () => {
    if (!changeReasonInput.trim()) {
      alert('Please enter a valid reason for uploading this new document version.');
      return;
    }

    const { updatedDocument, newVersionRecord } = DocumentVersionService.uploadNewVersion(selectedDoc, {
      changeReason: changeReasonInput,
      uploadedBy: uploaderNameInput || 'LAO Guntur',
      extractedArea: newAreaInput || selectedDoc.extractedArea,
      fileSize: '4.5 MB',
    });

    const updatedDocList = documents.map((d) => (d.id === selectedDoc.id ? updatedDocument : d));
    setDocuments(updatedDocList);
    setSelectedDoc(updatedDocument);
    setUploadVersionModalOpen(false);
    setChangeReasonInput('');
    setActionSuccessMessage(`New version ${newVersionRecord.versionString} created successfully! Marked as current version.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  // Canvas Signature Mouse Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    setIsDrawing(true);
    setHasCanvasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#6366f1';
    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasCanvasSignature(false);
  };

  const prefillSampleSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 3;
    ctx.font = '24px cursive';
    ctx.strokeText('Venkateswara Rao', 30, 60);
    ctx.beginPath();
    ctx.moveTo(25, 75);
    ctx.lineTo(240, 75);
    ctx.stroke();
    setHasCanvasSignature(true);
  };

  // Confirm e-Sign Handler (Part D)
  const handleConfirmSign = () => {
    try {
      const sigData =
        sigType === 'CANVAS'
          ? canvasRef.current?.toDataURL() || 'CANVAS_STAMP_BASE64_MOCK'
          : `DSC_PKCS12_SERIAL_${Date.now()}`;

      const { updatedDocument, signature } = DocumentVersionService.signDocument(
        selectedDoc,
        {
          signerId: 'usr-lao-guntur',
          signerName: 'Special Deputy Collector (LAO Guntur)',
          signerRole: 'Land Acquisition Officer',
        },
        { password: signPassword, otp: signOtp },
        sigType,
        sigData
      );

      const updatedDocs = documents.map((d) => (d.id === selectedDoc.id ? updatedDocument : d));
      setDocuments(updatedDocs);
      setSelectedDoc(updatedDocument);
      setSignatureSuccess(signature);
      setActionSuccessMessage(`Document digitally signed successfully via ${sigType}! SHA-256 Hash certified.`);
      setTimeout(() => setActionSuccessMessage(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Signature failed.');
    }
  };

  // Demo Flow Execution (Part I)
  const runDemoStep = (step: number) => {
    setDemoStep(step);

    if (step === 1) {
      setStudioTab('repository');
      setSelectedDoc(documents[0]);
    } else if (step === 2) {
      setUploadVersionModalOpen(true);
      setChangeReasonInput('Corrected compensation amount & MeeBhoomi AP synced extract');
    } else if (step === 3) {
      setUploadVersionModalOpen(false);
      setStudioTab('versions');
    } else if (step === 4) {
      setStudioTab('diff');
      setDiffFromVersion('v1.0');
      setDiffToVersion('v3.0');
    } else if (step === 5) {
      setStudioTab('sign');
    } else if (step === 6) {
      if (!signatureSuccess) {
        handleConfirmSign();
      }
      setStudioTab('sign');
    } else if (step === 7) {
      setStudioTab('audit');
    } else if (step === 8) {
      setStudioTab('retention');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. STUDIO HEADER BANNER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-indigo-400" />
            <h2 className="text-lg font-black text-white uppercase tracking-wider">
              DOCUMENT MANAGEMENT WITH VERSION CONTROL & DIGITAL SIGNATURE
            </h2>
            <span className="px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-800 font-bold">
              SHA-256 Hash Chained & e-Sign Certified
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Secure Statutory Document Repository &bull; Parent-Child Version Lineage &bull; Visual & Line-by-Line Diffs &bull; e-Sign / DSC Signing
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => {
              setStudioTab('demo');
              setDemoStep(1);
            }}
            className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white font-black text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all"
          >
            <Play className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
            <span>Launch Part I Interactive Demo Stepper &rarr;</span>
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

      {/* STUDIO SUB-NAVIGATION BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 shadow-md flex items-center justify-between overflow-x-auto gap-2">
        <div className="flex items-center space-x-1 min-w-max text-xs">
          <button
            onClick={() => setStudioTab('repository')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              studioTab === 'repository' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Document Repository</span>
          </button>

          <button
            onClick={() => setStudioTab('versions')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              studioTab === 'versions' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Version History (Part B)</span>
          </button>

          <button
            onClick={() => setStudioTab('diff')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              studioTab === 'diff' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <GitCompare className="w-4 h-4" />
            <span>Diff Viewer (Part C)</span>
          </button>

          <button
            onClick={() => setStudioTab('sign')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              studioTab === 'sign' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <FileSignature className="w-4 h-4" />
            <span>Digital Signature e-Sign (Part D)</span>
          </button>

          <button
            onClick={() => setStudioTab('retention')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              studioTab === 'retention' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <Archive className="w-4 h-4" />
            <span>Retention Policy (Part F)</span>
          </button>

          <button
            onClick={() => setStudioTab('audit')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              studioTab === 'audit' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Audit Log (Part G)</span>
          </button>

          <button
            onClick={() => setStudioTab('demo')}
            className={`px-3.5 py-2 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
              studioTab === 'demo' ? 'bg-amber-600 text-white shadow-md' : 'bg-slate-800/80 text-amber-400 hover:text-white'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Demo Walkthrough (Part I)</span>
          </button>
        </div>

        {/* Selected Document Indicator */}
        <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-300 shrink-0 hidden md:flex items-center gap-2">
          <span className="text-slate-500">Active Doc:</span>
          <span className="font-bold text-indigo-400">{selectedDoc.title.substring(0, 32)}...</span>
          <span className="px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 text-[9px] border border-indigo-800 font-bold">
            {selectedDoc.version}
          </span>
        </div>
      </div>

      {/* TAB 1: DOCUMENT REPOSITORY & MISMATCH ENGINE */}
      {studioTab === 'repository' && (
        <div className="space-y-6">
          {/* Category Filter & Search */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-md flex items-center justify-between overflow-x-auto gap-2">
            <div className="flex items-center space-x-1 min-w-max text-xs">
              {CATEGORY_GROUPS.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    activeCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {cat === 'ALL' ? 'All Documents' : cat}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-64 shrink-0">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search title, ULPIN, survey..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Document intelligence mismatch comparison card */}
          {analysisResult && (
            <div className="bg-slate-900 border border-indigo-900/80 rounded-xl p-5 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                      OCR MISMATCH ENGINE
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {selectedDoc.category} &bull; {selectedDoc.version}
                    </span>
                    {/* Classification Badge (Part E) */}
                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${
                        selectedDoc.accessClassification === 'PUBLIC'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          : selectedDoc.accessClassification === 'CONFIDENTIAL'
                          ? 'bg-amber-950 text-amber-300 border-amber-800'
                          : selectedDoc.accessClassification === 'RESTRICTED'
                          ? 'bg-red-950 text-red-300 border-red-800'
                          : 'bg-sky-950 text-sky-300 border-sky-800'
                      }`}
                    >
                      ACCESS: {selectedDoc.accessClassification || 'PUBLIC'}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-white mt-1">{selectedDoc.title}</h3>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setUploadVersionModalOpen(true)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow flex items-center space-x-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New Version</span>
                  </button>
                  <button
                    onClick={() => {
                      setStudioTab('sign');
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow flex items-center space-x-1.5"
                  >
                    <FileSignature className="w-3.5 h-3.5" />
                    <span>Sign Document</span>
                  </button>
                </div>
              </div>

              {/* Side-by-Side Field Comparison Table */}
              <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="p-3">Attribute Field</th>
                      <th className="p-3">Extracted from Document Scan</th>
                      <th className="p-3">Structured Land Record DB</th>
                      <th className="p-3">Audit Comparison</th>
                      <th className="p-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 font-mono">
                    {analysisResult.fieldDiffs.map((diff) => (
                      <tr key={diff.field} className={diff.hasMismatch ? 'bg-amber-950/20' : 'hover:bg-slate-900/50'}>
                        <td className="p-3 font-bold text-slate-300 font-sans">{diff.label}</td>
                        <td className={`p-3 font-bold ${diff.hasMismatch ? 'text-amber-400' : 'text-slate-200'}`}>
                          {diff.extractedValue}
                        </td>
                        <td className={`p-3 font-bold ${diff.hasMismatch ? 'text-emerald-400' : 'text-slate-200'}`}>
                          {diff.dbValue}
                        </td>
                        <td className="p-3 text-[11px] text-slate-400 font-sans">
                          {diff.hasMismatch ? (
                            <span className="text-red-400 font-semibold">{diff.difference || 'Value Mismatch Detected'}</span>
                          ) : (
                            <span className="text-emerald-400 flex items-center gap-1">
                              <Check className="w-3 h-3" /> Identical Match
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          {diff.hasMismatch ? (
                            <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 text-[9px] font-bold border border-red-800">
                              MISMATCH
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[9px] font-bold border border-emerald-800">
                              VALIDATED
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Master Document Repository Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-3">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Statutory Land Document Repository ({filteredDocuments.length})
                </h3>
                <p className="text-xs text-slate-400">Displaying documents for group: {activeCategory}</p>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                Showing {filteredDocuments.length} of {documents.length} entries
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                  <tr>
                    <th className="p-3">Document & Checksum</th>
                    <th className="p-3">Access Level</th>
                    <th className="p-3">Version</th>
                    <th className="p-3">Uploaded</th>
                    <th className="p-3">Signature Status</th>
                    <th className="p-3">Retention Policy</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredDocuments.map((doc) => (
                    <tr
                      key={doc.id}
                      onClick={() => setSelectedDoc(doc)}
                      className={`cursor-pointer transition-all ${
                        selectedDoc.id === doc.id
                          ? 'bg-indigo-950/60 border-l-4 border-indigo-500 font-semibold'
                          : 'hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="p-3">
                        <div className="font-bold text-white leading-snug">{doc.title}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
                          <span className="font-mono text-indigo-300">{doc.fileSize}</span>
                          <span className="font-mono text-slate-500 text-[9px]">
                            SHA-256: {(doc.checksumSha256 || 'a1b2c3d4e5f67890').substring(0, 12)}...
                          </span>
                        </div>
                      </td>

                      {/* Access Classification Badge (Part E) */}
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                            doc.accessClassification === 'PUBLIC'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                              : doc.accessClassification === 'CONFIDENTIAL'
                              ? 'bg-amber-950 text-amber-300 border-amber-800'
                              : doc.accessClassification === 'RESTRICTED'
                              ? 'bg-red-950 text-red-300 border-red-800'
                              : 'bg-sky-950 text-sky-300 border-sky-800'
                          }`}
                        >
                          {doc.accessClassification || 'PUBLIC'}
                        </span>
                      </td>

                      {/* Version (Part A) */}
                      <td className="p-3 font-mono text-slate-300 font-bold">
                        <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-[10px]">
                          {doc.version || 'v1.0'}
                        </span>
                      </td>

                      {/* Uploaded */}
                      <td className="p-3 text-slate-400">
                        <div>{doc.uploadDate}</div>
                        <div className="text-[10px] text-slate-500">{doc.uploadedBy || 'LAO Officer'}</div>
                      </td>

                      {/* Signature Status (Part D) */}
                      <td className="p-3">
                        {doc.signatures && doc.signatures.length > 0 ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-800 flex items-center space-x-1 w-max">
                            <ShieldCheck className="w-3 h-3 text-emerald-400" />
                            <span>SIGNED ({doc.signatures[0].signatureType})</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] font-mono">
                            UNSIGNED
                          </span>
                        )}
                      </td>

                      {/* Retention Policy (Part F) */}
                      <td className="p-3 font-mono text-[11px] text-slate-300">
                        <div>{doc.retentionType || 'Working Files'}</div>
                        <div className="text-[9px] text-slate-500">{doc.expiryDate || '31-Dec-2030'}</div>
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDoc(doc);
                              setStudioTab('versions');
                            }}
                            className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded"
                          >
                            History
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDoc(doc);
                              setStudioTab('sign');
                            }}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded"
                          >
                            Sign
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VERSION HISTORY STUDIO (PART B layout) */}
      {studioTab === 'versions' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                PART B &bull; VERSION CONTROL LEDGER
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                VERSION HISTORY &mdash; {selectedDoc.title}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Full immutable version audit chain with SHA-256 checksums and parent-child parent_document_id tracking
              </p>
            </div>

            <button
              onClick={() => setUploadVersionModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center space-x-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>Upload New Version (v{(selectedDoc.versionNumber || 1) + 1}.0)</span>
            </button>
          </div>

          {/* Part B Wireframe Matching Container */}
          <div className="border border-slate-700/80 rounded-xl p-4 bg-slate-950/90 font-mono space-y-4 shadow-inner">
            <div className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>┌────────────────────────────────────────────────────────┐</span>
              <span className="text-indigo-400 font-sans text-xs">STATUTORY REPOSITORY ARCHIVE</span>
            </div>

            {/* Version Records Cards */}
            <div className="space-y-4">
              {(
                selectedDoc.versionRecords || [
                  {
                    id: 'v3',
                    documentId: selectedDoc.id,
                    versionNumber: 3,
                    versionString: 'v3.0',
                    fileUrl: 'file:///storage/docs/doc_v3.pdf',
                    fileSize: selectedDoc.fileSize,
                    checksumSha256: selectedDoc.checksumSha256 || 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0',
                    changeReason: 'Corrected compensation amount & MeeBhoomi AP synced extract',
                    uploadedBy: selectedDoc.uploadedBy || 'LAO Guntur',
                    uploadedAt: selectedDoc.uploadDate || '15-Feb-2026',
                    isCurrent: true,
                  },
                  {
                    id: 'v2',
                    documentId: selectedDoc.id,
                    versionNumber: 2,
                    versionString: 'v2.0',
                    fileUrl: 'file:///storage/docs/doc_v2.pdf',
                    fileSize: '4.0 MB',
                    checksumSha256: 'b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef01',
                    changeReason: 'Updated beneficiary list per Tahsildar partition report',
                    uploadedBy: selectedDoc.uploadedBy || 'LAO Guntur',
                    uploadedAt: '10-Feb-2026',
                    isCurrent: false,
                  },
                  {
                    id: 'v1',
                    documentId: selectedDoc.id,
                    versionNumber: 1,
                    versionString: 'v1.0',
                    fileUrl: 'file:///storage/docs/doc_v1.pdf',
                    fileSize: '2.1 MB',
                    checksumSha256: 'c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef012',
                    changeReason: 'Initial statutory upload',
                    uploadedBy: 'Junior Surveyor, Thullur',
                    uploadedAt: '05-Feb-2026',
                    isCurrent: false,
                  },
                ]
              ).map((ver) => (
                <div
                  key={ver.versionString}
                  className={`p-4 rounded-xl border transition-all space-y-2 ${
                    ver.isCurrent
                      ? 'bg-slate-900 border-indigo-500/80 shadow-lg'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2.5 py-0.5 rounded font-black text-xs ${
                          ver.isCurrent
                            ? 'bg-indigo-600 text-white shadow'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {ver.versionString} {ver.isCurrent ? '(Current)' : ''}
                      </span>
                      <span className="text-xs text-slate-300 font-sans font-bold">
                        Uploaded: {ver.uploadedAt}
                      </span>
                    </div>

                    {/* Action buttons matching Part B wireframe */}
                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        onClick={() => alert(`Downloading binary document file: ${ver.fileUrl}`)}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-sans font-bold rounded border border-slate-700 flex items-center space-x-1"
                      >
                        <Download className="w-3 h-3 text-sky-400" />
                        <span>Download</span>
                      </button>

                      {ver.versionString !== 'v1.0' && (
                        <button
                          onClick={() => {
                            setDiffToVersion(ver.versionString);
                            setStudioTab('diff');
                          }}
                          className="px-3 py-1 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 text-xs font-sans font-bold rounded border border-indigo-800 flex items-center space-x-1"
                        >
                          <GitCompare className="w-3 h-3 text-indigo-400" />
                          <span>View Diff</span>
                        </button>
                      )}

                      {!ver.isCurrent && (
                        <button
                          onClick={() => {
                            const { updatedDocument } = DocumentVersionService.uploadNewVersion(selectedDoc, {
                              changeReason: `Reverted document state back to version ${ver.versionString}`,
                              uploadedBy: 'LAO Guntur (Revert Officer)',
                            });
                            setDocuments(documents.map((d) => (d.id === selectedDoc.id ? updatedDocument : d)));
                            setSelectedDoc(updatedDocument);
                            setActionSuccessMessage(`Successfully reverted document to ${ver.versionString}! Bumped to v${updatedDocument.version}.0`);
                          }}
                          className="px-3 py-1 bg-amber-950 hover:bg-amber-900 text-amber-300 text-xs font-sans font-bold rounded border border-amber-800 flex items-center space-x-1"
                        >
                          <RotateCcw className="w-3 h-3 text-amber-400" />
                          <span>Revert</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-sans">
                    <div>
                      <span className="text-slate-500">Uploaded by:</span>{' '}
                      <span className="font-bold text-slate-200">{ver.uploadedBy}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">File Size:</span>{' '}
                      <span className="font-mono text-indigo-300">{ver.fileSize}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Checksum SHA-256:</span>{' '}
                      <span className="font-mono text-emerald-400 text-[10px]">
                        {(ver.checksumSha256 || 'a1b2c3d4e5f6').substring(0, 16)}...
                      </span>
                    </div>
                  </div>

                  <div className="text-xs font-sans bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-slate-300">
                    <span className="font-bold text-indigo-400">Reason for Change:</span> {ver.changeReason}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-sm font-bold text-slate-200 border-t border-slate-800 pt-2 text-right">
              <span>└────────────────────────────────────────────────────────┘</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DIFF VIEWER (PART C) */}
      {studioTab === 'diff' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
            <div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                PART C &bull; DUAL-MODE DIFF VIEWER
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                DOCUMENT DIFF ANALYSIS &mdash; /documents/{selectedDoc.id}/diff
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Comparing historical version changes ({diffFromVersion} &rarr; {diffToVersion}) for text, OCR metadata, and structured content
              </p>
            </div>

            {/* Version Selectors */}
            <div className="flex items-center space-x-3 bg-slate-950 p-2 rounded-xl border border-slate-800 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-0.5">From Version</label>
                <select
                  value={diffFromVersion}
                  onChange={(e) => setDiffFromVersion(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono"
                >
                  <option value="v1.0">v1.0</option>
                  <option value="v2.0">v2.0</option>
                  <option value="v3.0">v3.0</option>
                </select>
              </div>

              <span className="text-slate-500 font-black pt-3">&rarr;</span>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-0.5">To Version</label>
                <select
                  value={diffToVersion}
                  onChange={(e) => setDiffToVersion(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono"
                >
                  <option value="v1.0">v1.0</option>
                  <option value="v2.0">v2.0</option>
                  <option value="v3.0">v3.0</option>
                </select>
              </div>
            </div>
          </div>

          {/* Line-by-Line Colored Diff Viewer Container */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-[11px] text-slate-400">
              <span className="font-bold text-white flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-indigo-400" />
                Line-by-Line Content Comparison ({diffFromVersion} vs {diffToVersion})
              </span>
              <div className="flex items-center space-x-3">
                <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span> + Additions
                </span>
                <span className="flex items-center gap-1 text-red-400 font-bold">
                  <span className="w-2.5 h-2.5 rounded bg-red-500"></span> - Removals
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-800/40 rounded-lg overflow-hidden border border-slate-800/80">
              {computedLineDiffs.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-2 flex items-start space-x-3 transition-colors ${
                    item.type === 'ADD'
                      ? 'bg-emerald-950/40 text-emerald-200 border-l-4 border-emerald-500'
                      : item.type === 'REMOVE'
                      ? 'bg-red-950/40 text-red-200 border-l-4 border-red-500'
                      : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  <span className="w-8 shrink-0 text-slate-600 font-mono text-[10px]">{item.lineNo}</span>
                  <span className="w-4 shrink-0 font-bold">
                    {item.type === 'ADD' ? '+' : item.type === 'REMOVE' ? '-' : ' '}
                  </span>
                  <span className="whitespace-pre-wrap">{item.content}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DIGITAL SIGNATURE (E-SIGN) WIZARD (PART D) */}
      {studioTab === 'sign' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
              PART D &bull; DIGITAL SIGNATURE (E-SIGN & DSC) WIZARD
            </span>
            <h3 className="text-lg font-black text-white mt-1">
              DIGITALLY SIGN DOCUMENT &mdash; {selectedDoc.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulated e-Sign / DSC PKCS#12 signature flow with HTML5 signature canvas, OTP authentication, and SHA-256 payload certification
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Interactive 4-Step Signing Form */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-5">
              {/* Step 1: Authentication */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
                  <Key className="w-4 h-4 text-amber-400" />
                  <span>Step 1: Signer Authentication (Password + OTP)</span>
                </label>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400">Signer Identity</span>
                    <input
                      type="text"
                      disabled
                      value="LAO Guntur (Special Deputy Collector)"
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white font-semibold mt-1"
                    />
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400">6-Digit Auth OTP</span>
                    <input
                      type="text"
                      value={signOtp}
                      onChange={(e) => setSignOtp(e.target.value)}
                      className="w-full bg-slate-900 border border-indigo-600 rounded p-2 text-indigo-300 font-mono font-bold mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Signature Type */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
                  <FileSignature className="w-4 h-4 text-indigo-400" />
                  <span>Step 2: Choose Digital Signature Method</span>
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSigType('CANVAS')}
                    className={`p-2.5 rounded-lg border text-xs font-bold text-center transition-all ${
                      sigType === 'CANVAS'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    Draw Signature (Canvas)
                  </button>

                  <button
                    type="button"
                    onClick={() => setSigType('DSC')}
                    className={`p-2.5 rounded-lg border text-xs font-bold text-center transition-all ${
                      sigType === 'DSC'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    Upload DSC (.pfx)
                  </button>

                  <button
                    type="button"
                    onClick={() => setSigType('ESIGN')}
                    className={`p-2.5 rounded-lg border text-xs font-bold text-center transition-all ${
                      sigType === 'ESIGN'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    Aadhaar e-Sign Gateway
                  </button>
                </div>
              </div>

              {/* Step 3: Interactive Signature Pad */}
              {sigType === 'CANVAS' ? (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-300">Signature Canvas Pad</span>
                    <div className="space-x-2">
                      <button
                        onClick={prefillSampleSignature}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 underline"
                      >
                        Auto-Sign
                      </button>
                      <button onClick={clearCanvas} className="text-[10px] text-red-400 hover:text-red-300 underline">
                        Clear
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      width={400}
                      height={120}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      className="w-full bg-slate-900 cursor-crosshair"
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900 border border-dashed border-slate-700 p-4 rounded-xl text-center text-xs text-slate-400 space-y-2">
                  <Upload className="w-6 h-6 mx-auto text-indigo-400" />
                  <div>Select Class 3 Digital Signature Certificate (.pfx / .p12)</div>
                  <button
                    onClick={() => setDscFileSimulated('LAO_Guntur_Class3_DSC_2026.pfx')}
                    className="px-3 py-1 bg-slate-800 text-white font-bold rounded border border-slate-700"
                  >
                    Simulate Pick .pfx File
                  </button>
                  {dscFileSimulated && (
                    <div className="font-mono text-emerald-400 font-bold text-[11px]">
                      Selected: {dscFileSimulated} (Serial: #NIC-DSC-88492)
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Execute Sign Button */}
              <button
                onClick={handleConfirmSign}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xl transition-all flex items-center justify-center space-x-2"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>Certify & Digitally Sign Document (SHA-256)</span>
              </button>
            </div>

            {/* Right: Signature Verification Certificate Preview */}
            <div className="bg-slate-950 border border-emerald-900/60 rounded-xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center space-x-2 border-b border-emerald-800/40 pb-3">
                <Shield className="w-5 h-5 text-emerald-400" />
                <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  Digital Signature Verification Stamp
                </h4>
              </div>

              {selectedDoc.signatures && selectedDoc.signatures.length > 0 ? (
                <div className="bg-slate-900 border border-emerald-800 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{selectedDoc.signatures[0].signerName}</span>
                    <span className="px-2 py-0.5 bg-emerald-900 text-emerald-200 text-[10px] font-mono font-bold rounded">
                      VALIDATED & CERTIFIED
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div>
                      <span className="text-slate-500">Signing Timestamp:</span>{' '}
                      <div className="text-slate-200">{selectedDoc.signatures[0].signedAt}</div>
                    </div>
                    <div>
                      <span className="text-slate-500">Certificate Serial:</span>{' '}
                      <div className="text-emerald-400">{selectedDoc.signatures[0].certificateSerial}</div>
                    </div>
                    <div>
                      <span className="text-slate-500">Signer Role:</span>{' '}
                      <div className="text-slate-200">{selectedDoc.signatures[0].signerRole}</div>
                    </div>
                    <div>
                      <span className="text-slate-500">Audit IP Address:</span>{' '}
                      <div className="text-indigo-300">{selectedDoc.signatures[0].ipAddress}</div>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-2 rounded border border-slate-800 text-[10px] font-mono text-slate-400">
                    <div className="text-slate-500">Document Checksum (SHA-256):</div>
                    <div className="text-amber-400 break-all">{selectedDoc.signatures[0].documentChecksum}</div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                  <FileSignature className="w-8 h-8 mx-auto text-slate-600" />
                  <div>This document version is currently unsigned.</div>
                  <div>Complete the 4-step wizard to attach a certified digital signature stamp.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: STATUTORY RETENTION POLICY (PART F) */}
      {studioTab === 'retention' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
              PART F &bull; RETENTION & NON-DESTRUCTIVE ARCHIVAL
            </span>
            <h3 className="text-lg font-black text-white mt-1">
              STATUTORY RETENTION POLICIES
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Configured statutory retention periods per document type with non-destructive auto-archival policies
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                <tr>
                  <th className="p-3">Document Category</th>
                  <th className="p-3">Mandated Retention Period</th>
                  <th className="p-3">Auto-Archive Trigger</th>
                  <th className="p-3">Statutory Legal Basis</th>
                  <th className="p-3 text-right">Deletion Policy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {DEFAULT_RETENTION_POLICIES.map((pol) => (
                  <tr key={pol.id} className="hover:bg-slate-900/50">
                    <td className="p-3 font-bold text-white font-sans">{pol.documentType}</td>
                    <td className="p-3 text-indigo-300 font-bold">
                      {pol.isPermanent ? 'PERMANENT RECORD' : `${pol.retentionYears} Years`}
                    </td>
                    <td className="p-3 text-slate-300">
                      {pol.isPermanent ? 'Perpetual Storage' : `Auto-Archive after ${pol.archiveAfterYears} Years`}
                    </td>
                    <td className="p-3 text-slate-400 font-sans text-[11px]">{pol.legalBasis}</td>
                    <td className="p-3 text-right">
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-bold border border-emerald-800">
                        NEVER AUTO-DELETE (STRICT ARCHIVAL)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: DOCUMENT AUDIT LOG (PART G) */}
      {studioTab === 'audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
              PART G &bull; DOCUMENT ACCESS AUDIT LOG
            </span>
            <h3 className="text-lg font-black text-white mt-1">
              DOCUMENT ACCESS & ACTION LOG &mdash; {selectedDoc.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive event tracking for UPLOAD, DOWNLOAD, VIEW, EDIT, SIGN, SHARE, ARCHIVE, and DELETE
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
            <table className="w-full text-xs text-left font-mono">
              <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">User & Role</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">IP Address</th>
                  <th className="p-3">Purpose & Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {(
                  selectedDoc.accessLogs || [
                    {
                      id: 'l1',
                      documentId: selectedDoc.id,
                      userId: 'usr-lao',
                      userName: 'LAO Guntur',
                      userRole: 'Land Acquisition Officer',
                      action: 'SIGN',
                      ipAddress: '10.240.12.89',
                      userAgent: 'BHUMI-SETU Client v2.1',
                      purpose: 'Digitally signed version v3.0 via e-Sign gateway',
                      accessedAt: '2026-02-15 14:30:22',
                    },
                    {
                      id: 'l2',
                      documentId: selectedDoc.id,
                      userId: 'usr-collector',
                      userName: 'District Collector, Guntur',
                      userRole: 'District Collector / Authority',
                      action: 'VIEW',
                      ipAddress: '10.240.12.10',
                      userAgent: 'BHUMI-SETU iPad Executive App',
                      purpose: 'Reviewed gazette notification draft',
                      accessedAt: '2026-02-15 11:15:00',
                    },
                  ]
                ).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/50">
                    <td className="p-3 text-slate-400 text-[11px]">{log.accessedAt}</td>
                    <td className="p-3">
                      <div className="font-bold text-white font-sans">{log.userName}</div>
                      <div className="text-[10px] text-slate-500 font-sans">{log.userRole}</div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold border border-indigo-800 text-[10px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3 text-indigo-400 text-[11px]">{log.ipAddress}</td>
                    <td className="p-3 text-slate-300 font-sans text-[11px]">{log.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: 8-STEP INTERACTIVE DEMO WALKTHROUGH (PART I) */}
      {studioTab === 'demo' && (
        <div className="bg-slate-900 border border-amber-900/80 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-800/40 pb-4 gap-3">
            <div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded bg-amber-500 text-slate-950">
                PART I &bull; DEMO FLOW WALKTHROUGH
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                8-STEP END-TO-END DEMO EXECUTION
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
                Step {demoStep} of 8
              </span>
              <button
                disabled={demoStep === 8}
                onClick={() => runDemoStep(demoStep + 1)}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow"
              >
                Next Step &rarr;
              </button>
            </div>
          </div>

          {/* Stepper Visual Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-center text-[10px] font-mono font-bold">
            {[
              '1. Upload v1',
              '2. Upload v2',
              '3. Version History',
              '4. View Diff',
              '5. Digital Sign',
              '6. Signed PDF',
              '7. Audit Log',
              '8. Retention Policy',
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
                    'Officer uploads Award document (v1.0)',
                    'Uploads corrected version (v2.0)',
                    'Views version history ledger',
                    'Shows visual & line-by-line diff between v1 and v2',
                    'Signs v2 with digital signature (e-Sign)',
                    'Downloads signed PDF with visible stamp',
                    'Inspects document audit access logs',
                    'Views applied statutory retention policy',
                  ][demoStep - 1]
                }
              </span>
            </h4>
            <p className="text-xs text-slate-300">
              {
                [
                  'Officer uploads the initial statutory Award Notification draft (v1.0) into the BHUMI-SETU secure repository with SHA-256 checksum calculation.',
                  'Officer detects a compensation discrepancy and uploads a corrected version (v2.0). The system marks v1.0 as is_current = false while preserving it in history.',
                  'Officer opens the Version History view (/documents/[id]/versions) displaying all past versions, change reasons, uploader identities, and SHA-256 hashes.',
                  'Officer launches the Diff Viewer (/documents/[id]/diff?from=v1&to=v2) showing side-by-side OCR metadata diffs and line-by-line colored text diffs (+ green additions / - red removals).',
                  'Officer enters OTP 567890 and draws digital signature on HTML5 canvas / selects DSC .pfx file to execute SHA-256 payload certification.',
                  'System generates the certified signed PDF badge with visible signature stamp, IP address, and timestamp.',
                  'System opens Document Access Audit Logs recording UPLOAD, VIEW, and SIGN actions with user IDs and timestamps.',
                  'System displays the Statutory Retention Policy (Notifications: 30 yrs, Awards: Permanent) with non-destructive archival policy.',
                ][demoStep - 1]
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
