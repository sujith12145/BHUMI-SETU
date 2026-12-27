import React, { useState } from 'react';
import {
  ShieldCheck,
  Building2,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Search,
  Lock,
  FileCheck,
  AlertTriangle,
  Sparkles,
  Copy,
  Printer,
  History,
  Send,
  HelpCircle,
  Fingerprint,
} from 'lucide-react';
import { accessRequestService } from '../../services/accessRequestService';
import { AccessRequest, IdentityDocumentType } from '../../types/accessRequestTypes';
import { Role, Jurisdiction } from '../../auth/types';

interface OfficerAccessRequestPageProps {
  onBackToLogin?: () => void;
  onNavigateToQueue?: () => void;
}

export const OfficerAccessRequestPage: React.FC<OfficerAccessRequestPageProps> = ({
  onBackToLogin,
  onNavigateToQueue,
}) => {
  const [activeView, setActiveView] = useState<'NEW_REQUEST' | 'TRACK_STATUS'>('NEW_REQUEST');

  // Step state for NEW_REQUEST (1 to 6)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form Fields
  const [fullName, setFullName] = useState('Arjun Reddy');
  const [email, setEmail] = useState('arjun.reddy.field@ap.gov.in');
  const [phone, setPhone] = useState('+91-9440188219');
  const [employeeId, setEmployeeId] = useState('DEMO-AP-GNT-FLD-NEW-001');
  const [designation, setDesignation] = useState('Senior Cadastral Field Surveyor');
  const [department, setDepartment] = useState('Survey & Land Records Cadastral Wing');
  const [organizationName, setOrganizationName] = useState('Survey & Land Records Cadastral Wing, Guntur');
  const [requestedRole, setRequestedRole] = useState<Role>('FIELD_OFFICER');
  const [requestedJurisdictionLevel, setRequestedJurisdictionLevel] = useState<Jurisdiction['level']>('DISTRICT');
  const [requestedState, setRequestedState] = useState('Andhra Pradesh');
  const [requestedDistrict, setRequestedDistrict] = useState('Guntur');
  const [requestedTehsil, setRequestedTehsil] = useState('Tadikonda');
  const [reason, setReason] = useState(
    'Deployment to NH-48 6-Lane Expansion Corridor for physical spot boundary DGPS surveying and geotagged cadastral evidence capture.'
  );

  // Document proof state
  const [documentType, setDocumentType] = useState<IdentityDocumentType>('EMPLOYEE_ID');
  const [fileName, setFileName] = useState('Arjun_Reddy_Official_ID.pdf');
  const [fileSizeBytes, setFileSizeBytes] = useState<number>(1048576); // 1.0 MB
  const [simulatedHash, setSimulatedHash] = useState<string>(
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  );

  // Statutory acceptance checkboxes
  const [agreeStatutoryDeclaration, setAgreeStatutoryDeclaration] = useState(false);
  const [agreeAuditTracking, setAgreeAuditTracking] = useState(false);

  // Submission & Result States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<AccessRequest | null>(null);
  const [copiedTracking, setCopiedTracking] = useState(false);

  // Track status state
  const [searchQuery, setSearchQuery] = useState('');
  const [trackedRequest, setTrackedRequest] = useState<AccessRequest | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  // Resubmission state (for CORRECTION_REQUIRED)
  const [correctionFileName, setCorrectionFileName] = useState('Amended_Order_Appointment.pdf');
  const [correctionDocType, setCorrectionDocType] = useState<IdentityDocumentType>('APPOINTMENT_ORDER');
  const [correctionNotes, setCorrectionNotes] = useState('');
  const [isResubmitting, setIsResubmitting] = useState(false);
  const [resubmitSuccessMsg, setResubmitSuccessMsg] = useState<string | null>(null);

  // Step Validation
  const validateCurrentStep = (): boolean => {
    setSubmissionError(null);

    if (currentStep === 1) {
      if (!fullName.trim() || fullName.trim().length < 3) {
        setSubmissionError('Please enter full legal name as shown on official service record.');
        return false;
      }
      if (!email.trim() || !email.includes('@')) {
        setSubmissionError('Please provide a valid official email address.');
        return false;
      }
      if (!phone.trim() || phone.trim().length < 10) {
        setSubmissionError('Please enter valid mobile phone number for official SMS alerts.');
        return false;
      }
    }

    if (currentStep === 2) {
      const empValidation = accessRequestService.validateEmployeeIdFormat(employeeId);
      if (!empValidation.isValid) {
        setSubmissionError(empValidation.message);
        return false;
      }
      if (!designation.trim() || !department.trim() || !organizationName.trim()) {
        setSubmissionError('Please fill out all government organization details.');
        return false;
      }
    }

    if (currentStep === 3) {
      if (!requestedState.trim() || !requestedDistrict.trim()) {
        setSubmissionError('State and District jurisdiction selections are mandatory.');
        return false;
      }
    }

    if (currentStep === 4) {
      if (!reason.trim() || reason.trim().length < 25) {
        setSubmissionError('Official justification must be at least 25 characters detailing your official assignment.');
        return false;
      }
    }

    if (currentStep === 5) {
      if (!fileName.trim()) {
        setSubmissionError('Please select or upload at least one valid proof document.');
        return false;
      }
    }

    if (currentStep === 6) {
      if (!agreeStatutoryDeclaration || !agreeAuditTracking) {
        setSubmissionError('You must acknowledge all statutory declarations and IT Act provisions to submit.');
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep((prev) => Math.min(6, prev + 1));
    }
  };

  const handleBack = () => {
    setSubmissionError(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  // Quick preset loader for demonstration
  const handleLoadDemoPreset = (preset: 'ARJUN' | 'VIKRAM' | 'SURESH') => {
    if (preset === 'ARJUN') {
      setFullName('Arjun Reddy');
      setEmail('arjun.reddy.field@ap.gov.in');
      setPhone('+91-9440188219');
      setEmployeeId(`DEMO-AP-GNT-FLD-${Math.floor(100 + Math.random() * 900)}`);
      setDesignation('Senior Cadastral Field Surveyor');
      setDepartment('Survey & Land Records Cadastral Wing');
      setOrganizationName('Survey & Land Records Cadastral Wing, Guntur');
      setRequestedRole('FIELD_OFFICER');
      setRequestedJurisdictionLevel('DISTRICT');
      setRequestedState('Andhra Pradesh');
      setRequestedDistrict('Guntur');
      setRequestedTehsil('Tadikonda');
      setReason(
        'Deployment to NH-48 6-Lane Expansion Corridor for physical spot boundary DGPS surveying and geotagged cadastral evidence capture.'
      );
      setDocumentType('EMPLOYEE_ID');
      setFileName('Arjun_Reddy_Official_ID.pdf');
    } else if (preset === 'VIKRAM') {
      setFullName('Vikram Singh');
      setEmail('vikram.singh.fin@ap.gov.in');
      setPhone('+91-9848022114');
      setEmployeeId(`DEMO-AP-GNT-FIN-${Math.floor(100 + Math.random() * 900)}`);
      setDesignation('Senior Accounts Officer');
      setDepartment('District Treasury & Financial Services');
      setOrganizationName('District Treasury & Financial Services, Guntur');
      setRequestedRole('FINANCE_OFFICER');
      setRequestedJurisdictionLevel('DISTRICT');
      setRequestedState('Andhra Pradesh');
      setRequestedDistrict('Guntur');
      setRequestedTehsil('Guntur Urban');
      setReason(
        'Statutory mandate for DBT disbursement verification under RFCTLARR Act 2013 Section 31(1) compensation schedules.'
      );
      setDocumentType('POSTING_ORDER');
      setFileName('Vikram_Singh_Treasury_Transfer_Order.pdf');
    } else if (preset === 'SURESH') {
      setFullName('Suresh Rao');
      setEmail('suresh.rao.vja@ap.gov.in');
      setPhone('+91-9440177112');
      setEmployeeId(`DEMO-AP-VJA-REV-${Math.floor(100 + Math.random() * 900)}`);
      setDesignation('Mandal Revenue Officer (Vijayawada Urban)');
      setDepartment('Department of Revenue');
      setOrganizationName('Department of Revenue AP (Vijayawada Division)');
      setRequestedRole('REVENUE_OFFICER');
      setRequestedJurisdictionLevel('DISTRICT');
      setRequestedState('Andhra Pradesh');
      setRequestedDistrict('Krishna');
      setRequestedTehsil('Vijayawada Urban');
      setReason('Official title scrutiny and survey verification for NH-16 connecting bypass corridor.');
      setDocumentType('POSTING_ORDER');
      setFileName('Suresh_Rao_Revenue_Transfer.pdf');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const created = accessRequestService.createAccessRequest({
        employeeId,
        fullName,
        email,
        phone,
        designation,
        department,
        organizationName,
        requestedRole,
        requestedJurisdictionLevel,
        requestedState,
        requestedDistrict,
        requestedTehsil,
        reason,
        documentType,
        fileName,
        fileSizeBytes,
        fileHash: simulatedHash,
      });

      setSubmittedRequest(created);
      setIsSubmitting(false);
    } catch (err: any) {
      setIsSubmitting(false);
      setSubmissionError(err.message || 'Failed to submit official access request.');
    }
  };

  const handleTrackSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setTrackError(null);
    setTrackedRequest(null);
    setResubmitSuccessMsg(null);

    const q = searchQuery.trim();
    if (!q) {
      setTrackError('Please enter a Request Number (e.g. BRQ-2026-000127) or Employee ID.');
      return;
    }

    const byNum = accessRequestService.getRequestByNumber(q);
    if (byNum) {
      setTrackedRequest(byNum);
      return;
    }

    const all = accessRequestService.getAllRequests();
    const byEmp = all.find((r) => r.employeeId.toUpperCase() === q.toUpperCase());
    if (byEmp) {
      setTrackedRequest(byEmp);
      return;
    }

    setTrackError(`No access request found matching '${q}'. Please verify your tracking number or employee ID.`);
  };

  const handleResubmitCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackedRequest) return;
    if (!correctionFileName.trim()) {
      setTrackError('Please provide the corrected or additional document proof name.');
      return;
    }

    setIsResubmitting(true);
    setTrackError(null);

    try {
      const updated = accessRequestService.resubmitAccessRequest({
        requestId: trackedRequest.id,
        newDocument: {
          documentType: correctionDocType,
          fileName: correctionFileName,
          fileSizeBytes: 1258291,
          fileHash: 'a7b93c84d1e2f3049586718293a4b5c6d7e8f90123456789abcdef0123456789',
        },
        applicantNotes: correctionNotes || 'Uploaded amended official appointment and authorization order.',
      });

      setTrackedRequest(updated);
      setIsResubmitting(false);
      setResubmitSuccessMsg('Correction submitted successfully! Your request has moved back to UNDER_REVIEW.');
    } catch (err: any) {
      setIsResubmitting(false);
      setTrackError(err.message || 'Failed to resubmit corrected documents.');
    }
  };

  const handleCopyTrackingNumber = () => {
    if (submittedRequest) {
      navigator.clipboard.writeText(submittedRequest.requestNumber);
      setCopiedTracking(true);
      setTimeout(() => setCopiedTracking(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-start p-4 sm:p-6 font-sans">
      {/* Demonstration Watermark Banner */}
      <div className="w-full max-w-4xl mb-4 bg-amber-950/70 border border-amber-800/80 rounded-2xl p-3 text-xs shadow-lg flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-amber-300">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>DEMONSTRATION DATA &bull; WORKFLOW SIMULATION:</strong> Document verification is simulated for SIH
            evaluation. No legal verification against external government registries is performed.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onBackToLogin && (
            <button
              onClick={onBackToLogin}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 transition-colors"
            >
              Back to Login
            </button>
          )}
          {onNavigateToQueue && (
            <button
              onClick={onNavigateToQueue}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow transition-colors"
            >
              Open Officer Queue &rarr;
            </button>
          )}
        </div>
      </div>

      {/* Main Container Card */}
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-5 gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-2xl shadow-inner shrink-0">
              🇮🇳
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-indigo-300 font-bold uppercase tracking-wider">
                Government of India &bull; Department of Land Resources
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                OFFICIAL ACCESS REQUEST & ONBOARDING PORTAL
              </h1>
            </div>
          </div>

          {/* View Switcher Tabs */}
          <div className="flex items-center space-x-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => {
                setActiveView('NEW_REQUEST');
                setSubmissionError(null);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                activeView === 'NEW_REQUEST'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              1. New Access Request
            </button>
            <button
              onClick={() => {
                setActiveView('TRACK_STATUS');
                setSubmissionError(null);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                activeView === 'TRACK_STATUS'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              2. Track Request Status
            </button>
          </div>
        </div>

        {/* VIEW 1: NEW ACCESS REQUEST FLOW */}
        {activeView === 'NEW_REQUEST' && !submittedRequest && (
          <div className="space-y-6">
            {/* Quick Demo Pre-fill Toolbar */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2 text-slate-300">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-semibold">Quick Demo Pre-Fill:</span>
                <span className="text-slate-400 hidden md:inline">
                  Click a test persona to populate realistic field data:
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleLoadDemoPreset('ARJUN')}
                  className="px-2.5 py-1 bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold rounded-lg transition-colors"
                >
                  Arjun (Field Officer - Guntur)
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadDemoPreset('VIKRAM')}
                  className="px-2.5 py-1 bg-blue-950/60 hover:bg-blue-900 border border-blue-800 text-blue-300 font-bold rounded-lg transition-colors"
                >
                  Vikram (Finance Officer - Guntur)
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadDemoPreset('SURESH')}
                  className="px-2.5 py-1 bg-amber-950/60 hover:bg-amber-900 border border-amber-800 text-amber-300 font-bold rounded-lg transition-colors"
                >
                  Suresh (Krishna District Mismatch)
                </button>
              </div>
            </div>

            {/* Stepper Progress Indicator */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                <span>STEP {currentStep} OF 6</span>
                <span className="text-indigo-400">
                  {currentStep === 1 && 'Personal Information'}
                  {currentStep === 2 && 'Government Organization'}
                  {currentStep === 3 && 'Requested Access & Jurisdiction'}
                  {currentStep === 4 && 'Official Assignment Reason'}
                  {currentStep === 5 && 'Document Proof Upload'}
                  {currentStep === 6 && 'Statutory Declaration'}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
                <div
                  className="bg-indigo-500 h-full transition-all duration-300"
                  style={{ width: `${(currentStep / 6) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Error Display */}
            {submissionError && (
              <div className="bg-red-950/80 border border-red-800 text-red-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{submissionError}</span>
              </div>
            )}

            {/* Multi-step Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center space-x-2 text-sm font-bold text-white border-b border-slate-800 pb-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span>Officer Identity & Contact Coordinates</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Full Legal Name *</label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Arjun Reddy"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Must match service identity card records.</p>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Official Email Address *</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. arjun.reddy.field@ap.gov.in"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        Accepts @nic.in, @gov.in, or state government domains.
                      </p>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Official Mobile Number *</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +91-9440188219"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Used for statutory OTP and escalation alerts.</p>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Identity Status</label>
                      <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-400 font-mono text-[11px] flex items-center justify-between">
                        <span>Proof of Claim Required</span>
                        <span className="text-amber-400 font-bold">STAGE 1/6</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Government Organization */}
              {currentStep === 2 && (
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center space-x-2 text-sm font-bold text-white border-b border-slate-800 pb-2">
                    <Building2 className="w-4 h-4 text-indigo-400" />
                    <span>Government Department & Cadre Details</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Government Employee ID *</label>
                      <input
                        type="text"
                        value={employeeId}
                        onChange={(e) => setEmployeeId(e.target.value)}
                        placeholder="e.g. DEMO-AP-GNT-FLD-NEW-001"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        Format validated against revenue service nomenclature.
                      </p>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Official Designation *</label>
                      <input
                        type="text"
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        placeholder="e.g. Senior Cadastral Field Surveyor"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Cadre / Department *</label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="e.g. Survey & Land Records Cadastral Wing"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Organization Unit / Office *</label>
                      <input
                        type="text"
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder="e.g. Survey & Land Records Cadastral Wing, Guntur"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Requested Access & Jurisdiction */}
              {currentStep === 3 && (
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center space-x-2 text-sm font-bold text-white border-b border-slate-800 pb-2">
                    <Lock className="w-4 h-4 text-indigo-400" />
                    <span>Requested Role & Jurisdiction Scope</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Requested Functional Role *</label>
                      <select
                        value={requestedRole}
                        onChange={(e) => setRequestedRole(e.target.value as Role)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      >
                        <option value="FIELD_OFFICER">Field Officer (Surveyor / Geo-tagging)</option>
                        <option value="REVENUE_OFFICER">Revenue Officer (Tahsildar / Mandal Scrutiny)</option>
                        <option value="LAO">Land Acquisition Officer (Competent Authority)</option>
                        <option value="FINANCE_OFFICER">Finance Officer (Treasury & Compensation DBT)</option>
                        <option value="RR_OFFICER">R&R Officer (Rehabilitation & Entitlements)</option>
                        <option value="AUDITOR">Auditor (Independent Compliance / CAG)</option>
                      </select>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Determines default dashboard, navigation tabs, and system permissions.
                      </p>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Jurisdiction Level *</label>
                      <select
                        value={requestedJurisdictionLevel}
                        onChange={(e) => setRequestedJurisdictionLevel(e.target.value as Jurisdiction['level'])}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      >
                        <option value="DISTRICT">District (Collectorate / Division Level)</option>
                        <option value="PROJECT">Project Specific Corridor (e.g. NH-48)</option>
                        <option value="STATE">Statewide Overview</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">State *</label>
                      <select
                        value={requestedState}
                        onChange={(e) => setRequestedState(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      >
                        <option value="Andhra Pradesh">Andhra Pradesh</option>
                        <option value="Telangana">Telangana</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Tamil Nadu">Tamil Nadu</option>
                        <option value="Maharashtra">Maharashtra</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">District *</label>
                      <select
                        value={requestedDistrict}
                        onChange={(e) => setRequestedDistrict(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      >
                        <option value="Guntur">Guntur (Target Demo Collectorate)</option>
                        <option value="Krishna">Krishna (Vijayawada Division - Cross District Test)</option>
                        <option value="Bapatla">Bapatla</option>
                        <option value="Palnadu">Palnadu</option>
                        <option value="Prakasam">Prakasam</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-slate-300 font-semibold mb-1">Mandal / Tehsil (Optional)</label>
                      <input
                        type="text"
                        value={requestedTehsil}
                        onChange={(e) => setRequestedTehsil(e.target.value)}
                        placeholder="e.g. Tadikonda / Guntur Rural"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Reason / Assignment */}
              {currentStep === 4 && (
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center space-x-2 text-sm font-bold text-white border-b border-slate-800 pb-2">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    <span>Statutory Justification & Deployment Mandate</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">
                        Reason for Access / Deployment Details *
                      </label>
                      <textarea
                        rows={4}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Explain project requirement, notification reference, or posting order (minimum 25 characters)..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                        <span>Characters: {reason.length} (minimum 25 required)</span>
                        <span className="text-amber-400 font-semibold">Will be reviewed by Authorizing Officer</span>
                      </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-slate-400 text-[11px] leading-relaxed">
                      <strong>Administrative Note:</strong> Access grants are provisional upon official scrutiny of your
                      posting jurisdiction. Misrepresentation or unauthorized attempts to access records outside your
                      assigned mandate are subject to disciplinary action.
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5: Document Proof Upload */}
              {currentStep === 5 && (
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center space-x-2 text-sm font-bold text-white border-b border-slate-800 pb-2">
                    <Upload className="w-4 h-4 text-indigo-400" />
                    <span>Employment & Authorization Evidence Submission</span>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">Evidence Document Type *</label>
                        <select
                          value={documentType}
                          onChange={(e) => setDocumentType(e.target.value as IdentityDocumentType)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                        >
                          <option value="EMPLOYEE_ID">Government Service Identity Card (Official ID)</option>
                          <option value="POSTING_ORDER">Official Posting / Transfer Order (G.O. Copy)</option>
                          <option value="AUTHORIZATION_LETTER">Competent Authority Authorization Letter</option>
                          <option value="APPOINTMENT_ORDER">Gazetted Officer Appointment Order</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">Selected File Name</label>
                        <input
                          type="text"
                          value={fileName}
                          onChange={(e) => setFileName(e.target.value)}
                          placeholder="e.g. Official_ID.pdf"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono text-xs"
                        />
                      </div>
                    </div>

                    {/* Simulated Upload Dropzone */}
                    <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-6 text-center space-y-2 bg-slate-900/50 transition-colors">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-950/60 border border-indigo-800 text-indigo-400 mx-auto flex items-center justify-center">
                        <FileCheck className="w-6 h-6" />
                      </div>
                      <div className="text-white font-bold text-sm">{fileName}</div>
                      <div className="text-[11px] text-slate-400">
                        Size: {(fileSizeBytes / (1024 * 1024)).toFixed(2)} MB &bull; MIME: application/pdf
                      </div>
                      <div className="text-[10px] text-emerald-400 font-mono flex items-center justify-center gap-1">
                        <Fingerprint className="w-3 h-3" />
                        <span>SHA-256: {simulatedHash.substring(0, 24)}...</span>
                      </div>
                    </div>

                    <div className="bg-amber-950/40 border border-amber-800/40 p-3 rounded-xl text-amber-300 text-[11px] flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Storage Security:</strong> Proof files are uploaded to private Supabase Storage
                        bucket (`identity-proofs`) and accessible only via time-bound cryptographic signed URLs by
                        authorized District / State reviewers.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 6: Statutory Declaration */}
              {currentStep === 6 && (
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center space-x-2 text-sm font-bold text-white border-b border-slate-800 pb-2">
                    <FileCheck className="w-4 h-4 text-indigo-400" />
                    <span>Statutory Legal Undertaking & Confirmation</span>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-slate-300 space-y-3">
                      <p className="leading-relaxed">
                        I, <strong>{fullName}</strong>, holding official designation{' '}
                        <strong>{designation}</strong> in <strong>{organizationName}</strong>, hereby solemnly
                        affirm that the information submitted herein is true and correct to the best of my knowledge.
                      </p>
                      <p className="text-slate-400 text-[11px] leading-relaxed">
                        I acknowledge that access to the <strong>BHUMI-SETU Land Intelligence Infrastructure</strong> is
                        governed by the <em>Official Secrets Act, 1923</em>, the <em>Information Technology Act, 2000</em>
                        , and applicable state service rules. Any false assertion of official status or unauthorized
                        access to cadastral land ownership databases constitutes a cognizable offense.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-start space-x-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreeStatutoryDeclaration}
                          onChange={(e) => setAgreeStatutoryDeclaration(e.target.checked)}
                          className="mt-0.5 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                        />
                        <span className="text-slate-300">
                          I declare that the submitted service ID / posting document is authentic and that I have been
                          formally assigned duties in the requested jurisdiction.
                        </span>
                      </label>

                      <label className="flex items-start space-x-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreeAuditTracking}
                          onChange={(e) => setAgreeAuditTracking(e.target.checked)}
                          className="mt-0.5 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                        />
                        <span className="text-slate-300">
                          I consent to permanent cryptographic SHA-256 audit trail logging of all my actions and
                          verification steps within this administrative portal.
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Step Navigation Controls */}
              <div className="flex items-center justify-between border-t border-slate-800 pt-4">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Previous
                  </button>
                ) : (
                  <div></div>
                )}

                {currentStep < 6 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition-colors"
                  >
                    Next Step <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs rounded-xl shadow-lg flex items-center gap-2 transition-colors"
                  >
                    {isSubmitting ? (
                      <span>Submitting to Authorizing Officer...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>SUBMIT OFFICIAL ACCESS REQUEST</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* POST-SUBMISSION SUCCESS RECEIPT SCREEN */}
        {activeView === 'NEW_REQUEST' && submittedRequest && (
          <div className="space-y-6">
            <div className="bg-emerald-950/40 border border-emerald-800 rounded-3xl p-6 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-900/60 border border-emerald-700 text-emerald-300 mx-auto flex items-center justify-center text-3xl shadow-inner">
                ✓
              </div>
              <h2 className="text-xl font-black text-white">ACCESS REQUEST SUBMITTED FOR ADMINISTRATIVE REVIEW</h2>
              <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
                Your application has been registered in the Supabase governance datastore and queued for scrutiny by the
                designated Authorizing Officer.
              </p>
            </div>

            {/* Official Receipt Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Statutory Tracking Identifier</div>
                  <div className="text-2xl font-black text-amber-400 font-mono tracking-tight">
                    {submittedRequest.requestNumber}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyTrackingNumber}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedTracking ? 'Copied!' : 'Copy Tracking ID'}</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Receipt</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-medium">Applicant Name</div>
                  <div className="text-white font-bold">{submittedRequest.fullName}</div>
                  <div className="text-slate-500 text-[10px]">{submittedRequest.employeeId}</div>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-medium">Requested Role</div>
                  <div className="text-indigo-400 font-bold">{submittedRequest.requestedRole}</div>
                  <div className="text-slate-500 text-[10px]">{submittedRequest.requestedJurisdictionText}</div>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 font-medium">Routing Destination</div>
                  <div className="text-amber-400 font-bold">{submittedRequest.assignedReviewerRole}</div>
                  <div className="text-slate-500 text-[10px]">District Collector Guntur</div>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 sm:col-span-2 lg:col-span-3">
                  <div className="text-slate-400 font-medium">Cryptographic Audit Fingerprint</div>
                  <div className="text-slate-300 font-mono text-[10px] break-all">
                    SHA-256:{' '}
                    {submittedRequest.identityDocuments[0]?.fileHash ||
                      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-[11px] text-slate-400 leading-relaxed">
                <strong>Next Steps:</strong> The Authorizing Officer will review your service identity and posting order.
                Once approved, your role and jurisdiction will be provisioned, enabling login via your official email or
                Employee ID ({submittedRequest.employeeId}).
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                onClick={() => {
                  setSubmittedRequest(null);
                  setCurrentStep(1);
                }}
                className="w-full sm:w-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors"
              >
                Submit Another Request
              </button>

              <button
                onClick={() => {
                  setActiveView('TRACK_STATUS');
                  setSearchQuery(submittedRequest.requestNumber);
                  setTrackedRequest(submittedRequest);
                }}
                className="w-full sm:w-auto px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Track Status in Real Time</span>
              </button>
            </div>
          </div>
        )}

        {/* VIEW 2: TRACK STATUS & CORRECTION RESUBMISSION */}
        {activeView === 'TRACK_STATUS' && (
          <div className="space-y-6">
            {/* Search Bar */}
            <form onSubmit={handleTrackSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter Request Number (e.g. BRQ-2026-000127) or Employee ID..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition-colors shrink-0 flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" /> Track Request
              </button>
            </form>

            {/* Quick Demo Pre-fills for Tracking */}
            <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
              <span className="font-semibold text-slate-300">Quick Track Demo Records:</span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('BRQ-2026-000127');
                  const r = accessRequestService.getRequestByNumber('BRQ-2026-000127');
                  setTrackedRequest(r || null);
                  setTrackError(null);
                }}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded font-mono text-[11px]"
              >
                BRQ-2026-000127 (Arjun Reddy - Under Review)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('BRQ-2026-000128');
                  const r = accessRequestService.getRequestByNumber('BRQ-2026-000128');
                  setTrackedRequest(r || null);
                  setTrackError(null);
                }}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded font-mono text-[11px]"
              >
                BRQ-2026-000128 (Vikram Singh - Correction Required)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('BRQ-2026-000129');
                  const r = accessRequestService.getRequestByNumber('BRQ-2026-000129');
                  setTrackedRequest(r || null);
                  setTrackError(null);
                }}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-red-300 rounded font-mono text-[11px]"
              >
                BRQ-2026-000129 (Suresh Rao - Krishna District)
              </button>
            </div>

            {/* Error Message */}
            {trackError && (
              <div className="bg-red-950/80 border border-red-800 text-red-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{trackError}</span>
              </div>
            )}

            {/* Resubmit Success Message */}
            {resubmitSuccessMsg && (
              <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{resubmitSuccessMsg}</span>
              </div>
            )}

            {/* Request Dossier Card */}
            {trackedRequest && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-6">
                {/* Dossier Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-black text-white font-mono">{trackedRequest.requestNumber}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black border uppercase ${
                          trackedRequest.status === 'ACTIVATED' || trackedRequest.status === 'APPROVED'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                            : trackedRequest.status === 'CORRECTION_REQUIRED'
                            ? 'bg-amber-950 text-amber-300 border-amber-800 animate-pulse'
                            : trackedRequest.status === 'REJECTED'
                            ? 'bg-red-950 text-red-300 border-red-800'
                            : 'bg-indigo-950 text-indigo-300 border-indigo-800'
                        }`}
                      >
                        {trackedRequest.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Submitted on {trackedRequest.submittedAt} &bull; Reviewer Role:{' '}
                      <span className="text-slate-200 font-semibold">{trackedRequest.assignedReviewerRole}</span>
                    </div>
                  </div>

                  {trackedRequest.status === 'ACTIVATED' && onBackToLogin && (
                    <button
                      onClick={onBackToLogin}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Proceed to Official Login &rarr;</span>
                    </button>
                  )}
                </div>

                {/* Candidate Overview Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                    <div className="text-slate-400">Officer Name</div>
                    <div className="text-white font-bold">{trackedRequest.fullName}</div>
                    <div className="text-slate-500 text-[10px]">{trackedRequest.employeeId}</div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                    <div className="text-slate-400">Official Designation</div>
                    <div className="text-white font-bold truncate">{trackedRequest.designation}</div>
                    <div className="text-slate-500 text-[10px] truncate">{trackedRequest.department}</div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                    <div className="text-slate-400">Requested Role</div>
                    <div className="text-indigo-400 font-bold">{trackedRequest.requestedRole}</div>
                    <div className="text-slate-500 text-[10px]">{trackedRequest.requestedJurisdictionLevel}</div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                    <div className="text-slate-400">Jurisdiction Scope</div>
                    <div className="text-amber-400 font-bold truncate">{trackedRequest.requestedJurisdictionText}</div>
                    <div className="text-slate-500 text-[10px]">{trackedRequest.requestedState}</div>
                  </div>
                </div>

                {/* Reviewer Feedback / Correction Notice */}
                {trackedRequest.reviewerComments && (
                  <div
                    className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1 ${
                      trackedRequest.status === 'CORRECTION_REQUIRED'
                        ? 'bg-amber-950/50 border-amber-800/80 text-amber-200'
                        : trackedRequest.status === 'REJECTED'
                        ? 'bg-red-950/50 border-red-800/80 text-red-200'
                        : 'bg-emerald-950/50 border-emerald-800/80 text-emerald-200'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      <span>Authorizing Officer Feedback ({trackedRequest.reviewedBy || 'District Authority'}):</span>
                    </div>
                    <div>{trackedRequest.reviewerComments}</div>
                  </div>
                )}

                {/* CORRECTION RESUBMISSION PANEL */}
                {trackedRequest.status === 'CORRECTION_REQUIRED' && (
                  <div className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center space-x-2 text-sm font-bold text-amber-400">
                      <Upload className="w-4 h-4" />
                      <span>Resubmit Corrected or Additional Evidence</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      The reviewer requested clarification. Please attach the amended posting order or statutory
                      appointment letter below to return this dossier to the active review queue.
                    </p>

                    <form onSubmit={handleResubmitCorrection} className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">Amended Document Type</label>
                          <select
                            value={correctionDocType}
                            onChange={(e) => setCorrectionDocType(e.target.value as IdentityDocumentType)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                          >
                            <option value="APPOINTMENT_ORDER">Gazetted Appointment Order</option>
                            <option value="POSTING_ORDER">Official Posting / Transfer Order</option>
                            <option value="AUTHORIZATION_LETTER">Competent Authority Authorization Letter</option>
                            <option value="EMPLOYEE_ID">Government Service Identity Card</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">Document File Name</label>
                          <input
                            type="text"
                            value={correctionFileName}
                            onChange={(e) => setCorrectionFileName(e.target.value)}
                            placeholder="e.g. Amended_Appointment_Order.pdf"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-slate-300 font-semibold mb-1">Applicant Clarification Note</label>
                          <textarea
                            rows={2}
                            value={correctionNotes}
                            onChange={(e) => setCorrectionNotes(e.target.value)}
                            placeholder="Provide explanatory remarks for the reviewer regarding this uploaded correction..."
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isResubmitting}
                        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
                      >
                        <Send className="w-4 h-4 text-slate-950" />
                        <span>{isResubmitting ? 'Submitting...' : 'RESUBMIT AMENDED EVIDENCE'}</span>
                      </button>
                    </form>
                  </div>
                )}

                {/* Document Submissions History */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-indigo-400" />
                    <span>Submitted Evidence Documents ({trackedRequest.identityDocuments.length})</span>
                  </div>
                  <div className="space-y-2">
                    {trackedRequest.identityDocuments.map((doc, idx) => (
                      <div
                        key={doc.id || idx}
                        className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-white flex items-center gap-2">
                            <span>{doc.fileName}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 text-slate-300 rounded">
                              {doc.documentType}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Uploaded: {doc.uploadedAt} &bull; Size: {doc.fileSizeFormatted}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            SHA-256: {doc.fileHash.substring(0, 32)}...
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border self-start sm:self-center uppercase ${
                            doc.verificationStatus === 'ACCEPTED'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                              : doc.verificationStatus === 'CORRECTION_FLAGGED'
                              ? 'bg-amber-950 text-amber-300 border-amber-800'
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {doc.verificationStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit Trail Timeline */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <History className="w-4 h-4 text-indigo-400" />
                    <span>Administrative Event Log ({trackedRequest.events.length} Events)</span>
                  </div>
                  <div className="space-y-2 border-l-2 border-slate-800 pl-3 ml-2">
                    {trackedRequest.events.map((evt) => (
                      <div key={evt.id} className="text-xs space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-200">{evt.eventType}</span>
                          <span className="text-[10px] text-slate-500">{evt.timestamp}</span>
                        </div>
                        <div className="text-slate-400 text-[11px]">
                          By <strong>{evt.actorName}</strong> ({evt.actorRole}) &bull; {evt.comments}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
