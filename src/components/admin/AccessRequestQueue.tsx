import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  UserCheck,
  FileText,
  Building2,
  Lock,
  ArrowUpRight,
  RefreshCw,
  Sparkles,
  Layers,
  Check,
  X,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { accessRequestService } from '../../services/accessRequestService';
import { AccessRequest, AccessRequestStatus, ReviewQueueStats } from '../../types/accessRequestTypes';
import { UserSession, Role } from '../../auth/types';

interface AccessRequestQueueProps {
  currentUser: UserSession;
  onSelectRequest: (requestId: string) => void;
  onOpenNewRequestModal?: () => void;
  onOpenDemoBench?: () => void;
}

export const AccessRequestQueue: React.FC<AccessRequestQueueProps> = ({
  currentUser,
  onSelectRequest,
  onOpenNewRequestModal,
  onOpenDemoBench,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | AccessRequestStatus>('ALL');
  const [roleFilter, setRoleFilter] = useState<'ALL' | Role>('ALL');
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch live stats & requests from service
  const stats: ReviewQueueStats = useMemo(() => {
    return accessRequestService.getStats();
  }, [refreshKey]);

  const allRequests: AccessRequest[] = useMemo(() => {
    return accessRequestService.getAllRequests();
  }, [refreshKey]);

  // Unique jurisdictions list for filter dropdown
  const uniqueDistricts = useMemo(() => {
    const set = new Set<string>();
    allRequests.forEach((r) => {
      if (r.requestedDistrict) set.add(r.requestedDistrict);
    });
    return Array.from(set);
  }, [allRequests]);

  // Filtered requests
  const filteredRequests = useMemo(() => {
    return allRequests.filter((req) => {
      if (statusFilter !== 'ALL' && req.status !== statusFilter) return false;
      if (roleFilter !== 'ALL' && req.requestedRole !== roleFilter) return false;
      if (jurisdictionFilter !== 'ALL' && req.requestedDistrict !== jurisdictionFilter) return false;

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesName = req.fullName.toLowerCase().includes(q);
        const matchesEmp = req.employeeId.toLowerCase().includes(q);
        const matchesReqNum = req.requestNumber.toLowerCase().includes(q);
        const matchesDept = req.department.toLowerCase().includes(q);
        if (!matchesName && !matchesEmp && !matchesReqNum && !matchesDept) return false;
      }

      return true;
    });
  }, [allRequests, statusFilter, roleFilter, jurisdictionFilter, searchTerm]);

  // Helper to check if request is in current reviewer's jurisdiction
  const isJurisdictionMatch = (req: AccessRequest): boolean => {
    if (currentUser.role === 'CENTRAL_MINISTRY') return true;
    if (currentUser.role === 'STATE_ADMIN') {
      return (
        !currentUser.jurisdiction.state ||
        currentUser.jurisdiction.state.toLowerCase() === req.requestedState.toLowerCase()
      );
    }
    if (currentUser.role === 'DISTRICT_AUTHORITY') {
      return (
        !currentUser.jurisdiction.district ||
        currentUser.jurisdiction.district.toLowerCase() === req.requestedDistrict.toLowerCase()
      );
    }
    return true;
  };

  const handleResetDemoState = () => {
    accessRequestService.resetAll();
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Top Banner Notice */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-xl shrink-0">
            🏛️
          </div>
          <div>
            <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider">
              RBAC & Administrative Identity Verification Engine
            </div>
            <h2 className="text-lg font-black text-white">GOVERNMENT OFFICER ACCESS AUTHORIZATION QUEUE</h2>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleResetDemoState}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
            title="Reset queue to baseline demonstration requests"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Bench</span>
          </button>

          {onOpenDemoBench && (
            <button
              onClick={onOpenDemoBench}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-950" />
              <span>Demonstration Scenarios</span>
            </button>
          )}

          {onOpenNewRequestModal && (
            <button
              onClick={onOpenNewRequestModal}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Simulate Applicant</span>
            </button>
          )}
        </div>
      </div>

      {/* Review Queue Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Requests</div>
          <div className="text-2xl font-black text-white font-mono">{stats.totalRequests}</div>
          <div className="text-[10px] text-slate-500">Supabase Ledger</div>
        </div>

        <div className="bg-slate-900 border border-indigo-900/60 rounded-2xl p-3.5 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Under Review</div>
          <div className="text-2xl font-black text-indigo-300 font-mono">{stats.underReview}</div>
          <div className="text-[10px] text-indigo-400/70">Awaiting Decision</div>
        </div>

        <div className="bg-slate-900 border border-amber-900/60 rounded-2xl p-3.5 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Correction Needed</div>
          <div className="text-2xl font-black text-amber-300 font-mono">{stats.correctionRequired}</div>
          <div className="text-[10px] text-amber-400/70">With Applicant</div>
        </div>

        <div className="bg-slate-900 border border-emerald-900/60 rounded-2xl p-3.5 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Approved / Active</div>
          <div className="text-2xl font-black text-emerald-300 font-mono">{stats.approved + stats.activated}</div>
          <div className="text-[10px] text-emerald-400/70">Provisioned Officers</div>
        </div>

        <div className="bg-slate-900 border border-red-900/60 rounded-2xl p-3.5 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-red-400">Rejected</div>
          <div className="text-2xl font-black text-red-300 font-mono">{stats.rejected}</div>
          <div className="text-[10px] text-red-400/70">Ineligible / Invalid</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Turnaround</div>
          <div className="text-2xl font-black text-white font-mono">{stats.averageTurnaroundHours}h</div>
          <div className="text-[10px] text-emerald-400 font-semibold">&bull; SLA: 48h Mandate</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Officer Name, Employee ID, Tracking ID (BRQ-...), or Department..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="CORRECTION_REQUIRED">Correction Required</option>
              <option value="ACTIVATED">Activated / Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="ALL">All Roles</option>
              <option value="FIELD_OFFICER">Field Officer</option>
              <option value="REVENUE_OFFICER">Revenue Officer</option>
              <option value="LAO">Land Acquisition Officer</option>
              <option value="FINANCE_OFFICER">Finance Officer</option>
              <option value="RR_OFFICER">R&R Officer</option>
              <option value="AUDITOR">Auditor</option>
            </select>

            {/* District Filter */}
            <select
              value={jurisdictionFilter}
              onChange={(e) => setJurisdictionFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="ALL">All Districts</option>
              {uniqueDistricts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Current Reviewer Authority Scope Bar */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              Active Authorizing Officer: <strong className="text-white">{currentUser.name}</strong> (
              <span className="text-amber-400 font-mono font-bold">{currentUser.role}</span>)
            </span>
          </div>
          <div className="flex items-center space-x-1.5 font-mono text-[11px]">
            <span>Jurisdiction Scope:</span>
            <span className="px-2 py-0.5 bg-slate-800 text-slate-200 rounded border border-slate-700 font-bold">
              {currentUser.jurisdiction.level} &bull; {currentUser.jurisdiction.district || currentUser.jurisdiction.state}
            </span>
          </div>
        </div>
      </div>

      {/* Queue Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Tracking ID</th>
                <th className="py-3 px-4">Applicant Officer</th>
                <th className="py-3 px-4">Requested Role & Scope</th>
                <th className="py-3 px-4">Target Jurisdiction</th>
                <th className="py-3 px-4">Jurisdiction Scrutiny</th>
                <th className="py-3 px-4">Evidence Documents</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-medium">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 text-xs">
                    No access requests matching current filters.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => {
                  const inScope = isJurisdictionMatch(req);
                  return (
                    <tr
                      key={req.id}
                      className="hover:bg-slate-800/50 transition-colors group cursor-pointer"
                      onClick={() => onSelectRequest(req.id)}
                    >
                      {/* Tracking ID */}
                      <td className="py-3 px-4 font-mono font-bold text-amber-400">
                        {req.requestNumber}
                        <div className="text-[10px] text-slate-500 font-normal">{req.submittedAt}</div>
                      </td>

                      {/* Applicant */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-white group-hover:text-indigo-300 transition-colors">
                          {req.fullName}
                        </div>
                        <div className="text-[10px] text-slate-400">{req.designation}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{req.employeeId}</div>
                      </td>

                      {/* Requested Role & Level */}
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-indigo-950/70 border border-indigo-800/60 text-indigo-300 rounded font-mono font-bold text-[10px]">
                          {req.requestedRole}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1">{req.organizationName}</div>
                      </td>

                      {/* Target Jurisdiction */}
                      <td className="py-3 px-4">
                        <div className="text-white font-bold">{req.requestedDistrict}</div>
                        <div className="text-[10px] text-slate-400">
                          {req.requestedTehsil ? `${req.requestedTehsil}, ` : ''}
                          {req.requestedState}
                        </div>
                      </td>

                      {/* Jurisdiction Scrutiny Check */}
                      <td className="py-3 px-4">
                        {inScope ? (
                          <span className="px-2 py-0.5 bg-emerald-950/70 text-emerald-300 border border-emerald-800/60 rounded text-[10px] font-bold inline-flex items-center gap-1">
                            <Check className="w-3 h-3" /> In Reviewer Scope
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-red-950/80 text-red-300 border border-red-800/80 rounded text-[10px] font-bold inline-flex items-center gap-1 animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-red-400" /> Out of Jurisdiction (403)
                          </span>
                        )}
                      </td>

                      {/* Evidence Documents */}
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <div className="flex items-center space-x-1.5 text-slate-300">
                          <FileText className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{req.identityDocuments.length} Evidence Doc(s)</span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {req.identityDocuments[0]?.documentType || 'ID Proof'}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black border uppercase inline-flex items-center gap-1 ${
                            req.status === 'ACTIVATED' || req.status === 'APPROVED'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                              : req.status === 'CORRECTION_REQUIRED'
                              ? 'bg-amber-950 text-amber-300 border-amber-800'
                              : req.status === 'REJECTED'
                              ? 'bg-red-950 text-red-300 border-red-800'
                              : 'bg-indigo-950 text-indigo-300 border-indigo-800'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                          {req.status.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectRequest(req.id);
                          }}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Review Dossier</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
