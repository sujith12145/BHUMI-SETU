import React, { useState } from 'react';
import { FAMILIES_DATA, AffectedFamily } from '../data/mockData';
import {
  Home,
  Users,
  CheckCircle2,
  Building2,
  MapPin,
  ExternalLink,
  Eye,
  X,
  Clock,
  Briefcase,
  Zap,
  Droplets,
  School,
  Activity,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';
import { VulnerabilityDashboard } from './rr/VulnerabilityDashboard';

interface RRCenterProps {
  onNavigateTab: (tab: any) => void;
}

export const RRCenter: React.FC<RRCenterProps> = ({ onNavigateTab }) => {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'vulnerability'>('overview');
  const [families, setFamilies] = useState<AffectedFamily[]>(FAMILIES_DATA);
  const [selectedFamily, setSelectedFamily] = useState<AffectedFamily | null>(null);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Home className="w-6 h-6 text-purple-400" />
            <h2 className="text-lg font-black text-white">REHABILITATION & RESETTLEMENT (R&R) COMMAND CENTER</h2>
            <span className="px-2.5 py-0.5 rounded bg-purple-950 text-purple-300 font-mono text-[10px] border border-purple-800 font-bold">
              RFCTLARR Statutory R&R Schedule II
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Affected Family Entitlements, Model Colony Resettlement Infrastructure & Livelihood Grants
          </p>
        </div>

        <div className="flex items-center space-x-4 shrink-0">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-bold">National R&R Completion Rate</span>
            <div className="text-xl font-black font-mono text-purple-400">63.0% COMPLETED</div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Bar */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 text-xs font-bold font-mono">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-lg transition-all ${
            activeSubTab === 'overview'
              ? 'bg-purple-600 text-white font-black shadow'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          1. R&R Entitlements & Model Colony Infra
        </button>
        <button
          onClick={() => setActiveSubTab('vulnerability')}
          className={`px-4 py-2 rounded-lg transition-all ${
            activeSubTab === 'vulnerability'
              ? 'bg-rose-600 text-white font-black shadow'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          2. Vulnerability & Social Category Mapping (/rr/vulnerability)
        </button>
      </div>

      {activeSubTab === 'vulnerability' ? (
        <VulnerabilityDashboard />
      ) : (
        <>
          {/* 2. Top KPI Cards Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Affected Families</div>
          <div className="text-base font-black text-white font-mono mt-1">82,418</div>
          <div className="text-[9px] text-slate-500 mt-0.5">Total Identified Families</div>
        </div>

        <div className="bg-purple-950/60 border border-purple-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-purple-300 uppercase">R&R Completed</div>
          <div className="text-base font-black text-purple-400 font-mono mt-1">51,923</div>
          <div className="text-[9px] text-purple-300 mt-0.5">63.0% Fully Settled</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-sky-400 uppercase">Housing Plots Allotted</div>
          <div className="text-base font-black text-sky-300 font-mono mt-1">68,450</div>
          <div className="text-[9px] text-sky-400 mt-0.5">83.0% Plots Handed Over</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-indigo-400 uppercase">Livelihood Training</div>
          <div className="text-base font-black text-indigo-300 font-mono mt-1">42,180</div>
          <div className="text-[9px] text-indigo-400 mt-0.5">Skills Certified</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-emerald-400 uppercase">Employment Assigned</div>
          <div className="text-base font-black text-emerald-300 font-mono mt-1">18,920</div>
          <div className="text-[9px] text-emerald-400 mt-0.5">Project / Govt Jobs</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-amber-400 uppercase">Colony Infra Progress</div>
          <div className="text-base font-black text-amber-300 font-mono mt-1">83.5%</div>
          <div className="text-[9px] text-amber-400 mt-0.5">Civic Utilities Ready</div>
        </div>
      </div>

      {/* 3. Model Resettlement Colony Infrastructure Monitoring */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Mangalagiri Model Resettlement Colony &mdash; Civic Infrastructure Progress
          </h3>
          <span className="text-[10px] font-mono text-purple-400 font-bold">5 Essential Utilities</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {/* Water Supply */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-400 flex items-center gap-1">
                <Droplets className="w-4 h-4" /> Water Supply
              </span>
              <span className="font-mono text-xs font-black text-white">92%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-sky-400 h-full w-[92%]"></div>
            </div>
            <div className="text-[10px] text-slate-400">Overhead Tanks & Pipelines</div>
          </div>

          {/* Electricity */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                <Zap className="w-4 h-4" /> Electricity & Solar
              </span>
              <span className="font-mono text-xs font-black text-white">88%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-amber-400 h-full w-[88%]"></div>
            </div>
            <div className="text-[10px] text-slate-400">Sub-station & LED Lighting</div>
          </div>

          {/* Roads & Drainage */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 flex items-center gap-1">
                <Building2 className="w-4 h-4" /> Asphalt Roads
              </span>
              <span className="font-mono text-xs font-black text-white">75%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-400 h-full w-[75%]"></div>
            </div>
            <div className="text-[10px] text-slate-400">Internal Roads & Drains</div>
          </div>

          {/* School */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <School className="w-4 h-4" /> Primary School
              </span>
              <span className="font-mono text-xs font-black text-white">100%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-400 h-full w-full"></div>
            </div>
            <div className="text-[10px] text-emerald-400">Ready for Academic Year</div>
          </div>

          {/* Health Facility */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-400 flex items-center gap-1">
                <Activity className="w-4 h-4" /> Health Center
              </span>
              <span className="font-mono text-xs font-black text-white">60%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-purple-400 h-full w-[60%]"></div>
            </div>
            <div className="text-[10px] text-slate-400">PHC Building Construction</div>
          </div>
        </div>
      </div>

      {/* 4. Affected Family Profiles Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-3">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Affected Families R&R Profiles ({families.length})
            </h3>
            <p className="text-xs text-slate-400">Linked to Projects, Parcels & Model Resettlement Colonies</p>
          </div>
          <span className="text-[10px] font-mono text-purple-400 font-bold">
            RFCTLARR Schedule II Tracked
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Family ID</th>
                <th className="p-3">Head of Family</th>
                <th className="p-3">Village & Project</th>
                <th className="p-3">Members</th>
                <th className="p-3">Land / Structure Loss</th>
                <th className="p-3">Housing Status</th>
                <th className="p-3">Livelihood Support</th>
                <th className="p-3">Overall R&R Progress</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono">
              {families.map((fam) => (
                <tr key={fam.id} className="hover:bg-slate-800/50 transition-all">
                  <td className="p-3 font-bold text-white">{fam.id}</td>

                  {/* Head Name */}
                  <td className="p-3 font-sans">
                    <div className="font-bold text-white">{fam.headName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">Comp: ₹{fam.compLakhs} Lakhs</div>
                  </td>

                  {/* Village & Project Link */}
                  <td className="p-3 font-sans">
                    <button
                      onClick={() => onNavigateTab('project-twin')}
                      className="font-bold text-slate-200 hover:text-indigo-400 text-left flex items-center gap-1"
                    >
                      <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="truncate max-w-[140px]">NH-48 Guntur Sector</span>
                    </button>
                    <div className="text-[10px] text-slate-400 font-mono">{fam.village} Village</div>
                  </td>

                  {/* Members */}
                  <td className="p-3 text-slate-300 font-bold">
                    {fam.membersCount} Members
                  </td>

                  {/* Loss */}
                  <td className="p-3 font-sans">
                    <div className="font-bold text-amber-400 font-mono">4.82 Acres Lost</div>
                    <div className="text-[10px] text-slate-400">Pucca House Demolished</div>
                  </td>

                  {/* Housing Status */}
                  <td className="p-3 font-sans">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      fam.housingStatus === 'ALLOTTED'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : fam.housingStatus === 'CONSTRUCTION_IN_PROGRESS'
                        ? 'bg-sky-950 text-sky-300 border border-sky-800'
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {fam.housingStatus}
                    </span>
                  </td>

                  {/* Livelihood Support */}
                  <td className="p-3 font-sans">
                    <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 text-[10px] font-mono font-bold border border-indigo-800">
                      {fam.livelihoodSupport}
                    </span>
                  </td>

                  {/* Progress Bar */}
                  <td className="p-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-purple-500 h-full rounded-full"
                          style={{ width: `${fam.overallPct}%` }}
                        ></div>
                      </div>
                      <span className="font-bold text-white">{fam.overallPct}%</span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="p-3 text-right font-sans">
                    <button
                      onClick={() => setSelectedFamily(fam)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] rounded border border-slate-700 flex items-center space-x-1"
                    >
                      <Eye className="w-3 h-3 text-purple-400" />
                      <span>View Profile</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Family Profile Detail Drawer / Modal */}
      {selectedFamily && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                  {selectedFamily.id} &bull; {selectedFamily.resettlementColonyName}
                </span>
                <h3 className="text-lg font-black text-white mt-1">{selectedFamily.headName}</h3>
                <div className="text-xs text-slate-400 mt-0.5">
                  Village {selectedFamily.village} &bull; Family Size: {selectedFamily.membersCount} Members
                </div>
              </div>
              <button onClick={() => setSelectedFamily(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Statutory Entitlements Grid */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-slate-300 flex items-center justify-between border-b border-slate-800 pb-2">
                <span>RFCTLARR Schedule II Statutory Entitlements</span>
                <span className="font-mono text-purple-400 font-bold">{selectedFamily.overallPct}% Settled</span>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-sans">Cash Compensation Award</div>
                  <div className="font-bold text-emerald-400 mt-0.5">₹{selectedFamily.compLakhs} Lakhs ({selectedFamily.compStatus})</div>
                </div>
                <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-sans">Housing Plot Allotment</div>
                  <div className="font-bold text-sky-400 mt-0.5">Plot #142 (Mangalagiri Colony)</div>
                </div>
                <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-sans">One-Time Resettlement Grant</div>
                  <div className="font-bold text-amber-400 mt-0.5">₹5.00 Lakhs Disbursed</div>
                </div>
                <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-sans">Livelihood Assistance</div>
                  <div className="font-bold text-indigo-400 mt-0.5">{selectedFamily.livelihoodSupport}</div>
                </div>
              </div>
            </div>

            {/* Linked Entity Links */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-slate-300 border-b border-slate-800 pb-1.5">
                Linked Project & Land Parcel Entity
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => {
                    setSelectedFamily(null);
                    onNavigateTab('project-twin');
                  }}
                  className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-lg border border-slate-800 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <Building2 className="w-4 h-4 text-indigo-400" />
                    <span>View Project Twin</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setSelectedFamily(null);
                    onNavigateTab('gis-map');
                  }}
                  className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-lg border border-slate-800 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <MapPin className="w-4 h-4 text-sky-400" />
                    <span>View Parcel on GIS</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setSelectedFamily(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-lg"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
