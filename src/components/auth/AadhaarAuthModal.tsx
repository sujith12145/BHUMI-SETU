import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, AlertCircle, RefreshCw, X, ArrowRight, User, MapPin } from 'lucide-react';
import { aadhaarService } from '../../services/aadhaar/aadhaarService';
import { EKycRecord } from '../../services/aadhaar/aadhaarTypes';
import { UserSession } from '../../auth/types';

interface AadhaarAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin?: (user: UserSession) => void;
}

export const AadhaarAuthModal: React.FC<AadhaarAuthModalProps> = ({ isOpen, onClose, onSuccessLogin }) => {
  const [step, setStep] = useState<'INPUT' | 'OTP' | 'VERIFIED'>('INPUT');
  const [aadhaarInput, setAadhaarInput] = useState('987654321098');
  const [consentGiven, setConsentGiven] = useState(true);
  const [otpInput, setOtpInput] = useState('123456');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ekycData, setEkycData] = useState<EKycRecord | null>(null);

  if (!isOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!consentGiven) {
      setErrorMsg('Mandatory consent required under Aadhaar Act 2016 before proceeding.');
      return;
    }

    const validation = aadhaarService.validateAadhaarNumber(aadhaarInput);
    if (!validation.isValid) {
      setErrorMsg(validation.error || 'Invalid Aadhaar number format.');
      return;
    }

    try {
      setIsSubmitting(true);
      aadhaarService.sendOtp(aadhaarInput);

      // Capture Consent
      aadhaarService.recordConsent({
        aadhaarNumber: aadhaarInput,
        consentType: 'eKYC',
        purpose: 'Citizen Land Acquisition Compensation Disbursement & Title Verification',
        givenBy: 'Beneficiary Landowner',
      });

      setTimeout(() => {
        setIsSubmitting(false);
        setStep('OTP');
      }, 500);
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    setTimeout(() => {
      const res = aadhaarService.verifyOtp(aadhaarInput, otpInput);
      setIsSubmitting(false);

      if (!res.success) {
        setErrorMsg(res.error || 'OTP verification failed.');
        return;
      }

      const ekyc = aadhaarService.getEKycDetails(aadhaarInput);
      setEkycData(ekyc);
      setStep('VERIFIED');
    }, 600);
  };

  const handleLoginAsCitizen = () => {
    if (!ekycData) return;

    const citizenUser: UserSession = {
      id: `usr-citizen-${ekycData.maskedAadhaar.slice(-4)}`,
      username: `citizen_${ekycData.maskedAadhaar.slice(-4)}`,
      name: ekycData.name,
      email: 'beneficiary.citizen@domain.gov.in',
      role: 'CITIZEN',
      roleLabel: 'Citizen Beneficiary (Landowner)',
      badgeLabel: 'AADHAAR VERIFIED',
      jurisdiction: {
        level: 'PUBLIC',
        state: 'Andhra Pradesh',
        district: 'Guntur',
        displayName: 'Beneficiary Scope (Guntur AP)',
      },
      organization: 'Department of Land Resources (Citizen Portal)',
      designation: 'Affected Landowner Beneficiary',
      authMode: 'REAL',
    };

    if (onSuccessLogin) {
      onSuccessLogin(citizenUser);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl font-sans text-left relative overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-start border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400 font-bold text-xl shadow-inner">
              🇮🇳
            </div>
            <div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400 font-bold uppercase">
                UIDAI Staging Sandbox &bull; Official e-KYC Gateway
              </div>
              <h2 className="text-base font-black text-white">CITIZEN AADHAAR AUTHENTICATION</h2>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-950 border border-red-800 text-red-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: AADHAAR NUMBER & CONSENT INPUT */}
        {step === 'INPUT' && (
          <form onSubmit={handleSendOtp} className="space-y-4 text-xs font-sans">
            <div>
              <label className="block font-bold text-white mb-1">Enter 12-Digit Aadhaar Number</label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={14}
                  value={aadhaarInput}
                  onChange={(e) => setAadhaarInput(e.target.value)}
                  placeholder="9876 5432 1098"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-mono font-bold text-sm tracking-wider"
                />
                <span className="absolute right-3 top-3 text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                  Masked Display: {aadhaarService.maskAadhaar(aadhaarInput)}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 font-mono">
                Verhoeff algorithm checksum validated automatically upon submit.
              </p>
            </div>

            {/* Statutory Consent Box */}
            <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl space-y-2 text-[11px] text-slate-300">
              <label className="flex items-start space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="leading-snug">
                  <strong className="text-white">Statutory Aadhaar Consent Declaration:</strong> I hereby give consent to the Ministry of Rural Development / State Land Acquisition Authority to fetch my e-KYC profile for land compensation disbursement & entitlement verification under the Aadhaar Act 2016.
                </span>
              </label>
              <div className="text-[9px] text-slate-400 font-mono pt-1 border-t border-slate-800 flex justify-between">
                <span>Data Retention: 365 Days</span>
                <span className="text-emerald-400 font-bold">Right to Revoke Active</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2"
            >
              {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              <span>SEND 6-DIGIT OTP TO REGISTERED MOBILE</span>
            </button>
          </form>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === 'OTP' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs font-sans">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center font-mono space-y-1">
              <span className="text-slate-400 text-[10px] uppercase">OTP Dispatched To Mobile</span>
              <div className="text-amber-400 font-bold text-sm">{aadhaarService.maskAadhaar(aadhaarInput)}</div>
              <span className="text-[10px] text-emerald-400 font-bold">Simulated Sandbox OTP: 123456</span>
            </div>

            <div>
              <label className="block font-bold text-white mb-1">Enter 6-Digit OTP Code</label>
              <input
                type="text"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-center text-white font-mono font-black text-lg tracking-widest"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                <span>OTP Validity: 10:00 Minutes</span>
                <span className="text-amber-300 font-bold">Attempts Remaining: 3</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2"
            >
              {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>VERIFY OTP & FETCH E-KYC PROFILE</span>
            </button>
          </form>
        )}

        {/* STEP 3: VERIFIED E-KYC PROFILE & LOGIN */}
        {step === 'VERIFIED' && ekycData && (
          <div className="space-y-4 text-xs font-sans">
            <div className="bg-slate-950 border border-emerald-800/80 p-4 rounded-xl space-y-3 shadow-md">
              <div className="flex items-center space-x-3">
                <img
                  src={ekycData.photoThumbnailUrl}
                  alt="Beneficiary"
                  className="w-14 h-14 rounded-xl border border-emerald-500 object-cover"
                />
                <div>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[9px] font-bold border border-emerald-800">
                    UIDAI e-KYC VERIFIED
                  </span>
                  <h3 className="text-base font-black text-white mt-0.5">{ekycData.name}</h3>
                  <p className="text-xs text-amber-300 font-mono">{ekycData.maskedAadhaar}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-[10px] text-slate-300 pt-2 border-t border-slate-800">
                <div>DOB: <strong className="text-white">{ekycData.dob}</strong></div>
                <div>Gender: <strong className="text-white">{ekycData.gender}</strong></div>
                <div>District: <strong className="text-white">{ekycData.district}</strong></div>
                <div>Pincode: <strong className="text-white">{ekycData.pincode}</strong></div>
              </div>

              <div className="text-[10px] text-slate-400 font-mono">
                Masked Address: <span className="text-slate-300">{ekycData.maskedAddress}</span>
              </div>
            </div>

            <button
              onClick={handleLoginAsCitizen}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2"
            >
              <span>ENTER CITIZEN BENEFICIARY PORTAL</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
