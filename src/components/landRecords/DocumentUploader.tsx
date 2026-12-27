import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw, ArrowRight, ShieldCheck, Database, Layers, Eye, Sparkles } from 'lucide-react';
import { landRecordPipelineService } from '../../services/landRecordPipelineService';
import type { DocumentSource, LandRecordDocument } from '../../types/landRecordTypes';

export const DocumentUploader: React.FC<{
  onDocumentProcessed: (docId: string, recordId: string) => void;
}> = ({ onDocumentProcessed }) => {
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Metadata Input Form States
  const [docType, setDocType] = useState('Land Record (RoR Form 1B)');
  const [state, setState] = useState('Andhra Pradesh');
  const [district, setDistrict] = useState('Guntur');
  const [tehsil, setTehsil] = useState('Guntur Rural');
  const [village, setVillage] = useState('Tadikonda');
  const [recordYear, setRecordYear] = useState('2024');
  const [language, setLanguage] = useState('English + Telugu');
  const [source, setSource] = useState<DocumentSource>('MANUAL_UPLOAD');
  const [projectAssoc, setProjectAssoc] = useState('Amaravati Express Highway Expansion (P-AP-GNT-001)');

  const documentsList = landRecordPipelineService.getAllDocuments();

  const PIPELINE_STAGES = [
    { num: 1, name: 'UPLOAD', desc: 'S3 Object Storage Ingestion' },
    { num: 2, name: 'IMAGE PREPROCESSING', desc: 'Deskew, Denoise & Contrast Enhancement' },
    { num: 3, name: 'OCR / TEXT EXTRACTION', desc: 'PaddleOCR / Devanagari Tokenization' },
    { num: 4, name: 'DOCUMENT CLASSIFICATION', desc: 'RoR vs Sale Deed vs Khatian' },
    { num: 5, name: 'FIELD EXTRACTION', desc: '15+ Bounding Box Key-Value Parsing' },
    { num: 6, name: 'VALIDATION RULES', desc: 'Area Deviation & Survey Pattern Check' },
    { num: 7, name: 'CONFIDENCE SCORING', desc: 'High (95%+) / Med / Low (<80%)' },
    { num: 8, name: 'HUMAN VERIFICATION', desc: 'Route Mismatches to Officer Queue' },
    { num: 9, name: 'LAND RECORD UPDATE', desc: 'Link to GIS Parcel & Risk Engine' },
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = async (file: File) => {
    setErrorMsg(null);
    const validExts = ['pdf', 'jpg', 'jpeg', 'png', 'tiff'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (!validExts.includes(ext)) {
      setErrorMsg('Unsupported file type. Please upload a PDF, JPG, PNG, or TIFF land record document.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('File size exceeds 15 MB threshold.');
      return;
    }

    setIsUploading(true);
    setActiveStepIndex(1);

    // Simulate 9-Stage AI Processing Pipeline Stepper
    for (let i = 1; i <= 9; i++) {
      setActiveStepIndex(i);
      await new Promise((resolve) => setTimeout(resolve, 350));
    }

    try {
      const doc = await landRecordPipelineService.uploadDocument(
        { name: file.name, size: file.size, type: file.type },
        source
      );

      const result = await landRecordPipelineService.processPipeline(doc.id);
      setIsUploading(false);
      onDocumentProcessed(result.doc.id, result.record.id);
    } catch (err: any) {
      setIsUploading(false);
      setErrorMsg(err.message || 'Failed to process land record document OCR.');
    }
  };

  return (
    <div className="space-y-6 font-sans text-left">
      {/* Top Banner Notice */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 text-amber-300 font-medium">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>AI ENGINE: DEMONSTRATION MODEL (PADDLE_OCR_V3 / LLM-VISION-DEMO)</strong> &bull; SIH Problem Statement 26018 Integration
          </span>
        </div>
        <span className="px-2.5 py-1 bg-emerald-950 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-800 rounded">
          9-STAGE PIPELINE READY
        </span>
      </div>

      {/* Metadata Input Form + Drag Drop Uploader */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-5">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
              <Upload className="w-5 h-5 text-amber-400" />
              1. Document Upload & Metadata Classification (Part A1)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Specify statutory land document context prior to OCR tokenization.
            </p>
          </div>
          <span className="px-2.5 py-1 bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800 rounded">
            S3 / MINIO VAULT
          </span>
        </div>

        {/* Metadata Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Document Type</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-semibold"
            >
              <option value="Land Record (RoR Form 1B)">Land Record (RoR Form 1B)</option>
              <option value="Mutation Registry (Namantarat)">Mutation Registry (Namantarat)</option>
              <option value="Registered Sale Deed">Registered Sale Deed</option>
              <option value="Khatian / Patta Deed">Khatian / Patta Deed</option>
              <option value="Gazette Notification Sec 20A">Gazette Notification Sec 20A</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">State</label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">District</label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Tehsil / Mandal</label>
            <input
              type="text"
              value={tehsil}
              onChange={(e) => setTehsil(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Village</label>
            <input
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Record Year</label>
            <input
              type="text"
              value={recordYear}
              onChange={(e) => setRecordYear(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Document Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-semibold"
            >
              <option value="English + Telugu">English + Telugu</option>
              <option value="Hindi">Hindi (हिन्दी)</option>
              <option value="Telugu">Telugu (తెలుగు)</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
              <option value="Marathi">Marathi (मराठी)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Data Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as DocumentSource)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-semibold"
            >
              <option value="MANUAL_UPLOAD">Manual Scanned Upload</option>
              <option value="DIGILOCKER">DigiLocker Integration</option>
              <option value="STATE_BHULEKH">State Bhulekh API</option>
              <option value="SATELLITE_OCR">Remote Sensing / Satellite</option>
            </select>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-950 border border-red-800 text-red-200 p-3 rounded-lg text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Drag & Drop File Zone */}
        <form
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
            dragActive ? 'border-amber-400 bg-amber-950/20' : 'border-slate-700 bg-slate-950 hover:border-slate-600'
          }`}
        >
          <input
            type="file"
            id="file-upload"
            accept=".pdf,.jpg,.jpeg,.png,.tiff"
            onChange={handleChange}
            className="hidden"
          />

          <label htmlFor="file-upload" className="cursor-pointer space-y-3 block">
            <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 mx-auto flex items-center justify-center text-amber-400 shadow-inner">
              {isUploading ? <RefreshCw className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                {isUploading ? 'Executing AI Tokenization & Field Extraction Pipeline...' : 'Drag & drop land record file here, or click to browse'}
              </p>
              <p className="text-xs text-slate-400 mt-1">Supports PDF, JPG, PNG, TIFF (Max 15 MB per document)</p>
            </div>
          </label>
        </form>
      </div>

      {/* Visible AI Processing Pipeline Stepper (Part A2) */}
      {isUploading && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Executing 9-Stage AI Processing Pipeline
            </span>
            <span className="text-[10px] font-mono text-slate-400">Step {activeStepIndex} of 9</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 text-[10px] font-mono font-bold">
            {PIPELINE_STAGES.map((s) => {
              const isCurrent = activeStepIndex === s.num;
              const isPast = activeStepIndex > s.num;
              return (
                <div
                  key={s.num}
                  className={`p-2 rounded-lg border text-center transition-all ${
                    isCurrent
                      ? 'bg-amber-950 border-amber-500 text-amber-300 shadow ring-1 ring-amber-400'
                      : isPast
                      ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-bold text-xs">{s.num}</div>
                  <div className="truncate text-[9px] uppercase mt-0.5">{s.name}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Ingested Documents Vault Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-400" />
            Ingested Land Record Documents Vault ({documentsList.length})
          </h4>
          <span className="text-[10px] font-mono text-slate-400">PostgreSQL Metastore + Object Storage Vault</span>
        </div>

        <div className="overflow-x-auto font-mono text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <th className="py-2 px-3">Document Title</th>
                <th className="py-2 px-3">Type / Size</th>
                <th className="py-2 px-3">Upload Time</th>
                <th className="py-2 px-3">Source</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {documentsList.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-white font-sans text-xs">{doc.title}</div>
                    <div className="text-[10px] text-slate-400">{doc.id}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">
                      {doc.fileType}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1 font-mono">{doc.fileSizeFormatted}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-300">{doc.uploadTime}</td>
                  <td className="py-2.5 px-3 text-indigo-300 font-bold text-[11px]">{doc.source}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        doc.status === 'VERIFIED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : doc.status === 'VALIDATION_REQUIRED'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => onDocumentProcessed(doc.id, doc.extractedRecordId || `EXTRACT-${doc.id}`)}
                      className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] rounded shadow inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3 text-slate-950" />
                      <span>Open Split-Screen OCR Viewer</span>
                      <ArrowRight className="w-3 h-3 text-slate-950" />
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
