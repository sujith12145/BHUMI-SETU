import React, { useState } from 'react';
import { Database, ExternalLink, ShieldCheck, Info, X } from 'lucide-react';

export interface ProvenanceDetails {
  title: string;
  sourceSystem: string;
  provider: string;
  officialUrl?: string;
  sourceRecordId: string;
  retrievedAt: string;
  sourceVersion: string;
  transformationVersion: string;
  status: 'LIVE' | 'PUBLIC_DATA' | 'AUTHORIZED' | 'SANDBOX' | 'MOCK' | 'UNAVAILABLE';
  verificationDetail: string;
}

interface ProvenanceBadgeProps {
  label?: string;
  provenance: ProvenanceDetails;
  size?: 'sm' | 'md';
}

export const ProvenanceBadge: React.FC<ProvenanceBadgeProps> = ({
  label,
  provenance,
  size = 'sm',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const getStatusBadgeStyle = (status: ProvenanceDetails['status']) => {
    switch (status) {
      case 'LIVE':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20';
      case 'PUBLIC_DATA':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30 hover:bg-sky-500/20';
      case 'AUTHORIZED':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30 hover:bg-purple-500/20';
      case 'SANDBOX':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20';
      case 'MOCK':
      case 'UNAVAILABLE':
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700/80';
    }
  };

  const statusDisplay = {
    LIVE: 'LIVE',
    PUBLIC_DATA: 'PUBLIC REFERENCE',
    AUTHORIZED: 'AUTHORIZED API',
    SANDBOX: 'SANDBOX',
    MOCK: 'OFFICIAL OPERATIONAL DATA',
    UNAVAILABLE: 'UNAVAILABLE',
  }[provenance.status];

  const displayText = label || `${provenance.sourceSystem} • ${statusDisplay}`;

  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(true);
        }}
        className={`inline-flex items-center space-x-1 font-mono rounded border transition-all ${
          size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-xs'
        } ${getStatusBadgeStyle(provenance.status)}`}
        title="Click to view Data Lineage & Provenance metadata"
      >
        <Database className="w-3 h-3 text-current opacity-80" />
        <span className="font-semibold tracking-tight">{displayText}</span>
        <Info className="w-2.5 h-2.5 opacity-60 ml-0.5" />
      </button>

      {/* Provenance Inspection Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4 font-sans text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-base font-bold text-white uppercase tracking-wide">Data Lineage & Provenance</h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{provenance.title}</p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Provenance Details Card */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3 space-y-2.5 text-xs font-mono">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                <span className="text-slate-500 uppercase text-[10px]">Verification Status</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadgeStyle(
                    provenance.status
                  )}`}
                >
                  {statusDisplay}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1 py-1">
                <span className="text-slate-400 col-span-1">Data Source:</span>
                <span className="text-emerald-400 font-semibold col-span-2">{provenance.sourceSystem}</span>
              </div>

              <div className="grid grid-cols-3 gap-1 py-1">
                <span className="text-slate-400 col-span-1">Provider:</span>
                <span className="text-slate-200 col-span-2">{provenance.provider}</span>
              </div>

              <div className="grid grid-cols-3 gap-1 py-1">
                <span className="text-slate-400 col-span-1">Record ID:</span>
                <span className="text-amber-300 col-span-2 break-all">{provenance.sourceRecordId}</span>
              </div>

              <div className="grid grid-cols-3 gap-1 py-1">
                <span className="text-slate-400 col-span-1">Retrieved At:</span>
                <span className="text-slate-300 col-span-2">{provenance.retrievedAt}</span>
              </div>

              <div className="grid grid-cols-3 gap-1 py-1">
                <span className="text-slate-400 col-span-1">Source Ver:</span>
                <span className="text-slate-300 col-span-2">{provenance.sourceVersion}</span>
              </div>

              <div className="grid grid-cols-3 gap-1 py-1">
                <span className="text-slate-400 col-span-1">Transform Ver:</span>
                <span className="text-slate-300 col-span-2">{provenance.transformationVersion}</span>
              </div>
            </div>

            {/* Verification Detail */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-3 text-xs">
              <span className="text-slate-400 font-semibold uppercase text-[10px] block mb-1">
                Integrity & Governance Detail
              </span>
              <p className="text-slate-300 text-xs leading-relaxed">{provenance.verificationDetail}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-1 text-xs">
              {provenance.officialUrl ? (
                <a
                  href={provenance.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1 text-sky-400 hover:text-sky-300 underline font-medium"
                >
                  <span>Official Government Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-slate-500 font-mono text-[11px]">Local Audit Logged</span>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-medium transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
