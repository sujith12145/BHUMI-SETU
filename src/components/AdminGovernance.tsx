import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Database,
  Code,
  Globe,
  ExternalLink,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  X,
  Filter,
  CheckCircle,
  FileSpreadsheet,
  Layers,
  ArrowRight,
  Shield,
  Search,
} from 'lucide-react';
import { UserRole } from '../types';
import { SEED_AUDIT_LOGS } from '../backend/seed';
import { OFFICIAL_SOURCE_REGISTRY } from '../integrations/sourceRegistry';
import { dilrmpProvider } from '../integrations/dilrmpProvider';
import { dataSyncEngine } from '../services/dataSyncEngine';
import { DataConflict, DataSyncJob } from '../types/integrationTypes';
import { ProvenanceBadge } from './ui/ProvenanceBadge';
import { OfficialDirectory } from './admin/OfficialDirectory';
import { AadhaarStatusDashboard } from './auth/AadhaarStatusDashboard';
import { DataImportCenter } from './admin/DataImportCenter';
import { GovernmentDataCatalog } from './admin/GovernmentDataCatalog';
import { TranslationManager } from './admin/TranslationManager';
import { GlobalSearchModal } from './search/GlobalSearchModal';
import { DataQualityDashboard } from './admin/DataQualityDashboard';
import { WebhookStudio } from './admin/WebhookStudio';
import { DigiLockerESignCenter } from './profile/DigiLockerESignCenter';
import { authService } from '../auth/authService';
import { AccessRequestQueue } from './admin/AccessRequestQueue';
import { AccessRequestReviewWorkspace } from './admin/AccessRequestReviewWorkspace';

