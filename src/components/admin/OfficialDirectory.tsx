import React, { useState } from 'react';
import { UserCheck, ShieldCheck, CheckCircle2, XCircle, AlertTriangle, Search, Filter, Lock, Eye, RefreshCw } from 'lucide-react';
import { officialOnboardingService } from '../../services/official/officialOnboardingService';
import { OfficialOnboardingApplication } from '../../services/official/officialTypes';

export const OfficialDirectory: React.FC<{
  onSelectUserLogin?: (user: any) => void;
}> = ({ onSelectUserLogin }) => {
  const [apps, setApps] = useState<OfficialOnboardingApplication[]>(officialOnboardingService.getAllApplications());
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const filtered = apps.filter((a) => {
    const matchesStatus = filterStatus === 'ALL' || a.status === filterStatus;
    const matchesSearch =
      a.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.govEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.designationTitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleApprove = (app: OfficialOnboardingApplication) => {
    const provisionedUser = officialOnboardingService.approveApplication(app.id, 'Central Ministry Admin');
    setApps([...officialOnboardingService.getAllApplications()]);
    setToastMsg(`Application ${app.id} approved! Provisioned role [${app.mappedRole}] for ${app.applicantName}.`);
    setTimeout(() => setToastMsg(null), 4000);

    if (onSelectUserLogin) {
      onSelectUserLogin(provisionedUser);
    }
  };

  const handleReject = (app: OfficialOnboardingApplication) => {
    officialOnboardingService.rejectApplication(app.id, 'Central Ministry Admin', 'ID document verification failed');
    setApps([...officialOnboardingService.getAllApplications()]);
    setToastMsg(`Application ${app.id} rejected.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  return (
    <div className="space-y-6 font-sans text-left">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-400" />
            Government Official Verification Directory & RBAC Provisioning
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Admin review queue for onboarding official accounts, service identity inspection & jurisdiction scope assignment
          </p>
        </div>

        <span className="px-3 py-1 bg-amber-950 text-amber-300 font-mono text-xs font-bold border border-amber-800 rounded">
          {apps.filter((a) => a.status === 'PENDING_ADMIN_APPROVAL').length} Pending Approval
        </span>
      </div>

      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3 font-mono text-xs">
        <div className="flex items-center space-x-2 overflow-x-auto">
          {['ALL', 'PENDING_ADMIN_APPROVAL', 'VERIFIED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filterStatus === st
                  ? 'bg-amber-500 text-slate-950 font-black'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search official name / emp ID / email..."
            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white"
          />
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="overflow-x-auto font-mono text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <th className="py-2.5 px-3">Official Name & Emp ID</th>
                <th className="py-2.5 px-3">Designation & Role</th>
                <th className="py-2.5 px-3">Official Email</th>
                <th className="py-2.5 px-3">Jurisdiction</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-slate-800/40">
                  <td className="py-3 px-3">
                    <div className="font-bold text-white font-sans text-xs">{app.applicantName}</div>
                    <div className="text-[10px] text-amber-300">{app.employeeId} ({app.id})</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="text-white font-sans font-semibold text-xs">{app.designationTitle}</div>
                    <span className="text-[10px] text-emerald-400 font-bold">Role: {app.mappedRole}</span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{app.govEmail}</td>
                  <td className="py-3 px-3 text-indigo-300">{app.assignedJurisdiction.displayName}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        app.status === 'VERIFIED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : app.status === 'PENDING_ADMIN_APPROVAL'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800 animate-pulse'
                          : 'bg-red-950 text-red-300 border border-red-800'
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right space-x-2">
                    {app.status === 'PENDING_ADMIN_APPROVAL' && (
                      <>
                        <button
                          onClick={() => handleApprove(app)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded shadow"
                        >
                          Approve Application
                        </button>
                        <button
                          onClick={() => handleReject(app)}
                          className="px-2.5 py-1 bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 text-[10px] font-bold rounded"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {app.status === 'VERIFIED' && (
                      <span className="text-[10px] text-slate-500 font-sans font-bold">Approved by {app.verifiedBy || 'Admin'}</span>
                    )}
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
