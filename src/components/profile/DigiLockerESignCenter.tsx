/**
 * BHUMI-SETU — DigiLocker & e-Sign Government Integration Studio
 * Screen: /profile/documents & /admin/digilocker-esign
 */

import React, { useState } from 'react';
import type { ScreenTab } from '../Sidebar';
import {
  FileCheck2,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Key,
  Smartphone,
  Download,
  Link as LinkIcon,
  Search,
  Zap,
  Radio,
  Copy,
  ChevronRight,
  ChevronLeft,
  X,
  FileText,
  Building2,
  UserCheck,
  Award,
  CheckCircle,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  digilockerESignAdapter,
  DigiLockerDocument,
  ESignTransaction,
  ESignVerificationResult,
} from '../../services/digilockerESignAdapter';
import { UserSession } from '../../auth/types';

interface DigiLockerESignCenterProps {
  user?: UserSession | null;
  onNavigateTab?: (tab: ScreenTab) => void;
}

export const DigiLockerESignCenter: React.FC<DigiLockerESignCenterProps> = () => {
  const [activeTab, setActiveTab] = useState<'digilocker' | 'esign' | 'verify' | 'demo'>('digilocker');
  
  // DigiLocker State
  const [accountStatus, setAccountStatus] = useState(digilockerESignAdapter.getAccountStatus());
  const [vaultDocs, setVaultDocs] = useState<DigiLockerDocument[]>(digilockerESignAdapter.getAvailableDocuments());
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authStep, setAuthStep] = useState<'consent' | 'redirect' | 'success'>('consent');
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [selectedDocDetails, setSelectedDocDetails] = useState<DigiLockerDocument | null>(null);

  // e-Sign State
  const [esignLedger, setEsignLedger] = useState<ESignTransaction[]>(digilockerESignAdapter.getESignTransactions());
  const [showOtpModal, setShowOtpModal] = useState<boolean>(false);
  const [otpCode, setOtpCode] = useState<string>('123456');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [selectedDocToSign, setSelectedDocToSign] = useState<{
    id: string;
    title: string;
    type: string;
    hash: string;
  }>({
    id: 'doc-award-nh48-02',
    title: 'Section 19(1) Acquisition Declaration & Award Sanction',
    type: 'Acquisition Award Order',
    hash: '8f9e0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f',
  });
  const [recentSignedTxn, setRecentSignedTxn] = useState<ESignTransaction | null>(null);

  // Verification State
  const [verifyInput, setVerifyInput] = useState<string>('https://bhumisetu.gov.in/docs/signed/Award_Order_NH48_Thullur_Signed.pdf');
  const [verifyResult, setVerifyResult] = useState<ESignVerificationResult | null>(null);

  // Demo Stepper State (Part I 10-Step Flow)
  const [demoStepIndex, setDemoStepIndex] = useState<number>(0);
  const [isAutoPlayingDemo, setIsAutoPlayingDemo] = useState<boolean>(false);

  const handleStartOAuth = () => {
    setShowAuthModal(true);
    setAuthStep('consent');
  };

  const handleConfirmOAuthConsent = () => {
    setIsAuthenticating(true);
    setAuthStep('redirect');
    setTimeout(() => {
      digilockerESignAdapter.handleAuthCallback('mock_oauth_code_882190');
      setAccountStatus(digilockerESignAdapter.getAccountStatus());
      setVaultDocs([...digilockerESignAdapter.getAvailableDocuments()]);
      setIsAuthenticating(false);
      setAuthStep('success');
      setTimeout(() => setShowAuthModal(false), 1200);
    }, 1500);
  };

  const handleUnlink = () => {
    digilockerESignAdapter.unlinkAccount();
    setAccountStatus(digilockerESignAdapter.getAccountStatus());
    setVaultDocs([...digilockerESignAdapter.getAvailableDocuments()]);
  };

  const handleFetchDoc = (docId: string) => {
    digilockerESignAdapter.fetchDocument(docId);
    setVaultDocs([...digilockerESignAdapter.getAvailableDocuments()]);
  };

  const handleAttachDoc = (docId: string) => {
    digilockerESignAdapter.attachDocumentToApplication(docId, 'APP-GNT-2026-0042');
    setVaultDocs([...digilockerESignAdapter.getAvailableDocuments()]);
  };

  const handleOpenESignModal = (doc: { id: string; title: string; type: string; hash: string }) => {
    setSelectedDocToSign(doc);
    setOtpCode('123456');
    setOtpError(null);
    setShowOtpModal(true);
  };

  const handleSubmitESign = () => {
    if (otpCode.length !== 6 || !/^\d{6}$/.test(otpCode)) {
      setOtpError('Please enter a valid 6-digit Aadhaar OTP.');
      return;
    }
    setIsSigning(true);
    setOtpError(null);

    setTimeout(() => {
      try {
        const txn = digilockerESignAdapter.submitESignOtp(`ESIGN-TXN-${Date.now()}`, otpCode, {
          document_id: selectedDocToSign.id,
          document_title: selectedDocToSign.title,
          signer_id: 'usr-lao-01',
          signer_name: 'Dr. K. S. Rama Rao, IAS',
          signer_role: 'Competent Authority & Special Collector (LA)',
          document_hash: selectedDocToSign.hash,
        });
        setEsignLedger([...digilockerESignAdapter.getESignTransactions()]);
        setRecentSignedTxn(txn);
        setIsSigning(false);
        setShowOtpModal(false);
      } catch (err: any) {
        setOtpError(err.message);
        setIsSigning(false);
      }
    }, 1200);
  };

  const handleVerifySignature = () => {
    const res = digilockerESignAdapter.verifyESign(verifyInput);
    setVerifyResult(res);
  };

  // Demo Stepper Steps
  const DEMO_STEPS = [
    {
      step: 1,
      title: 'Citizen Opens Profile',
      description: 'Landowner Ramesh Kumar logs into BHUMI-SETU Portal and views identity documents.',
      actionLabel: 'Go to Profile',
      badge: 'Step 1 of 10',
    },
    {
      step: 2,
      title: 'Clicks "Link DigiLocker"',
      description: 'Citizen initiates DigiLocker Govt OAuth 2.0 authorization handshake.',
      actionLabel: 'Initiate Link',
      badge: 'Step 2 of 10',
    },
    {
      step: 3,
      title: 'Simulated OAuth 2.0 Consent',
      description: 'Redirects to DigiLocker SSO gateway requesting access to UIDAI Aadhaar, PAN, and RoR Land Records.',
      actionLabel: 'Grant Consent',
      badge: 'Step 3 of 10',
    },
    {
      step: 4,
      title: 'Views Available Documents',
      description: 'DigiLocker Adapter fetches listing of 7 verified government issued documents.',
      actionLabel: 'View Documents',
      badge: 'Step 4 of 10',
    },
    {
      step: 5,
      title: 'Fetches Aadhaar + Land Record (7/12)',
      description: 'Cryptographic SHA-256 hash is computed and stored with "Verified by DigiLocker" badge.',
      actionLabel: 'Fetch Docs',
      badge: 'Step 5 of 10',
    },
    {
      step: 6,
      title: 'Attaches to Grievance Application',
      description: 'Attached documents are linked to Land Acquisition Compensation Claim #APP-GNT-0042.',
      actionLabel: 'Attach Application',
      badge: 'Step 6 of 10',
    },
    {
      step: 7,
      title: 'Officer Reviews Application',
      description: 'Special Collector (LA) reviews grievance and verifies tamper-proof DigiLocker badges.',
      actionLabel: 'Officer Review',
      badge: 'Step 7 of 10',
    },
    {
      step: 8,
      title: 'Officer e-Signs Award Resolution',
      description: 'Officer authenticates via Aadhaar OTP on C-DAC e-Sign gateway and generates X.509 PKI certificate.',
      actionLabel: 'Trigger e-Sign',
      badge: 'Step 8 of 10',
    },
    {
      step: 9,
      title: 'Citizen Receives e-Signed Resolution',
      description: 'e-Signed resolution PDF with visual stamp overlay is delivered to citizen dashboard.',
      actionLabel: 'View Signed PDF',
      badge: 'Step 9 of 10',
    },
    {
      step: 10,
      title: 'Cryptographic Signature Verification',
      description: 'Citizen & Auditors verify signature against C-DAC e-Sign Root CA. Validated TRUE ✓',
      actionLabel: 'Verify PKI Cert',
      badge: 'Step 10 of 10',
    },
  ];

  const handleNextDemoStep = () => {
    if (demoStepIndex < DEMO_STEPS.length - 1) {
      setDemoStepIndex((prev) => prev + 1);
    }
  };

  const handlePrevDemoStep = () => {
    if (demoStepIndex > 0) {
      setDemoStepIndex((prev) => prev - 1);
    }
  };

  const sampleDocumentsToSign = [
    {
      id: 'doc-award-nh48-02',
      title: 'Section 19(1) Acquisition Declaration & Award Sanction',
      type: 'Award Order',
      hash: '8f9e0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f',
    },
    {
      id: 'doc-notif-nh48-21',
      title: 'Section 21(1) Public Notice for Land Hearing',
      type: 'Notice Order',
      hash: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
    },
    {
      id: 'doc-possess-nh48-11',
      title: 'Physical Possession Handover Certificate (Sec 38)',
      type: 'Possession Cert',
      hash: '9b8a7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
    },
    {
      id: 'doc-rr-nh48-05',
      title: 'Resettlement & Rehabilitation Family Entitlement Agreement',
      type: 'R&R Agreement',
      hash: '3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d',
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-100">
      {/* Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400 shadow-inner">
              <FileCheck2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-white uppercase">
                  DigiLocker & e-Sign Integration Studio
                </h1>
                {/* Truthful Labeling Badges */}
                <span className="bg-amber-950/90 text-amber-300 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border border-amber-700/80 flex items-center gap-1 shadow-sm">
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  STATUS: MOCK (NOT CONNECTED TO LIVE DIGILOCKER/E-SIGN)
                </span>
                <span className="bg-indigo-950/90 text-indigo-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border border-indigo-700/80">
                  ARCHITECTURE: READY FOR LIVE INTEGRATION
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Simulated OAuth 2.0 Gateway • 7 Government Document Types • X.509 PKI Aadhaar OTP e-Sign Engine
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {accountStatus.isLinked ? (
              <button
                onClick={handleUnlink}
                className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-red-950 text-red-300 text-xs font-bold rounded-lg border border-slate-700 hover:border-red-700 transition-all"
              >
                <X className="w-3.5 h-3.5" />
                <span>Unlink DigiLocker</span>
              </button>
            ) : (
              <button
                onClick={handleStartOAuth}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg border border-indigo-500 transition-all shadow-lg"
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Link DigiLocker Account</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 mt-6 pt-5 border-t border-slate-800 overflow-x-auto">
          <button
            onClick={() => setActiveTab('digilocker')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center space-x-2 border whitespace-nowrap ${
              activeTab === 'digilocker'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>1. DigiLocker Document Vault</span>
          </button>

          <button
            onClick={() => setActiveTab('esign')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center space-x-2 border whitespace-nowrap ${
              activeTab === 'esign'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>2. e-Sign Portal & Document Signer</span>
          </button>

          <button
            onClick={() => setActiveTab('verify')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center space-x-2 border whitespace-nowrap ${
              activeTab === 'verify'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>3. PKI Signature Verifier</span>
          </button>

          <button
            onClick={() => setActiveTab('demo')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center space-x-2 border whitespace-nowrap ${
              activeTab === 'demo'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                : 'bg-slate-950 text-emerald-400 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Play className="w-3.5 h-3.5 text-emerald-300" />
            <span>4. Part I 10-Step Interactive Demo</span>
          </button>
        </div>
      </div>

      {/* ========================================== */}
      {/* TAB 1: DIGILOCKER VAULT & LINKING          */}
      {/* ========================================== */}
      {activeTab === 'digilocker' && (
        <div className="space-y-6">
          {/* Account Status Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div
                  className={`p-3 rounded-xl border ${
                    accountStatus.isLinked
                      ? 'bg-emerald-950/80 border-emerald-700/60 text-emerald-400'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  {accountStatus.isLinked ? <CheckCircle2 className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold text-white uppercase tracking-wider">
                      DigiLocker Government Account Link Status:
                    </span>
                    {accountStatus.isLinked ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-700 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        LINKED ✓ (OAuth 2.0 Active)
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800">
                        NOT LINKED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {accountStatus.isLinked
                      ? 'Connected as Ramesh Kumar (XXXX-XXXX-8821) • Access Token valid for 3600s'
                      : 'Link your DigiLocker account to auto-verify identity, fetch 7/12 land records, and attach verified documents to applications.'}
                  </p>
                </div>
              </div>

              {!accountStatus.isLinked && (
                <button
                  onClick={handleStartOAuth}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center space-x-2"
                >
                  <LinkIcon className="w-4 h-4" />
                  <span>Link DigiLocker Account</span>
                </button>
              )}
            </div>
          </div>

          {/* Available Documents Grid */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  DigiLocker Issued Documents Repository (7 Supported Types)
                </h3>
                <p className="text-[11px] text-slate-400">Authentic government issued certificates with SHA-256 hash checksums</p>
              </div>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-mono px-2.5 py-1 rounded-full font-bold border border-slate-700">
                {vaultDocs.length} DOCUMENTS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vaultDocs.map((doc) => (
                <div
                  key={doc.id}
                  className={`bg-slate-950/80 border rounded-2xl p-4 space-y-3 transition-all ${
                    doc.status === 'ATTACHED'
                      ? 'border-emerald-600/60 bg-emerald-950/10'
                      : doc.status === 'FETCHED'
                      ? 'border-indigo-600/60 bg-indigo-950/10'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800">
                        {doc.type}
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1.5 line-clamp-1">{doc.name}</h4>
                    </div>
                    {doc.status === 'ATTACHED' ? (
                      <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 text-[10px] font-bold rounded border border-emerald-700 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-emerald-400" /> ATTACHED
                      </span>
                    ) : doc.status === 'FETCHED' ? (
                      <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 text-[10px] font-bold rounded border border-indigo-700">
                        FETCHED
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-[10px] font-bold rounded">
                        VAULT READY
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-400 space-y-1 font-sans">
                    <div className="truncate">
                      <span className="text-slate-500">Issuer:</span> {doc.issuer}
                    </div>
                    <div>
                      <span className="text-slate-500">Doc Number:</span>{' '}
                      <code className="bg-slate-900 text-slate-200 px-1 rounded font-mono text-[10px]">
                        {doc.metadata.documentNumberMasked}
                      </code>
                    </div>
                    <div>
                      <span className="text-slate-500">Issued Date:</span> {doc.issued_date}
                    </div>
                  </div>

                  {/* "Verified by DigiLocker" Badge */}
                  <div className="bg-slate-900/90 border border-emerald-900/60 p-2 rounded-xl flex items-center justify-between text-[10px]">
                    <div className="flex items-center space-x-1.5 text-emerald-400 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified by DigiLocker</span>
                    </div>
                    <span className="font-mono text-slate-500 text-[9px] truncate max-w-[100px]" title={doc.checksum_sha256}>
                      SHA: {doc.checksum_sha256.substring(0, 8)}...
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-900">
                    <button
                      onClick={() => setSelectedDocDetails(doc)}
                      className="text-[11px] text-slate-400 hover:text-white font-bold underline"
                    >
                      View Details
                    </button>

                    <div className="space-x-1.5">
                      {doc.status === 'AVAILABLE' && (
                        <button
                          onClick={() => handleFetchDoc(doc.id)}
                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] rounded transition-all shadow"
                        >
                          Fetch
                        </button>
                      )}
                      {(doc.status === 'FETCHED' || doc.status === 'AVAILABLE') && (
                        <button
                          onClick={() => handleAttachDoc(doc.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded transition-all shadow"
                        >
                          Attach to App
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* TAB 2: E-SIGN PORTAL & DOCUMENT SIGNER     */}
      {/* ========================================== */}
      {activeTab === 'esign' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Document Selection & Workbench */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Award className="w-4 h-4 text-indigo-400" />
                      Statutory Acquisition Documents Ready for e-Sign
                    </h3>
                    <p className="text-[11px] text-slate-400">Select any official notification or award order to apply C-DAC e-Sign</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {sampleDocumentsToSign.map((doc) => (
                    <div
                      key={doc.id}
                      className={`p-4 bg-slate-950 border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        selectedDocToSign.id === doc.id ? 'border-indigo-500 bg-indigo-950/20' : 'border-slate-800'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-mono font-bold bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
                            {doc.type}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">ID: {doc.id}</span>
                        </div>
                        <h4 className="text-xs font-bold text-white">{doc.title}</h4>
                        <div className="text-[10px] font-mono text-slate-500 truncate max-w-md">
                          SHA-256 Hash: {doc.hash}
                        </div>
                      </div>

                      <button
                        onClick={() => handleOpenESignModal(doc)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-1.5 whitespace-nowrap self-start sm:self-center"
                      >
                        <Award className="w-4 h-4" />
                        <span>SIGN WITH E-SIGN</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Signed Document Visual Badge Card */}
              {recentSignedTxn && (
                <div className="bg-slate-900 border border-emerald-700/60 rounded-2xl p-5 shadow-xl space-y-3 relative overflow-hidden">
                  <div className="absolute right-3 top-3 opacity-10 pointer-events-none text-emerald-400">
                    <CheckCircle className="w-32 h-32" />
                  </div>

                  <div className="flex items-center space-x-3 text-emerald-400 font-bold text-sm uppercase tracking-wider">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Document Successfully e-Signed!</span>
                  </div>

                  {/* Visual Signature Stamp Overlay Mock */}
                  <div className="bg-slate-950 border-2 border-dashed border-emerald-500/80 p-4 rounded-xl space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-300 uppercase tracking-widest flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        DIGITALLY SIGNED VIA C-DAC ESP (INDIA)
                      </span>
                      <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800 font-bold">
                        VERIFIED ✓
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-sans text-slate-200">
                      <div>
                        <span className="text-slate-500 text-[11px] block">Signer Identity:</span>
                        <span className="font-bold text-white">{recentSignedTxn.signer_name}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[11px] block">Designation / Role:</span>
                        <span className="font-bold text-indigo-300">{recentSignedTxn.signer_role}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[11px] block">Timestamp:</span>
                        <span className="font-mono text-[11px]">{new Date(recentSignedTxn.signed_at).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[11px] block">X.509 Cert Serial:</span>
                        <span className="font-mono text-[11px] text-amber-300">{recentSignedTxn.certificate_serial}</span>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-2 truncate">
                      Signed PDF URL: {recentSignedTxn.signed_document_url}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: e-Sign Transactions Ledger */}
            <div className="space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-400" />
                    e-Sign Transactions Audit Ledger
                  </h3>
                  <span className="bg-slate-800 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                    {esignLedger.length} SIGNED
                  </span>
                </div>

                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {esignLedger.map((txn) => (
                    <div
                      key={txn.id}
                      className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-2 hover:border-slate-700 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white truncate max-w-[180px]">{txn.document_title}</span>
                        <span className="text-[9px] font-mono font-bold bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800">
                          VALID
                        </span>
                      </div>

                      <div className="text-[10px] font-sans text-slate-400 space-y-0.5">
                        <div>
                          <span className="text-slate-500">Signer:</span> <strong className="text-slate-200">{txn.signer_name}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Cert Serial:</span>{' '}
                          <code className="text-amber-300 font-mono text-[9px]">{txn.certificate_serial}</code>
                        </div>
                        <div>
                          <span className="text-slate-500">Signed At:</span> {new Date(txn.signed_at).toLocaleTimeString()}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setVerifyInput(txn.signed_document_url);
                          setActiveTab('verify');
                        }}
                        className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 underline block pt-1"
                      >
                        Inspect & Verify PKI Cert →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* TAB 3: SIGNATURE VERIFIER                  */}
      {/* ========================================== */}
      {activeTab === 'verify' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 max-w-3xl mx-auto">
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
              <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-tight">
                  Cryptographic Digital Signature Verification Inspector
                </h3>
                <p className="text-xs text-slate-400">Verify X.509 PKI certificate chain, timestamp, and document SHA-256 integrity</p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Signed Document URL / Transaction ID / Checksum Hash
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={verifyInput}
                  onChange={(e) => setVerifyInput(e.target.value)}
                  className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  placeholder="Paste signed document URL or transaction ID..."
                />
                <button
                  onClick={handleVerifySignature}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center space-x-2 whitespace-nowrap"
                >
                  <Search className="w-4 h-4" />
                  <span>Verify Signature</span>
                </button>
              </div>
            </div>

            {verifyResult && (
              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4 pt-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 bg-emerald-950 text-emerald-300 font-mono font-black text-xs rounded-full border border-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      DIGITAL SIGNATURE VALID
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">C-DAC ESP ROOT CA CLASS 3</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <span className="text-slate-500 text-[11px] block">Signer Name:</span>
                    <span className="font-bold text-white text-sm">{verifyResult.signer}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Authority Designation:</span>
                    <span className="font-bold text-indigo-300">{verifyResult.signer_role}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Timestamp:</span>
                    <span className="font-mono text-[11px] text-slate-200">{new Date(verifyResult.timestamp).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Authentication Method:</span>
                    <span className="font-mono text-[11px] text-emerald-400 font-bold">{verifyResult.auth_method}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Certificate Serial:</span>
                    <span className="font-mono text-[11px] text-amber-300 font-bold">{verifyResult.certificate_serial}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Root CA Issuer:</span>
                    <span className="font-mono text-[11px] text-slate-300">{verifyResult.issuer}</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">DOCUMENT SHA-256 CHECKSUM</span>
                  <div className="font-mono text-[10px] text-emerald-300 truncate">{verifyResult.checksum}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* TAB 4: PART I 10-STEP INTERACTIVE DEMO     */}
      {/* ========================================== */}
      {activeTab === 'demo' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-800">
                  PART I DEMO WORKFLOW
                </span>
                <h3 className="text-base font-black text-white uppercase tracking-tight mt-1">
                  End-to-End Citizen & Officer Integration Journey (10 Steps)
                </h3>
                <p className="text-xs text-slate-400">
                  Walk through the exact step-by-step flow from citizen DigiLocker linking to officer e-Signing
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrevDemoStep}
                  disabled={demoStepIndex === 0}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold rounded-lg border border-slate-700 transition-all flex items-center space-x-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  onClick={handleNextDemoStep}
                  disabled={demoStepIndex === DEMO_STEPS.length - 1}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-bold rounded-lg text-white transition-all flex items-center space-x-1 shadow-md"
                >
                  <span>Next Step</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Stepper Progress Bar */}
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {DEMO_STEPS.map((s, idx) => (
                <button
                  key={s.step}
                  onClick={() => setDemoStepIndex(idx)}
                  className={`py-2 rounded-lg text-center transition-all border ${
                    demoStepIndex === idx
                      ? 'bg-emerald-600 text-white border-emerald-400 shadow-md ring-2 ring-emerald-500/50'
                      : idx < demoStepIndex
                      ? 'bg-slate-800 text-emerald-400 border-slate-700'
                      : 'bg-slate-950 text-slate-600 border-slate-900'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold">Step {s.step}</div>
                </button>
              ))}
            </div>

            {/* Current Active Step Box */}
            {(() => {
              const cur = DEMO_STEPS[demoStepIndex];
              return (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 bg-emerald-950 text-emerald-300 font-mono font-bold text-xs rounded-full border border-emerald-800">
                      {cur.badge}
                    </span>
                    <span className="text-xs font-mono text-slate-500">Step {cur.step} of 10</span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-white">{cur.title}</h3>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">{cur.description}</p>
                  </div>

                  <div className="pt-2">
                    {cur.step === 1 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-white">Citizen Profile Screen:</div>
                        <div className="text-slate-400">Name: Ramesh Kumar | Aadhaar: XXXX-XXXX-8821 | Land Parcel: AP-GNT-10293</div>
                      </div>
                    )}
                    {cur.step === 2 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-white">Initiate OAuth 2.0 Auth Code Flow:</div>
                        <button
                          onClick={handleStartOAuth}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg"
                        >
                          Simulate "Link DigiLocker Account" Click
                        </button>
                      </div>
                    )}
                    {cur.step === 3 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-emerald-400">OAuth Grant Handshake:</div>
                        <div className="font-mono text-[11px] text-slate-300">Scope: read:aadhaar, read:pan, read:ror_land</div>
                      </div>
                    )}
                    {cur.step === 4 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-white">Available Vault Listing (7 Types):</div>
                        <div className="text-slate-400">Aadhaar, PAN, DL, Voter ID, Land Record 7/12, Income Cert, Caste Cert</div>
                      </div>
                    )}
                    {cur.step === 5 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-emerald-400">Fetch Completed:</div>
                        <div className="font-mono text-[11px] text-slate-300">Aadhaar Card + Form 7/12 (Thullur) SHA-256 Attached ✓</div>
                      </div>
                    )}
                    {cur.step === 6 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-white">Attached to Claim #APP-GNT-0042:</div>
                        <div className="text-slate-400">Application Status: Under Review by LAO</div>
                      </div>
                    )}
                    {cur.step === 7 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-indigo-300">Officer Scrutiny Screen:</div>
                        <div className="text-slate-300">Badge: "Verified by DigiLocker" (SHA-256 Integrity Verified)</div>
                      </div>
                    )}
                    {cur.step === 8 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-white">Officer e-Signs Award Order:</div>
                        <button
                          onClick={() => handleOpenESignModal(sampleDocumentsToSign[0])}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg"
                        >
                          Trigger Aadhaar OTP e-Sign Modal
                        </button>
                      </div>
                    )}
                    {cur.step === 9 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-emerald-400">Signed Resolution Delivered:</div>
                        <div className="text-slate-300">Visual Stamp: "Digitally Signed via C-DAC ESP"</div>
                      </div>
                    )}
                    {cur.step === 10 && (
                      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <div className="font-bold text-emerald-400">Cryptographic Verification:</div>
                        <div className="font-mono text-[11px] text-slate-300">
                          X.509 PKI Serial: CDAC-PKI-2026-X509-994821 | Status: VALID ✓
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* OAUTH 2.0 CONSENT SIMULATION MODAL         */}
      {/* ========================================== */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/60 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
              <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-tight">
                  DigiLocker SSO OAuth Gateway
                </h3>
                <p className="text-xs text-slate-400 font-mono">api.digilocker.gov.in/oauth2/authorize</p>
              </div>
            </div>

            {authStep === 'consent' && (
              <div className="space-y-4 text-xs font-sans">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="font-bold text-white uppercase text-[11px] tracking-wider text-indigo-400">
                    Application Scope Consent Request
                  </div>
                  <p className="text-slate-300">
                    <strong>BHUMI-SETU National Land Portal</strong> is requesting access to your DigiLocker Account:
                  </p>
                  <ul className="list-disc list-inside text-slate-400 space-y-1 pt-1">
                    <li>Aadhaar Profile Metadata (UIDAI)</li>
                    <li>Land Record Form 7/12 Extracts</li>
                    <li>Income & Caste Certificates</li>
                  </ul>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    onClick={() => setShowAuthModal(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl"
                  >
                    Deny
                  </button>
                  <button
                    onClick={handleConfirmOAuthConsent}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg"
                  >
                    Allow & Authorize
                  </button>
                </div>
              </div>
            )}

            {authStep === 'redirect' && (
              <div className="py-8 text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
                <div className="text-sm font-bold text-white">Exchanging Authorization Code for Access Token...</div>
                <div className="text-xs font-mono text-slate-400">POST /api/adapters/digilocker/auth/callback</div>
              </div>
            )}

            {authStep === 'success' && (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <div className="text-base font-bold text-white">DigiLocker Account Linked Successfully!</div>
                <div className="text-xs text-slate-300">Vault documents are now available in your session.</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* E-SIGN AADHAAR OTP SIMULATION MODAL        */}
      {/* ========================================== */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 relative">
            <button
              onClick={() => setShowOtpModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
              <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-tight">
                  C-DAC e-Sign Gateway Authentication
                </h3>
                <p className="text-xs text-slate-400 font-mono">esign.cdac.in/esign2/api/v1</p>
              </div>
            </div>

            <div className="space-y-4 text-xs font-sans">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[11px]">Signing Document:</div>
                <div className="font-bold text-white text-xs">{selectedDocToSign.title}</div>
                <div className="text-[10px] font-mono text-slate-500 truncate">Hash: {selectedDocToSign.hash}</div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 block">
                  Enter 6-Digit Aadhaar OTP (Sent to registered mobile +91 94401 ****1)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-center font-mono text-lg tracking-widest text-emerald-400 focus:outline-none focus:border-indigo-500"
                  placeholder="123456"
                />
                {otpError && <div className="text-[11px] text-red-400 font-bold">{otpError}</div>}
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setShowOtpModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitESign}
                  disabled={isSigning}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSigning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Generating PKI Signature...</span>
                    </>
                  ) : (
                    <>
                      <Award className="w-4 h-4" />
                      <span>Confirm & Apply e-Sign</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DOCUMENT DETAILS MODAL */}
      {selectedDocDetails && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 relative">
            <button
              onClick={() => setSelectedDocDetails(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
              <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">{selectedDocDetails.name}</h3>
                <span className="text-xs font-mono text-indigo-300">{selectedDocDetails.digilocker_doc_id}</span>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2 font-sans">
              <div>
                <span className="text-slate-500">Document Type:</span>{' '}
                <strong className="text-white">{selectedDocDetails.type}</strong>
              </div>
              <div>
                <span className="text-slate-500">Issuer Agency:</span>{' '}
                <strong className="text-white">{selectedDocDetails.issuer}</strong>
              </div>
              <div>
                <span className="text-slate-500">Issued Date:</span> {selectedDocDetails.issued_date}
              </div>
              <div>
                <span className="text-slate-500">SHA-256 Checksum:</span>{' '}
                <code className="text-emerald-300 font-mono text-[10px] break-all block mt-0.5">
                  {selectedDocDetails.checksum_sha256}
                </code>
              </div>
              <div>
                <span className="text-slate-500">Document URL:</span>{' '}
                <a
                  href={selectedDocDetails.document_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-400 hover:underline font-mono text-[11px] break-all block mt-0.5"
                >
                  {selectedDocDetails.document_url}
                </a>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedDocDetails(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DigiLockerESignCenter;
