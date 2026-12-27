import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw, Database, Layers, ArrowRight } from 'lucide-react';
import { dataImportService, DataImportJob } from '../../services/dataImportService';

export const DataImportCenter: React.FC = () => {
  const [jobs, setJobs] = useState<DataImportJob[]>(dataImportService.getImportJobs());
  const [importType, setImportType] = useState<DataImportJob['importType']>('LAND_RECORDS');
  const [format, setFormat] = useState<DataImportJob['format']>('CSV');
  const [fileName, setFileName] = useState('AP_Guntur_Land_Registry_2026.csv');
  const [recordsCount, setRecordsCount] = useState(850);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleRunImport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      const newJob = dataImportService.processImport({
        importType,
        fileName,
        fileSizeBytes: recordsCount * 1024,
        format,
        importedBy: 'Authenticated Data Admin',
        recordsCount,
      });

      setIsProcessing(false);
      setJobs([...dataImportService.getImportJobs()]);
      setToastMsg(`Import ${newJob.id} completed! Processed ${newJob.recordsValid} valid records (${newJob.duplicatesFound} duplicates filtered).`);
      setTimeout(() => setToastMsg(null), 4000);
    }, 800);
  };

  return (
    <div className="space-y-6 font-sans text-left">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex justify-between items-center">
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <Upload className="w-5 h-5 text-amber-400" />
            National Government Data Import Studio & Provenance Engine
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Bulk ingest Land Records, Cadastral Maps, Beneficiary Lists, and Compensation Datasets (CSV, GeoJSON, Shapefile)
          </p>
        </div>
        <span className="px-3 py-1 bg-indigo-950 text-indigo-300 font-mono text-xs font-bold border border-indigo-800 rounded">
          PROVENANCE TRACKED
        </span>
      </div>

      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Import Form */}
      <form onSubmit={handleRunImport} className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 text-xs shadow-xl">
        <h3 className="font-bold text-white text-xs uppercase border-b border-slate-800 pb-2">Configure Dataset Import</h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block font-bold text-slate-300 mb-1">Dataset Category</label>
            <select
              value={importType}
              onChange={(e) => setImportType(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold"
            >
              <option value="LAND_RECORDS">Land Records (RoR / Khasra)</option>
              <option value="CADASTRAL_MAPS">Cadastral Maps (FMB Polygons)</option>
              <option value="BENEFICIARIES">Beneficiary List (R&R)</option>
              <option value="COMPENSATION_RECORDS">Compensation Awards</option>
              <option value="COURT_CASES">Court Injunction Stays</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">File Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold"
            >
              <option value="CSV">CSV / Excel</option>
              <option value="JSON">JSON Data Stream</option>
              <option value="GEOJSON">GeoJSON Vector Layer</option>
              <option value="SHAPEFILE">ESRI Shapefile (.shp)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Source File Name</label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Estimated Record Count</label>
            <input
              type="number"
              value={recordsCount}
              onChange={(e) => setRecordsCount(parseInt(e.target.value) || 100)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isProcessing}
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center justify-center space-x-2"
        >
          {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
          <span>EXECUTE DATA SCHEMA MAPPING & INGESTION PIPELINE</span>
        </button>
      </form>

      {/* History Table */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
        <h3 className="font-bold text-white text-xs uppercase border-b border-slate-800 pb-2">Recent Dataset Import Jobs</h3>

        <div className="overflow-x-auto font-mono text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <th className="py-2.5 px-3">Job ID</th>
                <th className="py-2.5 px-3">Dataset Type</th>
                <th className="py-2.5 px-3">File Name</th>
                <th className="py-2.5 px-3">Valid / Total Records</th>
                <th className="py-2.5 px-3">Provenance Hash</th>
                <th className="py-2.5 px-3">Imported At</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {jobs.map((j) => (
                <tr key={j.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-bold text-white">{j.id}</td>
                  <td className="py-2.5 px-3 text-amber-300 font-sans font-bold text-[11px]">{j.importType}</td>
                  <td className="py-2.5 px-3 text-slate-200">{j.fileName}</td>
                  <td className="py-2.5 px-3 text-emerald-400 font-bold">
                    {j.recordsValid} / {j.recordsProcessed} ({j.duplicatesFound} dupes)
                  </td>
                  <td className="py-2.5 px-3 text-indigo-300 text-[10px]">{j.provenanceHash}</td>
                  <td className="py-2.5 px-3 text-slate-400">{j.timestamp}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                      {j.status}
                    </span>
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
