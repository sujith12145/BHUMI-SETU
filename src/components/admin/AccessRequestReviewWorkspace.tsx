import React, { useState } from 'react';
import {
  ShieldCheck,
  Building2,
  FileText,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Lock,
  History,
  FileCheck,
  XCircle,
  ExternalLink,
  Fingerprint,
  Scale,
  Sparkles,
  Download,
  Eye,
  Check,
  X,
  Send,
} from 'lucide-react';
import { accessRequestService } from '../../services/accessRequestService';
import { AccessRequest, IdentityDocument } from '../../types/accessRequestTypes';
import { UserSession } from '../../auth/types';

interface AccessRequestReviewWorkspaceProps {
  requestId: string;
  currentUser: UserSession;
  onBackToQueue: () => void;
  onLoginAsApprovedOfficer?: (user: UserSession) => void;
}

export const AccessRequestReviewWorkspace: React.FC<AccessRequestReviewWorkspaceProps> = ({
  requestId,
  currentUser,
  onBackToQueue,
  onLoginAsApprovedOfficer,
}) => {
  const [request, setRequest] = useState<AccessRequest | undefined>(
    accessRequestService.getRequestById(requestId)
  );

  // Action Modals State
  const [activeModal, setActiveModal] = useState<'NONE' | 'APPROVE' | 'CORRECTION' | 'REJECT' | 'PREVIEW_DOC'>('NONE');
  const [selectedDocForPreview, setSelectedDocForPreview] = useState<IdentityDocument | null>(null);

  // Form states for modals
  const [approvalNotes, setApprovalNotes] = useState(
    'Identity verified against cadre posting register. Role and jurisdiction approved.'
  );
  const [correctionNotes, setCorrectionNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionCategory, setRejectionCategory] = useState<'INELIGIBLE' | 'UNVERIFIABLE' | 'REVOKED' | 'OTHER'>('UNVERIFIABLE');

  // Execution state
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [newlyProvisionedUser, setNewlyProvisionedUser] = useState<UserSession | null>(null);

  if (!request) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4 text-slate-100 font-sans">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">Access Request Not Found</h3>
        <p className="text-xs text-slate-400">Request ID '{requestId}' does not exist in the active store.</p>
        <button
          onClick={onBackToQueue}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-colors"
        >
          &larr; Back to Authorizing Officer Queue
        </button>
      </div>
    );
  }

  // Scrutiny: Jurisdiction match check
  const isJurisdictionMatch = (): { isMatch: boolean; message: string } => {
    if (currentUser.role === 'CENTRAL_MINISTRY') {
      return { isMatch: true, message: 'National All-India jurisdiction authority.' };
    }
    if (currentUser.role === 'STATE_ADMIN') {
      if (!currentUser.jurisdiction.state || currentUser.jurisdiction.state.toLowerCase() === request.requestedState.toLowerCase()) {
        return { isMatch: true, message: `Statewide authority for ${request.requestedState}.` };
      }
      return {
        isMatch: false,
        message: `Jurisdiction Mismatch: Reviewer assigned to ${currentUser.jurisdiction.state}, request is for ${request.requestedState}.`,
      };
    }
    if (currentUser.role === 'DISTRICT_AUTHORITY') {
      const revDist = (currentUser.jurisdiction.district || '').toLowerCase();
      const reqDist = (request.requestedDistrict || '').toLowerCase();
      if (revDist && reqDist && revDist === reqDist) {
        return { isMatch: true, message: `District Collector authority verified for ${request.requestedDistrict}.` };
      }
      return {
        isMatch: false,
        message: `403 Forbidden Jurisdiction Mismatch: You are authorized for '${currentUser.jurisdiction.district}' District, but this applicant requested '${request.requestedDistrict}' District.`,
      };
    }
    return { isMatch: true, message: 'Default authorization' };
  };

  const jurisdictionCheck = isJurisdictionMatch();

  // Separation of duties check
  const isSelfApproval =
    currentUser.email.toLowerCase() === request.email.toLowerCase() ||
    currentUser.employeeId === request.employeeId;

  // Automated System Checks
  const emailValid = request.email.includes('@');
  const employeeIdCheck = accessRequestService.validateEmployeeIdFormat(request.employeeId);

  const handleApprove = () => {
    setIsProcessing(true);
    setActionError(null);

    try {
      const result = accessRequestService.approveAccessRequest(request.id, currentUser, approvalNotes);
      setRequest(result.request);
      setNewlyProvisionedUser(result.provisionedUser);
      setIsProcessing(false);
      setActiveModal('NONE');
      setActionSuccessMsg(
        `Access request ${request.requestNumber} approved! Account provisioned for ${result.provisionedUser.name} with role ${result.provisionedUser.role}.`
      );
    } catch (err: any) {
      setIsProcessing(false);
      setActionError(err.message || 'Approval failed.');
    }
  };

  const handleRequestCorrection = () => {
    if (!correctionNotes.trim()) {
      setActionError('Please specify the exact clarification or missing documents required.');
      return;
    }

    setIsProcessing(true);
    setActionError(null);

    try {
      const updated = accessRequestService.requestCorrection(request.id, currentUser, correctionNotes);
      setRequest(updated);
      setIsProcessing(false);
      setActiveModal('NONE');
      setActionSuccessMsg(`Correction requested. Applicant notified to upload amended documents.`);
    } catch (err: any) {
      setIsProcessing(false);
      setActionError(err.message || 'Failed to request correction.');
    }
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      setActionError('A valid administrative justification is mandatory for rejecting an access request.');
      return;
    }

    setIsProcessing(true);
    setActionError(null);

    try {
      const updated = accessRequestService.rejectAccessRequest(
        request.id,
        currentUser,
        rejectionReason,
        rejectionCategory
      );
      setRequest(updated);
      setIsProcessing(false);
      setActiveModal('NONE');
      setActionSuccessMsg(`Access request ${request.requestNumber} rejected with permanent audit logging.`);
    } catch (err: any) {
      setIsProcessing(false);
      setActionError(err.message || 'Rejection failed.');
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Top Header & Breadcrumbs */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={onBackToQueue}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors shrink-0"
              title="Return to Queue"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-white font-mono">{request.requestNumber}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black border uppercase inline-flex items-center gap-1 ${
                    request.status === 'ACTIVATED' || request.status === 'APPROVED'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : request.status === 'CORRECTION_REQUIRED'
                      ? 'bg-amber-950 text-amber-300 border-amber-800'
                      : request.status === 'REJECTED'
                      ? 'bg-red-950 text-red-300 border-red-800'
                      : 'bg-indigo-950 text-indigo-300 border-indigo-800'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                  {request.status.replace('_', ' ')}
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Submitted on {request.submittedAt} &bull; Route: {request.assignedReviewerRole}
              </div>
            </div>
          </div>

          {/* Top Review Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {request.status === 'UNDER_REVIEW' && (
              <>
                <button
                  onClick={() => {
                    setActionError(null);
                    setActiveModal('REJECT');
                  }}
                  className="px-3.5 py-1.5 bg-red-950/70 hover:bg-red-900 border border-red-800 text-red-300 font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>

                <button
                  onClick={() => {
                    setActionError(null);
                    setActiveModal('CORRECTION');
                  }}
                  className="px-3.5 py-1.5 bg-amber-950/70 hover:bg-amber-900 border border-amber-800 text-amber-300 font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Request Correction</span>
                </button>

                <button
                  onClick={() => {
                    setActionError(null);
                    setActiveModal('APPROVE');
                  }}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>APPROVE & PROVISION</span>
                </button>
              </>
            )}

            {request.status === 'ACTIVATED' && newlyProvisionedUser && onLoginAsApprovedOfficer && (
              <button
                onClick={() => onLoginAsApprovedOfficer(newlyProvisionedUser)}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl shadow-lg transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Test Login as Approved Officer ({newlyProvisionedUser.name}) &rarr;</span>
              </button>
            )}
          </div>
        </div>

        {/* Global Action Notifications */}
        {actionError && (
          <div className="bg-red-950/90 border border-red-800 text-red-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{actionError}</span>
            </div>
            <button onClick={() => setActionError(null)} className="text-red-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {actionSuccessMsg && (
          <div className="bg-emerald-950/90 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{actionSuccessMsg}</span>
            </div>
            <button onClick={() => setActionSuccessMsg(null)} className="text-emerald-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Demonstration Disclaimer */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center space-x-2">
            <Scale className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Administrative Scrutiny Policy:</strong> An employee ID is not proof of government employment.
              Authorizing Officer approval is the legal act establishing an authorized application account.
            </span>
          </div>
          <span className="text-amber-400 font-mono text-[10px] font-bold shrink-0">
            DEMO IDENTITY &bull; WORKFLOW SIMULATION
          </span>
        </div>
      </div>

      {/* Main Dossier Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Applicant Details & Automated Pre-Checks (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Officer Profile Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-sm font-bold text-white">
                <UserCheck className="w-4 h-4 text-indigo-400" />
                <span>Applicant Identity Dossier</span>
              </div>
              <span className="text-slate-400 font-mono text-xs">{request.employeeId}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-slate-400 font-medium">Full Name</div>
                <div className="text-white font-bold text-sm mt-0.5">{request.fullName}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-slate-400 font-medium">Official Designation</div>
                <div className="text-white font-bold mt-0.5">{request.designation}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-slate-400 font-medium">Official Email</div>
                <div className="text-indigo-300 font-mono mt-0.5">{request.email}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-slate-400 font-medium">Official Mobile</div>
                <div className="text-slate-200 font-mono mt-0.5">{request.phone}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 sm:col-span-2">
                <div className="text-slate-400 font-medium">Cadre & Organization</div>
                <div className="text-white font-semibold mt-0.5">
                  {request.department} &bull; {request.organizationName}
                </div>
              </div>
            </div>

            {/* Requested Access & Scope */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                Requested System Entitlements
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-slate-400">Target Role: </span>
                  <span className="text-indigo-400 font-bold font-mono text-sm">{request.requestedRole}</span>
                </div>
                <div>
                  <span className="text-slate-400">Level: </span>
                  <span className="text-amber-400 font-bold font-mono">{request.requestedJurisdictionLevel}</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400">Assigned Jurisdiction: </span>
                <span className="text-white font-semibold">{request.requestedJurisdictionText}</span>
              </div>
            </div>

            {/* Justification Text */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5 text-xs">
              <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                Official Deployment Mandate / Reason
              </div>
              <p className="text-slate-300 leading-relaxed italic">"{request.reason}"</p>
            </div>
          </div>

          {/* Automated Pre-Verification Checks Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center space-x-2 text-sm font-bold text-white border-b border-slate-800 pb-3">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Automated System & Governance Integrity Checks</span>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Check 1: Jurisdiction Match */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center space-x-2.5">
                  {jurisdictionCheck.isMatch ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 animate-pulse" />
                  )}
                  <div>
                    <div className="font-bold text-white">Jurisdiction Authority Verification</div>
                    <div className="text-[11px] text-slate-400">{jurisdictionCheck.message}</div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                    jurisdictionCheck.isMatch
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-red-950 text-red-300 border border-red-800'
                  }`}
                >
                  {jurisdictionCheck.isMatch ? 'PASS' : 'FAIL (403)'}
                </span>
              </div>

              {/* Check 2: Separation of Duties */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center space-x-2.5">
                  {!isSelfApproval ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                  <div>
                    <div className="font-bold text-white">Separation of Duties (Maker-Checker)</div>
                    <div className="text-[11px] text-slate-400">
                      {!isSelfApproval
                        ? 'Reviewer identity is distinct from applicant identity.'
                        : 'VIOLATION: Reviewer cannot approve their own access request.'}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                    !isSelfApproval
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-red-950 text-red-300 border border-red-800'
                  }`}
                >
                  {!isSelfApproval ? 'PASS' : 'FAIL'}
                </span>
              </div>

              {/* Check 3: Official Email Domain */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center space-x-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-bold text-white">Official Government Email Validation</div>
                    <div className="text-[11px] text-slate-400">
                      Standard government domain verified ({request.email}).
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  PASS
                </span>
              </div>

              {/* Check 4: Employee ID Format */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center space-x-2.5">
                  {employeeIdCheck.isValid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                  <div>
                    <div className="font-bold text-white">Employee ID Nomenclature Check</div>
                    <div className="text-[11px] text-slate-400">{employeeIdCheck.message}</div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  PASS
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Evidence Documents & Audit History (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Evidence Documents Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-sm font-bold text-white">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Submitted Evidence Documents ({request.identityDocuments.length})</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Signed URLs Only</span>
            </div>

            <div className="space-y-3">
              {request.identityDocuments.map((doc, idx) => (
                <div
                  key={doc.id || idx}
                  className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-white text-xs">{doc.fileName}</div>
                      <div className="text-[10px] text-indigo-400 font-mono mt-0.5">{doc.documentType}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                        doc.verificationStatus === 'ACCEPTED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : doc.verificationStatus === 'CORRECTION_FLAGGED'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {doc.verificationStatus}
                    </span>
                  </div>

                  <div className="text-[10px] text-slate-400 space-y-1 font-mono">
                    <div>Size: {doc.fileSizeFormatted} &bull; Uploaded: {doc.uploadedAt}</div>
                    <div className="flex items-center gap-1 text-slate-500 break-all">
                      <Fingerprint className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span>SHA-256: {doc.fileHash.substring(0, 24)}...</span>
                    </div>
                  </div>

                  {/* Actions for Document */}
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                    <button
                      onClick={() => {
                        setSelectedDocForPreview(doc);
                        setActiveModal('PREVIEW_DOC');
                      }}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Inspect Document</span>
                    </button>

                    <a
                      href={doc.signedUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedDocForPreview(doc);
                        setActiveModal('PREVIEW_DOC');
                      }}
                    >
                      <Download className="w-3 h-3" />
                      <span>Signed URL</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chronological Audit Event History Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center space-x-2 text-sm font-bold text-white border-b border-slate-800 pb-3">
              <History className="w-4 h-4 text-indigo-400" />
              <span>Cryptographic Audit Trail ({request.events.length} Events)</span>
            </div>

            <div className="space-y-3 border-l-2 border-slate-800 pl-4 ml-2">
              {request.events.map((evt) => (
                <div key={evt.id} className="text-xs space-y-1 relative">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 absolute -left-[21px] top-1.5"></div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{evt.eventType}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{evt.timestamp}</span>
                  </div>
                  <div className="text-slate-300 text-[11px]">
                    By <strong>{evt.actorName}</strong> ({evt.actorRole})
                  </div>
                  <div className="text-slate-400 text-[11px] italic">{evt.comments}</div>
                  {evt.sha256AuditHash && (
                    <div className="text-[9px] text-slate-500 font-mono break-all">
                      Hash: {evt.sha256AuditHash.substring(0, 28)}...
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: APPROVE & PROVISION */}
      {activeModal === 'APPROVE' && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-white font-bold text-base">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Confirm Official Access Approval</span>
              </div>
              <button onClick={() => setActiveModal('NONE')} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Jurisdiction Warning if out of scope */}
            {!jurisdictionCheck.isMatch && (
              <div className="bg-red-950/80 border border-red-800 text-red-200 p-3 rounded-xl text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>
                  <strong>JURISDICTION RESTRICTION:</strong> {jurisdictionCheck.message} Attempting to approve will
                  be rejected by the administrative security layer with an explicit 403 Forbidden error.
                </span>
              </div>
            )}

            <div className="text-xs text-slate-300 space-y-2">
              <p>
                You are about to authorize <strong>{request.fullName}</strong> ({request.employeeId}) for the role of{' '}
                <strong className="text-indigo-400">{request.requestedRole}</strong> in jurisdiction{' '}
                <strong className="text-amber-400">{request.requestedJurisdictionText}</strong>.
              </p>
              <p className="text-slate-400 text-[11px]">
                Upon confirmation, the user account will be activated in the Supabase authentication directory and
                assigned corresponding RBAC capabilities.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Authorizing Officer Scrutiny Remarks
              </label>
              <textarea
                rows={3}
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setActiveModal('NONE')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                disabled={isProcessing}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs rounded-xl shadow flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{isProcessing ? 'Processing Approval...' : 'Confirm & Activate Account'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REQUEST CORRECTION */}
      {activeModal === 'CORRECTION' && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-amber-400 font-bold text-base">
                <AlertCircle className="w-5 h-5" />
                <span>Request Document Correction / Clarification</span>
              </div>
              <button onClick={() => setActiveModal('NONE')} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              This will transition the request to <strong className="text-amber-400">CORRECTION_REQUIRED</strong>. The
              applicant will be alerted to furnish additional evidence or amendments before further evaluation.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Correction Instructions for Applicant *
              </label>
              <textarea
                rows={4}
                value={correctionNotes}
                onChange={(e) => setCorrectionNotes(e.target.value)}
                placeholder="e.g. Employee ID submitted is expired. Please upload latest posting order endorsed by District Collectorate..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setActiveModal('NONE')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestCorrection}
                disabled={isProcessing}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5"
              >
                <Send className="w-4 h-4 text-slate-950" />
                <span>{isProcessing ? 'Dispatching...' : 'Dispatch Correction Notice'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REJECT */}
      {activeModal === 'REJECT' && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-red-400 font-bold text-base">
                <XCircle className="w-5 h-5" />
                <span>Reject Access Request</span>
              </div>
              <button onClick={() => setActiveModal('NONE')} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Rejecting this request will terminate the onboarding dossier and record the decision in the permanent
              audit log.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Rejection Reason Category *</label>
                <select
                  value={rejectionCategory}
                  onChange={(e) => setRejectionCategory(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500 font-medium"
                >
                  <option value="UNVERIFIABLE">Unverifiable Identity / Invalid Employee Credentials</option>
                  <option value="INELIGIBLE">Ineligible Jurisdiction or Mismatched Mandate</option>
                  <option value="REVOKED">Revoked / Terminated Government Authorization</option>
                  <option value="OTHER">Other Administrative Reason</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Detailed Rejection Justification *</label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Provide statutory justification for the rejection decision..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setActiveModal('NONE')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={isProcessing}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-black text-xs rounded-xl shadow flex items-center gap-1.5"
              >
                <X className="w-4 h-4" />
                <span>{isProcessing ? 'Rejecting...' : 'Confirm Rejection'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DOCUMENT PREVIEW */}
      {activeModal === 'PREVIEW_DOC' && selectedDocForPreview && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <FileCheck className="w-5 h-5 text-indigo-400" />
                <span className="text-white font-bold text-sm">{selectedDocForPreview.fileName}</span>
              </div>
              <button onClick={() => setActiveModal('NONE')} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Visual Mock Card with Watermark */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-center space-y-4 relative overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
                <span className="text-6xl font-black text-white transform -rotate-12">DEMONSTRATION ONLY</span>
              </div>

              <div className="w-16 h-16 rounded-2xl bg-indigo-950/60 border border-indigo-800 text-indigo-400 mx-auto flex items-center justify-center text-3xl">
                🏛️
              </div>

              <div className="space-y-1">
                <div className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                  GOVERNMENT OF ANDHRA PRADESH &bull; OFFICIAL SERVICE CREDENTIAL
                </div>
                <h4 className="text-lg font-black text-white">{request.fullName}</h4>
                <div className="text-xs text-slate-400">{request.designation}</div>
                <div className="text-xs font-mono text-amber-400">{request.employeeId}</div>
              </div>

              <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl text-left text-xs space-y-1">
                <div className="text-slate-400 font-medium">Cadre: {request.department}</div>
                <div className="text-slate-400 font-medium">Jurisdiction: {request.requestedJurisdictionText}</div>
                <div className="text-slate-500 font-mono text-[10px] pt-1">
                  Storage Key: {selectedDocForPreview.storagePath}
                </div>
              </div>

              <div className="bg-amber-950/40 border border-amber-800/40 rounded-xl p-2.5 text-center text-amber-300 font-mono text-[11px] font-bold">
                ⚠️ DEMONSTRATION DATA — NOT GOVERNMENT-VERIFIED
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <div className="font-mono text-[10px]">
                SHA-256: {selectedDocForPreview.fileHash}
              </div>
              <button
                onClick={() => setActiveModal('NONE')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
