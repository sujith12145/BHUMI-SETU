import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, AlertTriangle, RefreshCw, Key, FileText, Database, Activity, Cpu } from 'lucide-react';
import { aadhaarService } from '../../services/aadhaar/aadhaarService';

export const AadhaarStatusDashboard: React.FC = () => {
  const metrics = aadhaarService.getMetrics();
  const biometrics = aadhaarService.getBiometricStatus();
  const [consents, setConsents] = useState(aadhaarService.getConsentRegistry());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleRevoke = (id: string) => {
    aadhaarService.revokeConsent(id);
    setConsents([...aadhaarService.getConsentRegistry()]);
    setToastMsg(`Consent ${id} successfully revoked.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  return (
    <div className="space-y-6 font-sans text-left">
      {/* Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h1 className="text-xl font-black text-white uppercase tracking-tight">
              UIDAI AADHAAR INTEGRATION & CONSENT COMPLIANCE DASHBOARD
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Aadhaar Act 2016 Compliance &bull; Masked Identity Management &bull; e-KYC Audit Records &bull; Biometric RD Architecture
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-[10px] bg-amber-950 text-amber-300 font-mono font-bold px-3 py-1 rounded border border-amber-800 flex items-center gap-1.5 shadow">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            UIDAI SANDBOX SIMULATION MODE
          </span>
        </div>
      </div>

      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 4 Truthful Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">UIDAI Gateway Status</span>
          <div className="text-sm font-black text-amber-300 font-mono">UIDAI Staging Sandbox</div>
          <span className="text-[10px] text-slate-500 block">stage1.uidai.gov.in</span>
          <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[9px] font-bold border border-amber-800 inline-block mt-1">
            SIMULATION MODE
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">OTP Gateway Status</span>
          <div className="text-sm font-black text-sky-400 font-mono">MOCK SMS GATEWAY</div>
          <span className="text-[10px] text-slate-500 block">6-Digit Expiry Enforced</span>
          <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 font-mono text-[9px] font-bold border border-sky-800 inline-block mt-1">
            SIMULATED OTP
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">e-KYC Engine Status</span>
          <div className="text-sm font-black text-emerald-400 font-mono">ARCHITECTURE READY</div>
          <span className="text-[10px] text-slate-500 block">Consent Timestamped</span>
          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[9px] font-bold border border-emerald-800 inline-block mt-1">
            e-KYC READY
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Biometric RD Service</span>
          <div className="text-sm font-black text-purple-400 font-mono">RD SERVICE READY</div>
          <span className="text-[10px] text-slate-500 block">Iris & Fingerprint</span>
          <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-mono text-[9px] font-bold border border-purple-800 inline-block mt-1">
            ARCHITECTURE READY
          </span>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
        <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl shadow">
          <span className="text-[10px] text-slate-400 uppercase block font-sans font-bold">Total Consent Records</span>
          <div className="text-2xl font-black text-white mt-1">{metrics.consentRecordsCount}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl shadow">
          <span className="text-[10px] text-slate-400 uppercase block font-sans font-bold">Total Auth Attempts</span>
          <div className="text-2xl font-black text-indigo-400 mt-1">{metrics.totalAuthAttempts}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl shadow">
          <span className="text-[10px] text-slate-400 uppercase block font-sans font-bold">Verification Success Rate</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{metrics.successRatePct}%</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl shadow">
          <span className="text-[10px] text-slate-400 uppercase block font-sans font-bold">Locked Accounts</span>
          <div className="text-2xl font-black text-red-400 mt-1">{metrics.lockedAccountsCount}</div>
        </div>
      </div>

      {/* Biometric RD Service Architecture Grid */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <h3 className="font-bold text-white text-xs uppercase flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            STQC Biometric RD Service Device Architecture (UIDAI Specification)
          </h3>
          <span className="text-[10px] font-mono text-slate-400">Fingerprint, Iris & Face Authentication</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          {biometrics.map((bio) => (
            <div key={bio.deviceType} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white font-sans text-xs">{bio.deviceType}</span>
                <span className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 text-[9px] font-bold border border-indigo-800">
                  {bio.status}
                </span>
              </div>
              <div className="text-amber-300 font-bold text-[11px]">{bio.providerName}</div>
              <p className="text-[10px] text-slate-400 font-sans leading-snug">{bio.notes}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Consent Registry Table */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-3">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <h3 className="font-bold text-white text-xs uppercase flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            Statutory Aadhaar Consent Registry ({consents.length})
          </h3>
          <span className="text-[10px] font-mono text-slate-400">Masked Identity Audit Trail</span>
        </div>

        <div className="overflow-x-auto font-mono text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <th className="py-2.5 px-3">Consent ID</th>
                <th className="py-2.5 px-3">Masked Aadhaar</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Purpose</th>
                <th className="py-2.5 px-3">Date Given</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {consents.map((c) => (
                <tr key={c.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-bold text-white font-sans">{c.id}</td>
                  <td className="py-2.5 px-3 text-amber-300 font-bold">{c.maskedAadhaar}</td>
                  <td className="py-2.5 px-3 text-indigo-300">{c.consentType}</td>
                  <td className="py-2.5 px-3 text-slate-300 max-w-xs truncate">{c.purpose}</td>
                  <td className="py-2.5 px-3 text-slate-400">{c.date}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        c.revocationStatus === 'ACTIVE'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-red-950 text-red-300 border border-red-800'
                      }`}
                    >
                      {c.revocationStatus}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {c.revocationStatus === 'ACTIVE' && (
                      <button
                        onClick={() => handleRevoke(c.id)}
                        className="px-2.5 py-1 bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 text-[10px] font-bold rounded"
                      >
                        Revoke Consent
                      </button>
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
