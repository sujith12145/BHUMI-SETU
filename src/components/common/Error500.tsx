import React, { useState } from 'react';
import { ServerCrash, RefreshCw, Terminal, ArrowLeft, Bug, CheckCircle2 } from 'lucide-react';
import { ScreenTab } from '../Sidebar';

interface Error500Props {
  onNavigateTab: (tab: ScreenTab) => void;
  errorMessage?: string;
}

export const Error500: React.FC<Error500Props> = ({
  onNavigateTab,
  errorMessage = 'PostGIS 3.4 Spatial Index connection timeout during geometry polygon intersection execution.',
}) => {
  const [showTrace, setShowTrace] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [resolved, setResolved] = useState(false);

  const handleRetry = () => {
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      setResolved(true);
      setTimeout(() => {
        onNavigateTab('command-center');
      }, 1200);
    }, 1500);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 max-w-2xl w-full text-center shadow-2xl space-y-6 relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-rose-600/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* 500 Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-mono font-bold">
          <ServerCrash className="w-3.5 h-3.5 text-rose-400" />
          <span>HTTP 500 — INTERNAL SYSTEM SERVICE FAULT</span>
        </div>

        {/* Icon */}
        <div className="w-20 h-20 rounded-3xl bg-slate-950 border border-rose-900/60 flex items-center justify-center mx-auto text-rose-400 shadow-inner">
          <ServerCrash className="w-10 h-10 animate-bounce" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            SERVICE ENGINE FAULT
          </h1>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            BHUMI-SETU backend engine encountered an unhandled exception during spatial transaction execution. Self-healing service recovery has been dispatched.
          </p>
        </div>

        {/* Diagnostic Stack Trace */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left space-y-2 font-mono text-xs">
          <div className="flex justify-between items-center text-slate-300 font-bold border-b border-slate-800 pb-2">
            <span className="flex items-center space-x-1.5 text-rose-400">
              <Bug className="w-4 h-4" />
              <span>Fault Diagnosis:</span>
            </span>
            <button
              onClick={() => setShowTrace(!showTrace)}
              className="text-[10px] text-indigo-400 hover:underline flex items-center gap-1 font-sans"
            >
              <Terminal className="w-3 h-3" />
              <span>{showTrace ? 'Hide Stacktrace' : 'View Stacktrace'}</span>
            </button>
          </div>
          <p className="text-[11px] text-rose-300 font-mono bg-rose-950/40 p-2.5 rounded border border-rose-900/60 leading-relaxed">
            {errorMessage}
          </p>
          {showTrace && (
            <pre className="p-3 bg-slate-900 rounded border border-slate-800 text-[10px] text-slate-400 overflow-x-auto whitespace-pre-wrap leading-tight">
              {`Error: ${errorMessage}
    at SpatialService.executePostGISQuery (spatialService.ts:98)
    at GISLandIntelligence.renderPolygonLayer (GISLandIntelligence.tsx:342)
    at ReactCompositeComponent.mountComponent (react-dom.js:14820)
    at BHUMI_SETU_Cluster_Pod_04 (kubernetes://pod-ap-south-1)`}
            </pre>
          )}
        </div>

        {resolved ? (
          <div className="bg-emerald-950/80 border border-emerald-800 p-4 rounded-2xl text-emerald-200 text-xs font-bold flex items-center justify-center space-x-2 animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>Service instance recovered successfully! Redirecting...</span>
          </div>
        ) : (
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleRetry}
              disabled={retrying}
              className="w-full sm:w-auto px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
              <span>{retrying ? 'Executing Self-Healing Retry...' : 'Retry Service Execution'}</span>
            </button>

            <button
              onClick={() => onNavigateTab('command-center')}
              className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center space-x-2 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Safe Mode Overview</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
