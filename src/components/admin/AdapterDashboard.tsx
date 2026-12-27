/**
 * BHUMI-SETU — Government API Integration Adapter Dashboard
 * Screen: /admin/adapters
 */

import React, { useState } from 'react';
import type { ScreenTab } from '../Sidebar';
import {
  Server,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Terminal,
  Clock,
  ShieldCheck,
  Zap,
  Globe,
  Database,
  Search,
  ChevronRight,
  FileCode,
  X,
  Radio,
  Copy,
} from 'lucide-react';
import { adapterRegistry } from '../../services/adapters/adapterRegistry';
import { AdapterHealth, AdapterCallLog, AdapterResponse, AdapterStatus } from '../../services/adapters/adapterTypes';
import { UserSession } from '../../auth/types';

interface AdapterDashboardProps {
  user?: UserSession | null;
  onNavigateTab?: (tab: ScreenTab) => void;
}

export const AdapterDashboard: React.FC<AdapterDashboardProps> = () => {
  const [healthList, setHealthList] = useState<AdapterHealth[]>(adapterRegistry.getAllHealth());
  const [callLogs, setCallLogs] = useState<AdapterCallLog[]>(adapterRegistry.getCallLogs());
  const [selectedAdapterId, setSelectedAdapterId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<AdapterResponse | null>(null);
  const [isLoadingTest, setIsLoadingTest] = useState<boolean>(false);
  const [customParams, setCustomParams] = useState<Record<string, string>>({
    survey_no: '128/2A',
    village: 'Thullur',
    parcel_id: 'AP-GNT-0128',
    comp_id: 'COMP-001',
    aadhaar_number: '999988887777',
    recipient_phone: '+91 94401 92831',
  });
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [copiedLogId, setCopiedLogId] = useState<string | null>(null);

  const refreshHealth = () => {
    setHealthList(adapterRegistry.getAllHealth());
    setCallLogs(adapterRegistry.getCallLogs());
  };

  const handleToggleFailure = (adapterId: string, currentStatus: AdapterStatus) => {
    const isCurrentlyFailing = currentStatus === 'UNAVAILABLE';
    adapterRegistry.toggleFailureSimulation(adapterId, !isCurrentlyFailing);
    refreshHealth();
  };

  const handleOpenTestModal = (adapterId: string) => {
    setSelectedAdapterId(adapterId);
    setTestResult(null);
  };

  const handleRunTest = async () => {
    if (!selectedAdapterId) return;
    setIsLoadingTest(true);
    try {
      const res = await adapterRegistry.testEndpoint(selectedAdapterId, customParams);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({
        success: false,
        status: 500,
        data: null,
        provenance: {
          source_name: 'System Error',
          source_url: '',
          retrieved_at: new Date().toISOString(),
          source_version: 'v1',
          data_as_of: new Date().toISOString(),
          is_mock: true,
        },
        latencyMs: 0,
        endpoint: selectedAdapterId,
        timestamp: new Date().toISOString(),
        error: err.message,
      });
    } finally {
      setIsLoadingTest(false);
      refreshHealth();
    }
  };

  const handleCopyJson = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLogId(id);
    setTimeout(() => setCopiedLogId(null), 2000);
  };

  const selectedAdapterHealth = selectedAdapterId
    ? healthList.find((a) => a.adapterId === selectedAdapterId)
    : null;

  const filteredAdapters = healthList.filter(
    (a) =>
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.systemCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.endpointUrl.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: AdapterStatus) => {
    switch (status) {
      case 'ONLINE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            ONLINE
          </span>
        );
      case 'SIMULATED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-700/60 shadow-sm">
            <Radio className="w-3 h-3 text-indigo-400" />
            SIMULATED
          </span>
        );
      case 'SANDBOX':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-950/80 text-amber-300 border border-amber-700/60 shadow-sm">
            <Zap className="w-3 h-3 text-amber-400" />
            SANDBOX
          </span>
        );
      case 'UNAVAILABLE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-950/80 text-red-300 border border-red-700/60 shadow-sm">
            <AlertTriangle className="w-3 h-3 text-red-400" />
            UNAVAILABLE
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
            {status}
          </span>
        );
    }
  };

  const totalAdapters = healthList.length;
  const onlineCount = healthList.filter((a) => a.status === 'ONLINE' || a.status === 'SIMULATED' || a.status === 'SANDBOX').length;
  const avgLatency = Math.round(healthList.reduce((acc, a) => acc + a.avgLatencyMs, 0) / totalAdapters);
  const overallSuccessRate = Math.round(healthList.reduce((acc, a) => acc + a.successRate, 0) / totalAdapters);

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-100">
      {/* Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400 shadow-inner">
              <Server className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-white uppercase">
                  Government API Adapters & Health Center
                </h1>
                <span className="bg-indigo-900/60 text-indigo-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-indigo-700">
                  7 GOVT SYSTEMS
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                BHUMI-SETU High-Availability Integration Gateway • Unified Data Provenance Metadata • Non-Blocking Failure Safety
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={refreshHealth}
              className="flex items-center space-x-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 transition-all shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
              <span>Ping All Systems</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Database className="w-5 h-5 text-indigo-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Registered Adapters</div>
              <div className="text-lg font-black text-white font-mono">{totalAdapters} Systems</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Operational Status</div>
              <div className="text-lg font-black text-emerald-400 font-mono">
                {onlineCount}/{totalAdapters} Active
              </div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Clock className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Avg API Latency</div>
              <div className="text-lg font-black text-amber-300 font-mono">{avgLatency} ms</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Gateway Success Rate</div>
              <div className="text-lg font-black text-blue-300 font-mono">{overallSuccessRate}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Table & Audit Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Adapter Status Table (Span 2) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-400" />
                  Government API Gateway Status Matrix
                </h3>
                <p className="text-[11px] text-slate-400">Live operational state, response time, and sandbox testing</p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Filter adapters..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-950 text-xs border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 w-48 font-sans"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3.5">Adapter / System</th>
                    <th className="py-3 px-3.5">Status</th>
                    <th className="py-3 px-3.5">Last Call</th>
                    <th className="py-3 px-3.5">Success Rate</th>
                    <th className="py-3 px-3.5">Avg Latency</th>
                    <th className="py-3 px-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-sans">
                  {filteredAdapters.map((item) => (
                    <tr key={item.adapterId} className="hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-3.5">
                        <div className="font-bold text-white text-xs">{item.name}</div>
                        <div className="text-[10px] text-indigo-300 font-mono flex items-center gap-1.5 mt-0.5">
                          <span>{item.systemCode}</span>
                          <span className="text-slate-600">•</span>
                          <span className="text-slate-400 truncate max-w-[140px]">{item.endpointUrl}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap">{getStatusBadge(item.status)}</td>

                      <td className="py-3 px-3.5 whitespace-nowrap text-[11px] text-slate-300 font-mono">
                        {item.lastCallTimestamp ? (
                          <span>{new Date(item.lastCallTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className="w-12 bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                            <div
                              className={`h-full ${item.successRate > 90 ? 'bg-emerald-400' : item.successRate > 50 ? 'bg-amber-400' : 'bg-red-500'}`}
                              style={{ width: `${item.successRate}%` }}
                            ></div>
                          </div>
                          <span className="font-mono font-bold text-slate-200 text-[11px]">{item.successRate}%</span>
                        </div>
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap font-mono text-[11px] text-amber-300">
                        {item.avgLatencyMs} ms
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap text-right space-x-1.5">
                        <button
                          onClick={() => handleOpenTestModal(item.adapterId)}
                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] rounded transition-all shadow-sm"
                        >
                          Test Endpoint
                        </button>
                        <button
                          onClick={() => handleToggleFailure(item.adapterId, item.status)}
                          title={item.status === 'UNAVAILABLE' ? 'Restore normal connection' : 'Simulate API failure state'}
                          className={`px-2 py-1 text-[10px] font-mono font-bold rounded border transition-all ${
                            item.status === 'UNAVAILABLE'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-700 hover:bg-emerald-900'
                              : 'bg-slate-800 text-red-300 border-slate-700 hover:bg-red-950/60'
                          }`}
                        >
                          {item.status === 'UNAVAILABLE' ? 'Restore' : 'Fail Test'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data Provenance & Failure Handling Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center space-x-2 text-indigo-400 font-bold text-xs uppercase tracking-wide">
                <Globe className="w-4 h-4" />
                <span>Mandatory Data Provenance Standard</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Every adapter response strictly attaches a standardized <code className="bg-slate-950 text-indigo-300 px-1 rounded font-mono text-[10px]">DataProvenance</code> payload containing source agency name, version, source URL, data validity timestamp, and explicit <code className="bg-slate-950 text-amber-300 px-1 rounded font-mono text-[10px]">is_mock: true</code> flag for hackathon auditing.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs uppercase tracking-wide">
                <ShieldCheck className="w-4 h-4" />
                <span>Non-Blocking Failure Safety</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                If any government external API endpoint experiences a network breakdown (HTTP 503/500), BHUMI-SETU gracefully falls back to local cached snapshots without crashing the primary acquisition workflow or blocking land officers.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Live Call Audit Log Stream */}
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Live Gateway Call Stream
                </h3>
              </div>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                {callLogs.length} LOGS
              </span>
            </div>

            <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
              {callLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-1.5 hover:border-slate-700 transition-all text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{log.adapterName}</span>
                    <span
                      className={`font-mono text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        log.isSuccess
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-red-950 text-red-300 border border-red-800'
                      }`}
                    >
                      HTTP {log.responseStatus}
                    </span>
                  </div>

                  <div className="font-mono text-[10px] text-slate-400 flex items-center justify-between">
                    <span className="text-indigo-400 font-bold">{log.requestMethod} {log.endpoint}</span>
                    <span className="text-amber-300">{log.latencyMs} ms</span>
                  </div>

                  {log.errorDetails && (
                    <div className="text-[10px] text-red-400 font-mono bg-red-950/30 p-1.5 rounded border border-red-900/50 mt-1">
                      ⚠️ {log.errorDetails}
                    </div>
                  )}

                  <div className="text-[9px] text-slate-500 font-mono text-right pt-0.5">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Endpoint Test Modal */}
      {selectedAdapterId && selectedAdapterHealth && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedAdapterId(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
              <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400">
                <FileCode className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-2">
                  <span>{selectedAdapterHealth.name}</span>
                  <span className="text-xs font-mono font-normal text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800">
                    {selectedAdapterHealth.systemCode}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 font-mono">{selectedAdapterHealth.endpointUrl}</p>
              </div>
            </div>

            {/* Config Params Bar */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Request Query / Body Parameters
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {selectedAdapterId === 'lrms-adapter' && (
                  <>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Survey Number</label>
                      <input
                        type="text"
                        value={customParams.survey_no}
                        onChange={(e) => setCustomParams({ ...customParams, survey_no: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Village Name</label>
                      <input
                        type="text"
                        value={customParams.village}
                        onChange={(e) => setCustomParams({ ...customParams, village: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-200"
                      />
                    </div>
                  </>
                )}

                {selectedAdapterId === 'dilrmp-adapter' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Parcel ID</label>
                    <input
                      type="text"
                      value={customParams.parcel_id}
                      onChange={(e) => setCustomParams({ ...customParams, parcel_id: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-200"
                    />
                  </div>
                )}

                {selectedAdapterId === 'cadastral-adapter' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Cadastral Survey No</label>
                    <input
                      type="text"
                      value={customParams.survey_no}
                      onChange={(e) => setCustomParams({ ...customParams, survey_no: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-200"
                    />
                  </div>
                )}

                {selectedAdapterId === 'treasury-adapter' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Compensation Record ID</label>
                    <input
                      type="text"
                      value={customParams.comp_id}
                      onChange={(e) => setCustomParams({ ...customParams, comp_id: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-200"
                    />
                  </div>
                )}

                {selectedAdapterId === 'court-adapter' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Parcel ID / Case Survey</label>
                    <input
                      type="text"
                      value={customParams.parcel_id}
                      onChange={(e) => setCustomParams({ ...customParams, parcel_id: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-200"
                    />
                  </div>
                )}

                {selectedAdapterId === 'aadhaar-adapter' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Aadhaar 12-Digit Number</label>
                    <input
                      type="text"
                      value={customParams.aadhaar_number}
                      onChange={(e) => setCustomParams({ ...customParams, aadhaar_number: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-200"
                    />
                  </div>
                )}

                {selectedAdapterId === 'sms-adapter' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Recipient Mobile Phone</label>
                    <input
                      type="text"
                      value={customParams.recipient_phone}
                      onChange={(e) => setCustomParams({ ...customParams, recipient_phone: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-200"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={handleRunTest}
                  disabled={isLoadingTest}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs transition-all flex items-center space-x-2 shadow-lg disabled:opacity-50"
                >
                  {isLoadingTest ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Executing Endpoint Query...</span>
                    </>
                  ) : (
                    <>
                      <ChevronRight className="w-4 h-4" />
                      <span>Execute Sandbox Request</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Test Result Inspector */}
            {testResult && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span
                      className={`text-xs font-mono font-black px-2.5 py-1 rounded ${
                        testResult.success ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-red-950 text-red-300 border border-red-700'
                      }`}
                    >
                      HTTP {testResult.status} {testResult.success ? 'OK' : 'ERROR'}
                    </span>
                    <span className="text-xs font-mono text-amber-300">Latency: {testResult.latencyMs} ms</span>
                  </div>

                  <button
                    onClick={() => handleCopyJson(JSON.stringify(testResult, null, 2), 'modal')}
                    className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white bg-slate-800 px-2.5 py-1 rounded"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedLogId === 'modal' ? 'Copied!' : 'Copy Response JSON'}</span>
                  </button>
                </div>

                {/* Data Provenance Badge */}
                <div className="bg-slate-950 border border-indigo-900/60 p-3 rounded-xl text-xs space-y-1">
                  <div className="font-bold text-indigo-300 uppercase tracking-wider text-[10px]">
                    DATA PROVENANCE METADATA BADGE
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono text-slate-300">
                    <div>
                      <span className="text-slate-500">Source:</span> {testResult.provenance.source_name}
                    </div>
                    <div>
                      <span className="text-slate-500">Version:</span> {testResult.provenance.source_version}
                    </div>
                    <div>
                      <span className="text-slate-500">Is Mock:</span>{' '}
                      <span className="text-amber-300 font-bold">{testResult.provenance.is_mock ? 'TRUE (SIMULATED)' : 'FALSE'}</span>
                    </div>
                    <div className="col-span-2 truncate">
                      <span className="text-slate-500">Source URL:</span> {testResult.provenance.source_url}
                    </div>
                  </div>
                </div>

                {/* JSON Body Viewer */}
                <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 max-h-72 overflow-y-auto">
                  <pre className="font-mono text-[11px] text-emerald-300 whitespace-pre-wrap leading-relaxed">
                    {JSON.stringify(testResult.data || { error: testResult.error }, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdapterDashboard;
