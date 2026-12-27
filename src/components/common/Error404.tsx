import React from 'react';
import { MapPinOff, ArrowLeft, Home, Search, Compass } from 'lucide-react';
import { ScreenTab } from '../Sidebar';

interface Error404Props {
  onNavigateTab: (tab: ScreenTab) => void;
  requestedRoute?: string;
}

export const Error404: React.FC<Error404Props> = ({ onNavigateTab, requestedRoute = '/invalid-module' }) => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 max-w-xl w-full text-center shadow-2xl space-y-6 relative overflow-hidden">
        {/* Glowing Background Backdrop */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* 404 Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-800 text-indigo-300 text-xs font-mono font-bold">
          <Compass className="w-3.5 h-3.5 text-indigo-400" />
          <span>HTTP 404 — MODULE LOCATION NOT FOUND</span>
        </div>

        {/* Icon & Graphic */}
        <div className="w-20 h-20 rounded-3xl bg-slate-950 border border-slate-800 flex items-center justify-center mx-auto text-indigo-400 shadow-inner">
          <MapPinOff className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            CADASTRAL ROUTE UNMAPPED
          </h1>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            The requested module endpoint <code className="text-indigo-300 font-mono text-xs bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">{requestedRoute}</code> does not exist in the BHUMI-SETU National Directory or has been archived.
          </p>
        </div>

        {/* Quick Search & Suggested Destinations */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Suggested Primary Modules</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => onNavigateTab('command-center')}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-left flex items-center space-x-2 transition-colors"
            >
              <Home className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">Command Center</span>
            </button>
            <button
              onClick={() => onNavigateTab('gis-map')}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-left flex items-center space-x-2 transition-colors"
            >
              <Search className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="truncate">GIS Land Registry</span>
            </button>
          </div>
        </div>

        {/* Primary Call to Action */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => onNavigateTab('command-center')}
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to National Overview</span>
          </button>
        </div>
      </div>
    </div>
  );
};
