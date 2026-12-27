import React, { useState } from 'react';
import { UserCheck, ShieldCheck, FileText, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, RefreshCw, Upload, Lock } from 'lucide-react';
import { OFFICIAL_DESIGNATIONS } from '../../services/official/officialDesignations';
import { officialOnboardingService } from '../../services/official/officialOnboardingService';
import { GovDesignation } from '../../services/official/officialTypes';

export const OfficialOnboardingWizard: React.FC<{
  onComplete?: (appId: string) => void;
  onCancel?: () => void;
}> = ({ onComplete, onCancel }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [applicantName, setApplicantName] = useState('M. Subba Rao');
  const [employeeId, setEmployeeId] = useState('AP-REV-98124');
  const [selectedDesigCode, setSelectedDesigCode] = useState<string>('LAO_OFFICER');
  const [department, setDepartment] = useState('Revenue & Land Acquisition Department');
  const [ministry, setMinistry] = useState('Government of Andhra Pradesh');
  const [state, setState] = useState('Andhra Pradesh');
  const [district, setDistrict] = useState('Guntur');
  const [tehsil, setTehsil] = useState('Guntur Rural');
  const [govEmail, setGovEmail] = useState('subbarao.lao@ap.gov.in');
  const [officialPhone, setOfficialPhone] = useState('+91 98480 12345');
  const [idDocName, setIdDocName] = useState('LAO_Service_Identity_Card_AP.pdf');
  const [emailOtp, setEmailOtp] = useState('123456');
  const [phoneOtp, setPhoneOtp] = useState('123456');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const selectedDesig: GovDesignation =
    OFFICIAL_DESIGNATIONS.find((d) => d.code === selectedDesigCode) || OFFICIAL_DESIGNATIONS[0];

  const handleNext = () => {
    setErrorMsg(null);
    if (currentStep === 2) {
      if (!govEmail.includes('@')) {
        setErrorMsg('Official email must contain a valid domain.');
        return;
      }
    }
    setCurrentStep((prev) => Math.min(6, prev + 1));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const app = officialOnboardingService.submitApplication({
        applicantName,
        employeeId,
        designationCode: selectedDesigCode,
        department,
        ministry,
        state,
        district,
        tehsil,
        govEmail,
        officialPhone,
        idCardDocName: idDocName,
      });

      officialOnboardingService.verifyOtp(app.id);
      setIsSubmitting(false);
      setSubmittedAppId(app.id);

      if (onComplete) {
        onComplete(app.id);
      }
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'Failed to submit onboarding application.');
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 font-sans text-left mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-amber-400 font-bold uppercase">
            Government of India &bull; Ministry of Rural Development &bull; Official Onboarding
          </div>
          <h2 className="text-xl font-black text-white tracking-tight">
            GOVERNMENT OFFICIAL REGISTRATION WIZARD
          </h2>
        </div>
        <span className="px-3 py-1 bg-amber-950 border border-amber-800 text-amber-300 font-mono text-xs font-bold rounded-xl shrink-0">
          STEP {currentStep} OF 6
        </span>
      </div>

      {/* 6-Step Stepper Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 text-[10px] font-mono font-bold text-slate-400 overflow-x-auto">
        {[
          { num: 1, label: 'Personal Details' },
          { num: 2, label: 'Official Credentials' },
          { num: 3, label: 'ID Upload' },
          { num: 4, label: 'OTP Verification' },
          { num: 5, label: 'Role & Scope' },
          { num: 6, label: 'Submit & Review' },
        ].map((s) => (
          <div key={s.num} className={`flex items-center space-x-1 whitespace-nowrap ${currentStep === s.num ? 'text-amber-400 font-black' : currentStep > s.num ? 'text-emerald-400' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono ${currentStep === s.num ? 'bg-amber-500 text-slate-950 font-black' : currentStep > s.num ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
              {s.num}
            </span>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {errorMsg && (
        <div className="bg-red-950 border border-red-800 text-red-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1: PERSONAL & DESIGNATION DETAILS */}
      {currentStep === 1 && (
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-white mb-1">Full Official Name (As per Service Record)</label>
            <input
              type="text"
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-white mb-1">Government Employee ID / Service Code</label>
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-white mb-1">Official Government Designation</label>
              <select
                value={selectedDesigCode}
                onChange={(e) => setSelectedDesigCode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold"
              >
                {OFFICIAL_DESIGNATIONS.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.title} ({d.categoryLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] space-y-1">
            <span className="text-slate-400 uppercase text-[10px] block font-sans font-bold">Auto-Mapped RBAC Hierarchy Role:</span>
            <div className="text-amber-300 font-bold text-xs">{selectedDesig.mappedRoleLabel} ({selectedDesig.mappedRole})</div>
            <span className="text-slate-500 block text-[10px]">Default Jurisdiction Scope: {selectedDesig.defaultJurisdictionLevel}</span>
          </div>
        </div>
      )}

      {/* STEP 2: OFFICIAL CREDENTIALS */}
      {currentStep === 2 && (
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-white mb-1">Official Government Email Address (@gov.in / @nic.in)</label>
            <input
              type="email"
              value={govEmail}
              onChange={(e) => setGovEmail(e.target.value)}
              placeholder="officer.name@ap.gov.in"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-mono font-bold"
            />
            <p className="text-[10px] text-slate-400 mt-1">Must be an official government email for domain validation.</p>
          </div>

          <div>
            <label className="block font-bold text-white mb-1">Official Mobile Phone Number</label>
            <input
              type="text"
              value={officialPhone}
              onChange={(e) => setOfficialPhone(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-mono font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-white mb-1">Department / Organization</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-white mb-1">Ministry / Government Body</label>
              <input
                type="text"
                value={ministry}
                onChange={(e) => setMinistry(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: DOCUMENT UPLOAD */}
      {currentStep === 3 && (
        <div className="space-y-4 text-xs">
          <div className="bg-slate-950 border-2 border-dashed border-slate-700 p-6 rounded-xl text-center space-y-2">
            <Upload className="w-8 h-8 text-amber-400 mx-auto" />
            <div className="font-bold text-white">Upload Employee Service Identity Card / Gazette Appointment Letter</div>
            <p className="text-[10px] text-slate-400">PDF, JPG, PNG (Max 10 MB)</p>
            <div className="inline-flex items-center space-x-2 bg-slate-900 px-3 py-1 rounded border border-slate-700 font-mono text-amber-300 font-bold">
              <FileText className="w-4 h-4 text-amber-400" />
              <span>{idDocName}</span>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] font-mono flex items-center justify-between">
            <span className="text-slate-300">C-DAC e-Sign / Digital Signature Certificate (DSC) Status:</span>
            <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-800 text-[10px]">
              VALIDATED & LINKED
            </span>
          </div>
        </div>
      )}

      {/* STEP 4: OTP VERIFICATION */}
      {currentStep === 4 && (
        <div className="space-y-4 text-xs">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2 font-mono text-center">
            <span className="text-slate-400 text-[10px] uppercase">Simulated OTP Sent To Email & Phone</span>
            <div className="text-amber-400 font-bold">{govEmail} &bull; {officialPhone}</div>
            <span className="text-[10px] text-emerald-400 font-bold">Sandbox OTP Code: 123456</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-white mb-1">Email OTP Code</label>
              <input
                type="text"
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-center text-white font-mono font-bold tracking-widest text-base"
              />
            </div>
            <div>
              <label className="block font-bold text-white mb-1">Mobile OTP Code</label>
              <input
                type="text"
                value={phoneOtp}
                onChange={(e) => setPhoneOtp(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-center text-white font-mono font-bold tracking-widest text-base"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: JURISDICTION SCOPE */}
      {currentStep === 5 && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-white mb-1">Assigned State Jurisdiction</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-white mb-1">Assigned District Jurisdiction</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold"
              />
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1 font-mono">
            <span className="text-[10px] text-slate-400 uppercase font-sans font-bold">Enforced Jurisdiction Boundary:</span>
            <div className="text-white font-bold text-sm">{district} District ({state})</div>
            <p className="text-[10px] text-slate-400 font-sans">
              System server-side RBAC will restrict access exclusively to projects and land parcels within this scope.
            </p>
          </div>
        </div>
      )}

      {/* STEP 6: REVIEW & SUBMIT */}
      {currentStep === 6 && (
        <div className="space-y-4 text-xs font-mono">
          {!submittedAppId ? (
            <>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-[11px]">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Applicant Name:</span>
                  <span className="text-white font-bold">{applicantName}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Employee ID:</span>
                  <span className="text-amber-300 font-bold">{employeeId}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Designation:</span>
                  <span className="text-white font-bold">{selectedDesig.title}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Mapped Role:</span>
                  <span className="text-emerald-400 font-bold">{selectedDesig.mappedRole}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Official Email:</span>
                  <span className="text-slate-200">{govEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Jurisdiction Scope:</span>
                  <span className="text-indigo-300">{district}, {state}</span>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>SUBMIT OFFICIAL ONBOARDING APPLICATION FOR ADMIN APPROVAL</span>
              </button>
            </>
          ) : (
            <div className="bg-emerald-950 border border-emerald-800 p-6 rounded-xl text-center space-y-3 font-sans">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-black text-white">APPLICATION SUBMITTED SUCCESSFULLY!</h3>
              <p className="text-xs text-emerald-200 font-mono">Application Reference ID: <strong>{submittedAppId}</strong></p>
              <p className="text-xs text-slate-300">
                Routed to the Central Ministry / State Administrator approval queue for identity card inspection & role assignment.
              </p>
              <div className="pt-2">
                <button
                  onClick={onCancel}
                  className="px-4 py-2 bg-slate-800 text-white font-bold text-xs rounded-lg border border-slate-700"
                >
                  Return to Portal
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navigation Buttons */}
      {!submittedAppId && (
        <div className="flex justify-between items-center pt-3 border-t border-slate-800">
          <button
            onClick={currentStep === 1 ? onCancel : handleBack}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{currentStep === 1 ? 'Cancel' : 'Back'}</span>
          </button>

          {currentStep < 6 && (
            <button
              onClick={handleNext}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