export const AdminGovernance: React.FC<{
  onSelectUserLogin?: (user: any) => void;
}> = ({ onSelectUserLogin }) => {
  const [activeTab, setActiveTab] = useState<
    | 'officials'
    | 'aadhaar-compliance'
    | 'data-import'
    | 'data-catalog'
    | 'data-sources'
    | 'data-sync'
    | 'data-conflicts'
    | 'rbac-matrix'
    | 'db-architecture'
    | 'api-endpoints'
    | 'translations'
    | 'global-search'
    | 'data-quality'
    | 'webhooks'
    | 'digilocker-esign'
    | 'access-requests'
  >('officials');
  const [selectedAdminRequestId, setSelectedAdminRequestId] = useState<string | null>(null);
  const [showSearchStudioModal, setShowSearchStudioModal] = useState(false);

  const [sources, setSources] = useState(OFFICIAL_SOURCE_REGISTRY);
  const [syncJobs, setSyncJobs] = useState<DataSyncJob[]>(dataSyncEngine.getSyncJobs());
  const [syncFilter, setSyncFilter] = useState<'ALL' | 'RUNNING' | 'SUCCESS' | 'PARTIAL' | 'FAILED'>('ALL');
  const [conflicts, setConflicts] = useState<DataConflict[]>(dataSyncEngine.getConflicts());
  const [selectedConflict, setSelectedConflict] = useState<DataConflict | null>(null);
  const [chosenConflictVal, setChosenConflictVal] = useState<string | number>('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const dilrmpSummary = dilrmpProvider.getNationalSummary();

  const rolesList: { role: UserRole; scope: string; permissionsCount: number }[] = [
    { role: 'Central Ministry Officer', scope: 'National All-India Overview', permissionsCount: 42 },
    { role: 'DoLR Administrator', scope: 'National Land Policy & Workflow Engine', permissionsCount: 38 },
    { role: 'State Administrator', scope: 'State Jurisdiction (e.g. Andhra Pradesh)', permissionsCount: 32 },
    { role: 'District Collector / Authority', scope: 'District Land Tribunal (e.g. Guntur)', permissionsCount: 28 },
    { role: 'Land Acquisition Officer', scope: 'District Sector Level Approval', permissionsCount: 24 },
    { role: 'Revenue Officer', scope: 'Mandal Cadastral Verification', permissionsCount: 18 },
    { role: 'Finance Officer', scope: 'Disbursement & Treasury Sanction', permissionsCount: 16 },
    { role: 'Field Officer', scope: 'Mobile Geo-Tagging & Photo Spot Verification', permissionsCount: 10 },
  ];

  const handleRunSync = (sourceId: string) => {
    const src = sources.find((s) => s.sourceId === sourceId);
    if (src && (src.status === 'UNAVAILABLE' || src.status === 'MOCK')) {
      setToastMsg(`Direct machine-readable API for ${src.sourceName} is unavailable. Official public portal access provided.`);
      setTimeout(() => setToastMsg(null), 4000);
      return;
    }

    setIsSyncing(true);
    setTimeout(() => {
      const newJob = dataSyncEngine.triggerSyncJob(sourceId);
      setSyncJobs([...dataSyncEngine.getSyncJobs()]);
      setSources([...OFFICIAL_SOURCE_REGISTRY]);
      setIsSyncing(false);
      setToastMsg(`Successfully executed data sync job for ${newJob.providerName}!`);
      setTimeout(() => setToastMsg(null), 4000);
    }, 600);
  };

  const handleResolveConflictSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConflict) return;

    dataSyncEngine.resolveConflict(
      selectedConflict.id,
      chosenConflictVal || selectedConflict.sourceAVal,
      resolutionNote || 'Verified against official Mandal Revenue Register & Physical Survey',
      'M. Subba Rao (Tahsildar)'
    );

    SEED_AUDIT_LOGS.unshift({
      id: `aud-${SEED_AUDIT_LOGS.length + 1}`,
      actor_id: 'usr-revenue-01',
      actor_name: 'M. Subba Rao (Tahsildar)',
      action: 'DATA_DISCREPANCY_RESOLVED',
      resource: `/api/v1/conflicts/${selectedConflict.id}`,
      result: 'SUCCESS',
      ip_address: '10.240.14.92',
      metadata: {
        ULPIN: selectedConflict.ULPIN,
        field: selectedConflict.fieldName,
        resolvedValue: chosenConflictVal,
        note: resolutionNote,
      },
      created_at: new Date().toISOString(),
    });

    setConflicts([...dataSyncEngine.getConflicts()]);
    setToastMsg(`Resolved discrepancy conflict for parcel ${selectedConflict.ULPIN}! Audit trail recorded.`);
    setTimeout(() => setToastMsg(null), 4000);
    setSelectedConflict(null);
    setChosenConflictVal('');
    setResolutionNote('');
  };

  const filteredSyncJobs = syncJobs.filter((job) => {
    if (syncFilter === 'ALL') return true;
    return job.status === syncFilter;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-black text-white uppercase">OFFICIAL DATA & GOVERNANCE COMMAND CENTER</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Real Public & Authorized Government Data Registries, Provenance, Sync Jobs & Discrepancy Manager</p>
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-[10px] bg-emerald-950 text-emerald-300 font-mono font-bold px-2.5 py-1 rounded border border-emerald-800 flex items-center gap-1.5 shadow">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            SIH 26016 INTEGRATED
          </span>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'officials', label: '1. Official Directory & Onboarding' },
          { id: 'aadhaar-compliance', label: '2. Aadhaar Compliance & Consent' },
          { id: 'data-import', label: '3. Data Import Studio' },
          { id: 'data-catalog', label: '4. Open Data Catalog' },
          { id: 'data-sources', label: '5. Data Source Registry' },
          { id: 'data-sync', label: '6. Data Sync Center' },
          { id: 'data-conflicts', label: `7. Data Conflict Center (${conflicts.filter((c) => c.status === 'CONFLICT_REQUIRES_VERIFICATION').length})` },
          { id: 'rbac-matrix', label: '8. RBAC & Jurisdiction Matrix' },
          { id: 'db-architecture', label: '9. PostgreSQL ERD (16 Tables)' },
          { id: 'api-endpoints', label: '10. OpenAPI Endpoints' },
          { id: 'translations', label: '11. i18n Translation Studio' },
          { id: 'global-search', label: '12. Global Search Command Center' },
          { id: 'data-quality', label: '13. Data Quality & Correction Studio' },
          { id: 'webhooks', label: '14. Webhook & Event-Driven Engine' },
          { id: 'digilocker-esign', label: '15. DigiLocker & e-Sign Integration' },
          { id: 'access-requests', label: '16. Officer Access Requests (Supabase RBAC)' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-amber-500 text-slate-950 shadow font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* RENDER NEW SUB-TABS */}
      {activeTab === 'officials' && <OfficialDirectory onSelectUserLogin={onSelectUserLogin} />}
      {activeTab === 'aadhaar-compliance' && <AadhaarStatusDashboard />}
      {activeTab === 'data-import' && <DataImportCenter />}
      {activeTab === 'data-catalog' && <GovernmentDataCatalog />}
      {activeTab === 'translations' && <TranslationManager />}
      {activeTab === 'data-quality' && <DataQualityDashboard />}
      {activeTab === 'webhooks' && <WebhookStudio />}
      {activeTab === 'digilocker-esign' && <DigiLockerESignCenter />}
      {activeTab === 'access-requests' && (
        selectedAdminRequestId ? (
          <AccessRequestReviewWorkspace
            requestId={selectedAdminRequestId}
            currentUser={authService.getCurrentUser()}
            onBackToQueue={() => setSelectedAdminRequestId(null)}
            onLoginAsApprovedOfficer={(user) => {
              if (onSelectUserLogin) onSelectUserLogin(user);
              setSelectedAdminRequestId(null);
            }}
          />
        ) : (
          <AccessRequestQueue
            currentUser={authService.getCurrentUser()}
            onSelectRequest={(id) => setSelectedAdminRequestId(id)}
          />
        )
      )}

      {/* SUB-TAB 12: GLOBAL SEARCH COMMAND CENTER */}
      {activeTab === 'global-search' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <Search className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase">GLOBAL SEARCH COMMAND CENTER & METADATA INDEX</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Multi-entity search across 9 categories &bull; PostgreSQL tsvector full-text search schema &bull; Elasticsearch scaling reference
              </p>
            </div>
            <button
              onClick={() => setShowSearchStudioModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center space-x-2 shrink-0 transition-all"
            >
              <Search className="w-4 h-4" />
              <span>Launch Global Search Overlay (Ctrl+K) &rarr;</span>
            </button>
          </div>

          <GlobalSearchModal isOpen={showSearchStudioModal} onClose={() => setShowSearchStudioModal(false)} />
        </div>
      )}

      {/* SUB-TAB 1: DATA SOURCE REGISTRY */}
      {activeTab === 'data-sources' && (
        <div className="space-y-6">
          {/* DILRMP Central Summary Header */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Globe className="w-4 h-4 text-amber-400" />
                  DILRMP Central National Digitization Telemetry
                </h3>
                <p className="text-[10px] text-slate-400">Department of Land Resources (DoLR), MoRD Official Public Registry Statistics</p>
              </div>
              <ProvenanceBadge
                provenance={{
                  title: 'DILRMP Central National Telemetry',
                  sourceSystem: 'DILRMP Portal',
                  provider: 'DoLR, MoRD',
                  officialUrl: 'https://dilrmp.gov.in',
                  sourceRecordId: 'DILRMP-NAT-2026-SUMMARY',
                  retrievedAt: '08 Sep 2026 04:30 IST',
                  sourceVersion: 'v4.2',
                  transformationVersion: 'v1.0.0',
                  status: 'PUBLIC_DATA',
                  verificationDetail: 'Official DoLR progress metrics aggregated across 36 States & Union Territories.',
                }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-[10px] text-slate-400">States & UTs Tracked</div>
                <div className="text-lg font-black text-white mt-0.5">{dilrmpSummary.totalStatesTracked} Tracked</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-[10px] text-emerald-400">RoR Computerized</div>
                <div className="text-lg font-black text-emerald-300 mt-0.5">{dilrmpSummary.avgRorComputerized}%</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-[10px] text-indigo-400">Cadastral Digitized</div>
                <div className="text-lg font-black text-indigo-300 mt-0.5">{dilrmpSummary.avgCadastralDigitized}%</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-[10px] text-amber-400">ULPIN Seeded</div>
                <div className="text-lg font-black text-amber-300 mt-0.5">{dilrmpSummary.avgUlpinSeeded}%</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-[10px] text-cyan-400">Villages Covered</div>
                <div className="text-lg font-black text-cyan-300 mt-0.5">{dilrmpSummary.totalVillagesCovered.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Official Source Registry Table */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-400" />
                  Official Data Source Registry
                </h3>
                <p className="text-xs text-slate-400">Truthful classifications only: LIVE, PUBLIC_DATA, AUTHORIZED, SANDBOX, UNAVAILABLE</p>
              </div>
              <span className="text-[10px] font-mono text-slate-400">{sources.length} Sources Registered</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px] font-mono">
                    <th className="py-2.5 px-3">Source & Provider</th>
                    <th className="py-2.5 px-3">Data Type & Coverage</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Sync Health & Records</th>
                    <th className="py-2.5 px-3">Provenance</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {sources.map((s) => {
                    const isDisabled = s.status === 'UNAVAILABLE' || s.status === 'MOCK';
                    return (
                      <tr key={s.sourceId} className="hover:bg-slate-800/50">
                        <td className="py-3 px-3">
                          <div className="font-sans font-bold text-white text-xs">{s.sourceName}</div>
                          <div className="text-[10px] text-slate-400">{s.provider}</div>
                        </td>
                        <td className="py-3 px-3 font-sans">
                          <div className="text-slate-200 font-semibold">{s.dataType}</div>
                          <div className="text-[10px] text-slate-400">{s.coverage}</div>
                        </td>
                        <td className="py-3 px-3 font-sans">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              s.status === 'LIVE'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : s.status === 'PUBLIC_DATA'
                                ? 'bg-sky-950 text-sky-300 border border-sky-800'
                                : s.status === 'AUTHORIZED'
                                ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                : s.status === 'SANDBOX'
                                ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {s.status}
                          </span>
                          <div className="text-[9px] text-slate-400 mt-0.5 max-w-[170px] line-clamp-1">{s.statusDetail}</div>
                        </td>
                        <td className="py-3 px-3 text-[11px]">
                          <div className="text-emerald-400">{s.recordsCount ? s.recordsCount.toLocaleString() : 'N/A'} Recs</div>
                          <div className="text-slate-400">Fresh: {s.dataQuality.freshness}</div>
                        </td>
                        <td className="py-3 px-3">
                          <ProvenanceBadge
                            provenance={{
                              title: s.sourceName,
                              sourceSystem: s.sourceName,
                              provider: s.provider,
                              officialUrl: s.officialUrl,
                              sourceRecordId: `${s.sourceId.toUpperCase()}-LATEST`,
                              retrievedAt: s.retrievedAt,
                              sourceVersion: 'v1.0.0',
                              transformationVersion: 'v1.0.0',
                              status: s.status as any,
                              verificationDetail: s.statusDetail,
                            }}
                          />
                        </td>
                        <td className="py-3 px-3 text-right font-sans">
                          <div className="flex items-center justify-end space-x-2">
                            <a
                              href={s.officialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-sky-400 border border-slate-700 text-[10px] font-bold rounded flex items-center gap-1"
                              title="Visit official portal"
                            >
                              <ExternalLink className="w-3 h-3" /> Portal
                            </a>
                            <button
                              onClick={() => handleRunSync(s.sourceId)}
                              disabled={isSyncing || isDisabled}
                              className={`px-3 py-1 bg-slate-800 text-amber-300 border border-slate-700 font-mono text-[10px] font-bold rounded flex items-center gap-1 ${
                                isDisabled
                                  ? 'opacity-40 cursor-not-allowed text-slate-500'
                                  : 'hover:bg-slate-700'
                              }`}
                              title={isDisabled ? 'Direct machine API unavailable; official public portal available.' : 'Run Sync'}
                            >
                              <RefreshCw className={`w-3 h-3 text-amber-400 ${isSyncing ? 'animate-spin' : ''}`} /> Run Sync
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: DATA SYNC CENTER */}
      {activeTab === 'data-sync' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-amber-400" />
                  Data Sync Job Execution Queue (/admin/data-sync)
                </h3>
                <p className="text-xs text-slate-400">Automated & Manual Synchronization Jobs Across Government Integrations</p>
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center space-x-1.5 font-mono text-xs">
                {(['ALL', 'RUNNING', 'SUCCESS', 'PARTIAL', 'FAILED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setSyncFilter(st)}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition ${
                      syncFilter === st
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Job ID & Source</th>
                    <th className="py-2.5 px-3">Timestamps</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Records (Read / Ins / Upd / Rej)</th>
                    <th className="py-2.5 px-3">Validation Errors</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredSyncJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-800/50">
                      <td className="py-3 px-3">
                        <div className="font-bold text-amber-300">{job.id}</div>
                        <div className="text-slate-300 text-[11px] font-sans">{job.providerName}</div>
                      </td>
                      <td className="py-3 px-3 text-[11px] text-slate-400">
                        <div>Start: {job.startedAt.replace('T', ' ').slice(0, 19)}</div>
                        <div>End: {job.completedAt ? job.completedAt.replace('T', ' ').slice(0, 19) : 'In Progress'}</div>
                      </td>
                      <td className="py-3 px-3 font-sans">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            job.status === 'SUCCESS'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : job.status === 'RUNNING'
                              ? 'bg-amber-950 text-amber-300 border border-amber-800 animate-pulse'
                              : 'bg-red-950 text-red-300 border border-red-800'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[11px]">
                        <span className="text-white font-bold">{job.recordsRead} Read</span> &bull;{' '}
                        <span className="text-emerald-400">+{job.recordsInserted} Ins</span> &bull;{' '}
                        <span className="text-amber-300">~{job.recordsUpdated} Upd</span> &bull;{' '}
                        <span className="text-red-400">{job.recordsRejected} Rej</span>
                      </td>
                      <td className="py-3 px-3 text-[10px] text-slate-400">
                        {job.errors.length > 0 ? (
                          <span className="text-red-300 font-semibold">{job.errors.join('; ')}</span>
                        ) : (
                          <span className="text-emerald-400">0 Errors</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-sans">
                        <button
                          onClick={() => handleRunSync(job.providerId)}
                          disabled={isSyncing}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-[10px] font-bold rounded"
                        >
                          Re-Run
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: DATA CONFLICT CENTER */}
      {activeTab === 'data-conflicts' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />
                  Data Conflict & Statutory Discrepancy Queue (/admin/data-conflicts)
                </h3>
                <p className="text-xs text-slate-400">External Public Reference vs Internal BHUMI-SETU Measurement Discrepancies</p>
              </div>
              <span className="px-2.5 py-0.5 bg-red-950 text-red-300 font-mono text-[10px] font-bold border border-red-800 rounded">
                STATUTORY DISCREPANCY AUDIT
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {conflicts.map((cnf) => {
                const isPending = cnf.status === 'CONFLICT_REQUIRES_VERIFICATION';

                return (
                  <div
                    key={cnf.id}
                    className={`bg-slate-950 border p-4 rounded-xl space-y-3 shadow-md ${
                      isPending ? 'border-red-800/80 bg-red-950/10' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono text-amber-300 font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                          {cnf.ULPIN} &bull; Survey {cnf.surveyNumber} ({cnf.village})
                        </span>
                        <h4 className="font-bold text-white text-sm mt-1">Discrepancy Field: [{cnf.fieldName}]</h4>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          isPending ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        }`}
                      >
                        {cnf.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <span className="text-[10px] text-slate-400 block font-sans">Source A (Internal):</span>
                        <span className="text-white font-bold text-sm">{String(cnf.sourceAVal)}</span>
                        <div className="text-[9px] text-slate-500 font-sans line-clamp-1">{cnf.sourceAInfo.system}</div>
                      </div>

                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <span className="text-[10px] text-indigo-400 block font-sans">Source B (External):</span>
                        <span className="text-amber-300 font-bold text-sm">{String(cnf.sourceBVal)}</span>
                        <div className="text-[9px] text-slate-500 font-sans line-clamp-1">{cnf.sourceBInfo.system}</div>
                      </div>
                    </div>

                    <div className="text-[11px] font-mono text-red-300 bg-red-950/40 p-2 rounded border border-red-900/60 flex items-center justify-between">
                      <span>Variance: {cnf.difference}</span>
                      <span className="text-[9px] text-slate-400 font-sans">Assigned: {cnf.assignedOfficer}</span>
                    </div>

                    {isPending ? (
                      <button
                        onClick={() => {
                          setSelectedConflict(cnf);
                          setChosenConflictVal(cnf.sourceAVal);
                        }}
                        className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center justify-center gap-1.5"
                      >
                        <ShieldCheck className="w-4 h-4" /> Review & Resolve Discrepancy
                      </button>
                    ) : (
                      <div className="text-xs text-emerald-400 font-mono bg-emerald-950/30 p-2 rounded border border-emerald-900/60">
                        Resolved Value: <strong>{String(cnf.resolvedValue)}</strong> &bull; {cnf.resolutionNote}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: RBAC MATRIX */}
      {activeTab === 'rbac-matrix' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rolesList.map((r, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-md space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-bold text-white text-xs flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-400" />
                  {r.role}
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  {r.permissionsCount} Permissions
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Jurisdiction Scope: <strong className="text-slate-200">{r.scope}</strong>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between text-[10px] text-indigo-400 font-semibold">
                <span>View User Accounts &bull; Edit Scope</span>
                <span className="underline cursor-pointer">Configure Permissions →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUB-TAB 5: POSTGRESQL SCHEMA */}
      {activeTab === 'db-architecture' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Database className="w-4 h-4 text-amber-400" />
                  PostgreSQL Relational ERD Architecture (16 Persistent Tables)
                </h3>
                <p className="text-[11px] text-slate-400">Normalised relational entities for user identity, land parcels, awards & audit logs</p>
              </div>
              <span className="px-2.5 py-0.5 bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800 rounded">
                POSTGRESQL v16
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                { name: 'users', fields: ['id (UUID, PK)', 'employee_id (VARCHAR)', 'username (VARCHAR)', 'password_hash (ARGON2ID)'] },
                { name: 'roles & permissions', fields: ['roles.code (11 Roles)', 'permissions.code (42 Perms)', 'user_roles (user_id, role_id)'] },
                { name: 'jurisdictions', fields: ['id (UUID, PK)', 'level (NATIONAL/STATE/DISTRICT)', 'state (AP)', 'district (Guntur)'] },
                { name: 'projects & parcels', fields: ['projects.id (proj-nh48)', 'land_parcels.ULPIN', 'compensation_cases', 'rr_cases'] },
              ].map((tb, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl space-y-1">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-amber-400" /> {tb.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 space-y-0.5">
                    {tb.fields.map((f, fi) => (
                      <div key={fi}>{f}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: OPENAPI ENDPOINTS */}
      {activeTab === 'api-endpoints' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                <Code className="w-4 h-4 text-cyan-400" />
                FastAPI OAuth2 Authentication Endpoint Explorer
              </h3>
              <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                Swagger / OpenAPI 3.0.3
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              {[
                { method: 'POST', path: '/api/v1/auth/login', desc: 'Argon2id OAuth2 Bearer Token Issue' },
                { method: 'POST', path: '/api/v1/auth/logout', desc: 'Session Invalidation & Audit Logging' },
                { method: 'GET', path: '/api/v1/auth/me', desc: 'Retrieve Verified Current User & Scope' },
              ].map((ep, ei) => (
                <div key={ei} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 font-bold rounded border border-emerald-800">
                      {ep.method}
                    </span>
                    <span className="text-white font-bold">{ep.path}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-sans">{ep.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Conflict Resolution Modal */}
      {selectedConflict && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-amber-300 font-bold px-2 py-0.5 rounded bg-amber-950 border border-amber-800">
                  OFFICIAL DISCREPANCY AUDIT
                </span>
                <h3 className="text-base font-black text-white mt-1">Resolve Conflict: {selectedConflict.ULPIN}</h3>
              </div>
              <button onClick={() => setSelectedConflict(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleResolveConflictSubmit} className="space-y-4 text-xs font-sans">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 font-mono text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Source A (Internal SLA Survey):</span>
                  <span className="text-white font-bold">{String(selectedConflict.sourceAVal)}</span>
                </div>
                <div className="flex justify-between text-indigo-300">
                  <span>Source B (External Public Register):</span>
                  <span className="text-amber-300 font-bold">{String(selectedConflict.sourceBVal)}</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-white mb-1">Select Verified Correct Value</label>
                <input
                  type="text"
                  value={String(chosenConflictVal)}
                  onChange={(e) => setChosenConflictVal(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono font-bold text-sm"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-white mb-1">Official Resolution Note & Audit Justification</label>
                <textarea
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="e.g. Verified against 1994 Mandal Revenue Register & Physical FMB Ground Survey"
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-xs"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedConflict(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg shadow"
                >
                  Confirm Official Resolution & Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminGovernance;
