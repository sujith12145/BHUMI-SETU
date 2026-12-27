import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Building2,
  FileText,
  Lock,
  Play,
} from 'lucide-react';
import { accessRequestService } from '../../services/accessRequestService';
import { UserSession } from '../../auth/types';

interface DemoControlPanelProps {
  currentUser: UserSession;
  onSelectRequest: (requestId: string) => void;
  onLoginAsUser?: (user: UserSession) => void;
  onClose?: () => void;
}

export const DemoControlPanel: React.FC<DemoControlPanelProps> = ({
  currentUser,
  onSelectRequest,
  onLoginAsUser,
  onClose,
}) => {
  const [activeScenarioResult, setActiveScenarioResult] = useState<{
    scenario: number;
    status: 'IDLE' | 'SUCCESS' | 'ERROR';
    message: string;
    details?: any;
  }>({ scenario: 0, status: 'IDLE', message: '' });

  const [isExecuting, setIsExecuting] = useState(false);

  const handleResetAll = () => {
    accessRequestService.resetAll();
    setActiveScenarioResult({
      scenario: 0,
      status: 'SUCCESS',
      message: 'All demonstration requests and review queues successfully restored to initial baseline state.',
    });
  };

  // Run Scenario 1: Approve Arjun Reddy (Valid District Match)
  const handleRunScenario1 = () => {
    setIsExecuting(true);
    try {
      // Ensure Rajesh Kumar, IAS (Guntur District Authority) is reviewer
      const reviewer =
        currentUser.role === 'DISTRICT_AUTHORITY'
          ? currentUser
          : {
              ...currentUser,
              name: 'Rajesh Kumar, IAS',
              role: 'DISTRICT_AUTHORITY' as const,
              jurisdiction: { level: 'DISTRICT' as const, district: 'Guntur', state: 'Andhra Pradesh', displayName: 'Guntur, Andhra Pradesh' },
            };

      const result = accessRequestService.approveAccessRequest(
        'REQ-GNT-FLD-001',
        reviewer,
        'Demonstration Script: Verified cadastral deployment order for NH-48 corridor surveying. Account activated.'
      );

      setIsExecuting(false);
      setActiveScenarioResult({
        scenario: 1,
        status: 'SUCCESS',
        message: `Scenario 1 PASSED: Arjun Reddy (Field Officer - Guntur) successfully approved and provisioned! User credentials added to active authentication directory.`,
        details: result.provisionedUser,
      });
    } catch (err: any) {
      setIsExecuting(false);
      setActiveScenarioResult({
        scenario: 1,
        status: 'ERROR',
        message: err.message || 'Scenario 1 failed.',
      });
    }
  };

  // Run Scenario 2: Correction Cycle for Vikram Singh
  const handleRunScenario2 = () => {
    setIsExecuting(true);
    try {
      const resubmit = accessRequestService.resubmitAccessRequest({
        requestId: 'REQ-GNT-FIN-002',
        newDocument: {
          documentType: 'APPOINTMENT_ORDER',
          fileName: 'Amended_Treasury_Sanction_Order.pdf',
          fileSizeBytes: 1520480,
          fileHash: 'e7a91c84d1e2f3049586718293a4b5c6d7e8f90123456789abcdef0123456789',
        },
        applicantNotes: 'Uploaded amended official appointment and authorization letter signed by DTO Guntur.',
      });

      setIsExecuting(false);
      setActiveScenarioResult({
        scenario: 2,
        status: 'SUCCESS',
        message: `Scenario 2 PASSED: Vikram Singh (Finance Officer) correction resubmitted. Request moved from CORRECTION_REQUIRED back to UNDER_REVIEW with updated document proof.`,
        details: resubmit,
      });
    } catch (err: any) {
      setIsExecuting(false);
      setActiveScenarioResult({
        scenario: 2,
        status: 'ERROR',
        message: err.message || 'Scenario 2 failed.',
      });
    }
  };

  // Run Scenario 3: Jurisdiction Mismatch Enforced (Suresh Rao, Krishna District)
  const handleRunScenario3 = () => {
    setIsExecuting(true);
    try {
      // Attempt to approve Krishna District applicant using Guntur reviewer
      const gunturReviewer: UserSession = {
        ...currentUser,
        name: 'Rajesh Kumar, IAS',
        role: 'DISTRICT_AUTHORITY',
        jurisdiction: { level: 'DISTRICT', district: 'Guntur', state: 'Andhra Pradesh', displayName: 'Guntur, Andhra Pradesh' },
      };

      accessRequestService.approveAccessRequest('REQ-VJA-REV-003', gunturReviewer, 'Attempting approval outside scope');

      setIsExecuting(false);
      setActiveScenarioResult({
        scenario: 3,
        status: 'ERROR',
        message: 'Unexpected: Jurisdiction mismatch check did not trigger.',
      });
    } catch (err: any) {
      setIsExecuting(false);
      // Expected: 403 Forbidden
      setActiveScenarioResult({
        scenario: 3,
        status: 'SUCCESS',
        message: `Scenario 3 PASSED (403 FORBIDDEN ENFORCED): The security layer correctly blocked approval with error: "${err.message}". Cross-district authorization is strictly prohibited!`,
      });
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 text-slate-100 font-sans shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SIH Evaluation & Demonstration Control Bench</span>
          </div>
          <h2 className="text-xl font-black text-white tracking-tight">
            ADMINISTRATIVE ACCESS WORKFLOW TEST HARNESS
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetAll}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo State</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl"
            >
              Close Bench
            </button>
          )}
        </div>
      </div>

      {/* Scenario Execution Result Alert Box */}
      {activeScenarioResult.status !== 'IDLE' && (
        <div
          className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-2 ${
            activeScenarioResult.status === 'SUCCESS'
              ? 'bg-emerald-950/70 border-emerald-800 text-emerald-200'
              : 'bg-red-950/70 border-red-800 text-red-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            {activeScenarioResult.status === 'SUCCESS' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            )}
            <span>Execution Summary</span>
          </div>
          <div>{activeScenarioResult.message}</div>

          {activeScenarioResult.details && onLoginAsUser && (
            <div className="pt-2">
              <button
                onClick={() => onLoginAsUser(activeScenarioResult.details)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow inline-flex items-center gap-1.5"
              >
                <span>Login immediately as {activeScenarioResult.details.name} &rarr;</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3 Interactive Scenarios Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Scenario 1 */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded text-[10px] font-mono font-bold">
                SCENARIO 1
              </span>
              <span className="text-[10px] text-slate-400 font-mono">REQ-GNT-FLD-001</span>
            </div>
            <h3 className="font-bold text-white text-sm">Valid Officer Approval</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Arjun Reddy requests Field Officer access for Guntur District. Verified by District Collector Guntur.
              Provisions user account and logs cryptographic SHA-256 audit record.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <button
              onClick={() => onSelectRequest('REQ-GNT-FLD-001')}
              className="w-full px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
            >
              <span>Inspect Dossier</span>
            </button>
            <button
              onClick={handleRunScenario1}
              disabled={isExecuting}
              className="w-full px-3 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-black rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>1-Click Approve</span>
            </button>
          </div>
        </div>

        {/* Scenario 2 */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 bg-amber-950 text-amber-300 border border-amber-800 rounded text-[10px] font-mono font-bold">
                SCENARIO 2
              </span>
              <span className="text-[10px] text-slate-400 font-mono">REQ-GNT-FIN-002</span>
            </div>
            <h3 className="font-bold text-white text-sm">Correction & Resubmit</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Vikram Singh (Finance Officer) flagged for missing statutory appointment order. Simulates applicant
              uploading amended proof and returning status to UNDER_REVIEW.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <button
              onClick={() => onSelectRequest('REQ-GNT-FIN-002')}
              className="w-full px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
            >
              <span>Inspect Dossier</span>
            </button>
            <button
              onClick={handleRunScenario2}
              disabled={isExecuting}
              className="w-full px-3 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-black rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 text-slate-950" />
              <span>Simulate Resubmission</span>
            </button>
          </div>
        </div>

        {/* Scenario 3 */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 bg-red-950 text-red-300 border border-red-800 rounded text-[10px] font-mono font-bold">
                SCENARIO 3
              </span>
              <span className="text-[10px] text-slate-400 font-mono">REQ-VJA-REV-003</span>
            </div>
            <h3 className="font-bold text-white text-sm">Enforce 403 Forbidden</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Suresh Rao requests Krishna (Vijayawada) District. Guntur District Authority attempts approval. System
              enforces administrative boundaries and blocks cross-district authorization.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <button
              onClick={() => onSelectRequest('REQ-VJA-REV-003')}
              className="w-full px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
            >
              <span>Inspect Dossier</span>
            </button>
            <button
              onClick={handleRunScenario3}
              disabled={isExecuting}
              className="w-full px-3 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-black rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Test 403 Security</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
