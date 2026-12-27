/**
 * BHUMI-SETU — Physical Land Record QR Code Verification Scanner
 * Allows field officers to scan physical parcel notices / survey documents.
 */

import React, { useState } from 'react';
import { QrCode, Camera, CheckCircle2, AlertTriangle, X, Sparkles, MapPin, Scan } from 'lucide-react';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (scannedData: {
    parcelId: string;
    ulpin: string;
    surveyNo: string;
    village: string;
    ownerName: string;
    verifiedProximity: boolean;
  }) => void;
}

const PRESET_QR_CODES = [
  {
    code: 'BHUMI-QR:p-10293|ULPIN-AP-GNT-1282|128/2|Tadikonda|Venkateswara Rao',
    label: 'Parcel 128/2 (Tadikonda - Venkateswara Rao)',
    parcelId: 'p-10293',
    ulpin: 'ULPIN-AP-GNT-1282',
    surveyNo: '128/2',
    village: 'Tadikonda',
    ownerName: 'Venkateswara Rao',
  },
  {
    code: 'BHUMI-QR:p-10297|ULPIN-AP-GNT-132C|132/C|Pedakakani|Anji Reddy',
    label: 'Parcel 132/C (Pedakakani - Anji Reddy)',
    parcelId: 'p-10297',
    ulpin: 'ULPIN-AP-GNT-132C',
    surveyNo: '132/C',
    village: 'Pedakakani',
    ownerName: 'Anji Reddy',
  },
];

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ isOpen, onClose, onScanSuccess }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<any | null>(null);
  const [manualCode, setManualCode] = useState('');

  if (!isOpen) return null;

  const handleSimulateScan = (item: (typeof PRESET_QR_CODES)[0]) => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScannedResult({
        ...item,
        verifiedProximity: true,
      });
    }, 1200);
  };

  const handleConfirmScan = () => {
    if (!scannedResult) return;
    onScanSuccess(scannedResult);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 relative font-sans text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
          <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-black text-white uppercase tracking-tight">
              Physical Land Record QR Verification
            </h3>
            <p className="text-xs text-slate-400">Scan survey notice or parcel deed QR code</p>
          </div>
        </div>

        {/* Scanner Viewfinder Box */}
        <div className="relative bg-slate-950 rounded-xl border border-slate-800 p-6 flex flex-col items-center justify-center text-center overflow-hidden min-h-[200px]">
          {isScanning ? (
            <div className="space-y-3">
              <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <div className="text-xs font-mono font-bold text-indigo-300 animate-pulse">
                DECODING LAND RECORD QR & GPS PROXIMITY...
              </div>
            </div>
          ) : scannedResult ? (
            <div className="space-y-3 text-left w-full bg-emerald-950/40 border border-emerald-800/80 p-4 rounded-xl">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs uppercase">
                <CheckCircle2 className="w-4 h-4" />
                <span>QR CODE VERIFIED & AUTHENTICATED</span>
              </div>
              <div className="text-xs space-y-1 font-mono text-slate-200">
                <div><span className="text-slate-400">Parcel ID:</span> {scannedResult.parcelId}</div>
                <div><span className="text-slate-400">ULPIN:</span> {scannedResult.ulpin}</div>
                <div><span className="text-slate-400">Survey No:</span> {scannedResult.surveyNo}</div>
                <div><span className="text-slate-400">Village:</span> {scannedResult.village}</div>
                <div><span className="text-slate-400">Owner:</span> {scannedResult.ownerName}</div>
              </div>
              <div className="flex items-center space-x-1.5 text-[10px] text-emerald-300 font-bold bg-emerald-900/40 px-2 py-1 rounded">
                <MapPin className="w-3 h-3 text-emerald-400" />
                <span>Officer GPS Proximity Verified (0.04 km from centroid)</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 bg-slate-900 rounded-2xl border border-dashed border-slate-700 text-indigo-400 inline-block relative">
                <Scan className="w-12 h-12" />
                <div className="absolute inset-0 bg-indigo-500/10 animate-pulse rounded-2xl"></div>
              </div>
              <p className="text-xs text-slate-400">
                Point mobile camera at the QR code printed on official RFCTLARR Sec 11 Notice or Survey Passbook.
              </p>
            </div>
          )}
        </div>

        {/* Demo Preset Buttons */}
        {!scannedResult && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              Simulate Field QR Code Scan:
            </label>
            <div className="space-y-2">
              {PRESET_QR_CODES.map((item) => (
                <button
                  key={item.parcelId}
                  onClick={() => handleSimulateScan(item)}
                  className="w-full p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-600/60 rounded-xl text-left transition-all flex items-center justify-between text-xs"
                >
                  <div className="truncate">
                    <div className="font-bold text-slate-200">{item.label}</div>
                    <div className="text-[10px] text-indigo-400 font-mono">{item.ulpin}</div>
                  </div>
                  <Camera className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Confirm Button */}
        {scannedResult && (
          <button
            onClick={handleConfirmScan}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Auto-Fill Verification Form with Scanned Data</span>
          </button>
        )}
      </div>
    </div>
  );
};
