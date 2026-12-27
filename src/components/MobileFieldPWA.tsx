import React, { useState, useEffect } from 'react';
import { offlineSyncService, FieldSubmissionPayload } from '../services/offlineSyncService';
import { DigitalSignatureCanvas } from './field/DigitalSignatureCanvas';
import { GpsCaptureModule } from './field/GpsCaptureModule';
import { PhotoCaptureModule } from './field/PhotoCaptureModule';
import { SyncStatusDrawer } from './field/SyncStatusDrawer';
import { QrScannerModal } from './field/QrScannerModal';
import {
  Smartphone,
  WifiOff,
  Wifi,
  Camera,
  MapPin,
  CheckCircle2,
  Upload,
  RefreshCw,
  Clock,
  UserCheck,
  FileText,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  X,
  Sparkles,
  ArrowRight,
  FileCheck2,
  Maximize2,
  PenTool,
  Layers,
  PlusCircle,
  Download,
  Calendar,
  Flag,
  HelpCircle,
  QrCode,
  Scan,
} from 'lucide-react';

interface MobileFieldPWAProps {
  onNavigateTab: (tab: any) => void;
}

export type FieldTab = 'TODAY' | 'HIGH_PRIORITY' | 'PENDING_SYNC' | 'COMPLETED';

export interface FieldTask {
  id: string;
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  district: string;
  ownerName: string;
  surveyAreaAcres: number;
  taskType: 'Parcel Verification' | 'Notice Serving' | 'Survey/Re-survey' | 'Possession Evidence' | 'R&R Inspection';
  priority: 'HIGH' | 'MEDIUM';
  dueDate: string;
  distanceKm: number;
  disputeNotes?: string;
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
  startedAt?: string;
}

const SEEDED_FIELD_TASKS: FieldTask[] = [
  {
    id: 'task-f-101',
    parcelId: 'p-10293',
    ulpin: 'ULPIN-AP-GNT-1282',
    surveyNo: '128/2',
    village: 'Tadikonda',
    district: 'Guntur',
    ownerName: 'Venkateswara Rao',
    surveyAreaAcres: 4.82,
    taskType: 'Parcel Verification',
    priority: 'HIGH',
    dueDate: '2026-09-15',
    distanceKm: 1.2,
    disputeNotes: 'Area mismatch of 0.36 acres between deed scan and field boundary',
    status: 'ASSIGNED',
  },
  {
    id: 'task-f-102',
    parcelId: 'p-10297',
    ulpin: 'ULPIN-AP-GNT-132C',
    surveyNo: '132/C',
    village: 'Pedakakani',
    district: 'Guntur',
    ownerName: 'Anji Reddy',
    surveyAreaAcres: 5.40,
    taskType: 'Possession Evidence',
    priority: 'HIGH',
    dueDate: '2026-09-14',
    distanceKm: 3.4,
    disputeNotes: 'Valuation anomaly +354% over village median requiring spot inspection',
    status: 'ASSIGNED',
  },
  {
    id: 'task-f-103',
    parcelId: 'p-10294',
    ulpin: 'ULPIN-AP-GNT-1291',
    surveyNo: '129/1',
    village: 'Tadikonda',
    district: 'Guntur',
    ownerName: 'Subba Rao S/o Appa Rao',
    surveyAreaAcres: 2.45,
    taskType: 'Notice Serving',
    priority: 'MEDIUM',
    dueDate: '2026-09-18',
    distanceKm: 0.8,
    disputeNotes: 'Aadhaar physical verification & R&R key handover check',
    status: 'ASSIGNED',
  },
  {
    id: 'task-f-104',
    parcelId: 'p-10295',
    ulpin: 'ULPIN-AP-GNT-1304',
    surveyNo: '130/4',
    village: 'Mangalagiri',
    district: 'Guntur',
    ownerName: 'Koteswara Rao',
    surveyAreaAcres: 6.10,
    taskType: 'Survey/Re-survey',
    priority: 'MEDIUM',
    dueDate: '2026-09-20',
    distanceKm: 5.1,
    status: 'COMPLETED',
  },
];

export const MobileFieldPWA: React.FC<MobileFieldPWAProps> = ({ onNavigateTab }) => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [activeTab, setActiveTab] = useState<FieldTab>('TODAY');
  const [tasks, setTasks] = useState<FieldTask[]>(SEEDED_FIELD_TASKS);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [isSyncDrawerOpen, setIsSyncDrawerOpen] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Verification Form Wizard States
  const [activeWorkflowTask, setActiveWorkflowTask] = useState<FieldTask | null>(null);
  const [workflowStep, setWorkflowStep] = useState<number>(1);
  const [landUse, setLandUse] = useState('Agriculture');
  const [structureType, setStructureType] = useState('Pucca');
  const [structureCondition, setStructureCondition] = useState('Good');
  const [cropType, setCropType] = useState('Cotton');
  const [cropStage, setCropStage] = useState('Vegetative');
  const [treeSpecies, setTreeSpecies] = useState('Neem');
  const [treeCount, setTreeCount] = useState(4);
  const [occupationStatus, setOccupationStatus] = useState('Self-Cultivated');
  const [ownerInteraction, setOwnerInteraction] = useState<'Agreed & Signed' | 'Disputed Boundary' | 'Absent' | 'Refused'>('Agreed & Signed');
  const [inspectorNotes, setInspectorNotes] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [capturedGeoJson, setCapturedGeoJson] = useState<any>(null);
  const [capturedPhotoRecords, setCapturedPhotoRecords] = useState<any[]>([]);

  // Task Update Modals
  const [extensionModalTask, setExtensionModalTask] = useState<FieldTask | null>(null);
  const [extensionReason, setExtensionReason] = useState('Heavy Rainfall / Site Access Blocked');
  const [flagModalTask, setFlagModalTask] = useState<FieldTask | null>(null);
  const [flagReason, setFlagReason] = useState('Boundary Dispute with Neighbouring Parcel');

  useEffect(() => {
    setPendingSyncCount(offlineSyncService.getPendingQueueCount());

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for PWA installation prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const refreshPendingCount = () => {
    setPendingSyncCount(offlineSyncService.getPendingQueueCount());
  };

  const handleInstallPwa = () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          setToastMessage('PWA INSTALLED: BHUMI-SETU Field installed on home screen!');
        }
        setDeferredInstallPrompt(null);
      });
    } else {
      setToastMessage('PWA READY: Add to Home Screen from browser menu.');
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const handleSyncNow = async () => {
    const { syncedCount } = await offlineSyncService.syncQueueWithServer();
    refreshPendingCount();
    setToastMessage(`SUCCESS: ${syncedCount} offline records synced to BHUMI-SETU National Database!`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleStartTask = (taskId: string) => {
    setTasks(
      tasks.map((t) =>
        t.id === taskId ? { ...t, status: 'IN_PROGRESS', startedAt: new Date().toLocaleTimeString() } : t
      )
    );
    setToastMessage(`TASK STARTED: Timestamp recorded in audit trail.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleStartWorkflow = (task: FieldTask) => {
    setActiveWorkflowTask(task);
    setWorkflowStep(1);
    setInspectorNotes('');
    setSignatureDataUrl('');
    setCapturedGeoJson({
      type: 'Point',
      coordinates: [80.4532, 16.4172],
      properties: { accuracyMeters: 1.2, timestamp: new Date().toISOString(), boundaryValidated: true },
    });
  };

  const handleSubmitWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkflowTask) return;

    const payload: FieldSubmissionPayload = {
      parcelId: activeWorkflowTask.parcelId,
      ulpin: activeWorkflowTask.ulpin,
      surveyNo: activeWorkflowTask.surveyNo,
      village: activeWorkflowTask.village,
      district: activeWorkflowTask.district,
      ownerName: activeWorkflowTask.ownerName,
      landUse,
      structures: { type: structureType, condition: structureCondition },
      crops: { type: cropType, stage: cropStage },
      trees: { species: treeSpecies, count: treeCount },
      occupationStatus,
      ownerInteraction,
      notes: inspectorNotes || 'Spot field inspection completed by officer.',
      signatureDataUrl,
      geoJson: capturedGeoJson || {
        type: 'Point',
        coordinates: [80.4532, 16.4172],
        properties: { accuracyMeters: 1.2, timestamp: new Date().toISOString(), boundaryValidated: true },
      },
      photoRecords: capturedPhotoRecords,
    };

    await offlineSyncService.addSubmissionToQueue({
      type: activeWorkflowTask.taskType === 'Notice Serving' ? 'NOTICE_SERVED' : 'VERIFICATION',
      parcelId: activeWorkflowTask.parcelId,
      ulpin: activeWorkflowTask.ulpin,
      data: payload,
    });

    refreshPendingCount();

    // Mark task completed
    setTasks(tasks.map((t) => (t.id === activeWorkflowTask.id ? { ...t, status: 'COMPLETED' } : t)));
    setActiveWorkflowTask(null);

    setToastMessage(
      isOffline
        ? `OFFLINE QUEUED: Evidence saved to IndexedDB local sync queue.`
        : `SYNCED: Evidence uploaded immediately to National Database.`
    );
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleRequestExtension = () => {
    if (!extensionModalTask) return;
    setToastMessage(`EXTENSION REQUESTED: Submitted to District Authority for ${extensionModalTask.surveyNo}.`);
    setExtensionModalTask(null);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleScanQrSuccess = (scannedData: any) => {
    const matchedTask = tasks.find(
      (t) => t.parcelId === scannedData.parcelId || t.surveyNo === scannedData.surveyNo
    ) || {
      id: `task-qr-${Date.now()}`,
      parcelId: scannedData.parcelId,
      ulpin: scannedData.ulpin,
      surveyNo: scannedData.surveyNo,
      village: scannedData.village,
      district: 'Guntur',
      ownerName: scannedData.ownerName,
      surveyAreaAcres: 4.5,
      taskType: 'Parcel Verification' as const,
      priority: 'HIGH' as const,
      dueDate: new Date().toISOString().split('T')[0],
      distanceKm: 0.04,
      status: 'IN_PROGRESS' as const,
    };

    handleStartWorkflow(matchedTask);
    setToastMessage(`QR VERIFIED: Form pre-filled for Parcel ${scannedData.surveyNo} (${scannedData.village})`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleFlagIssue = () => {
    if (!flagModalTask) return;
    setToastMessage(`ISSUE FLAGGED: Parcel ${flagModalTask.surveyNo} escalated with reason: ${flagReason}.`);
    setFlagModalTask(null);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filter tasks based on activeTab
  const filteredTasks = tasks.filter((t) => {
    if (activeTab === 'TODAY') return t.status !== 'COMPLETED';
    if (activeTab === 'HIGH_PRIORITY') return t.priority === 'HIGH' && t.status !== 'COMPLETED';
    if (activeTab === 'PENDING_SYNC') return t.status !== 'COMPLETED';
    if (activeTab === 'COMPLETED') return t.status === 'COMPLETED';
    return true;
  });

  return (
    <div className="max-w-md mx-auto space-y-4 font-sans pb-8">
      {/* PWA App Frame */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-[32px] p-4 shadow-2xl space-y-4">
        {/* Mobile Status Bar Simulation */}
        <div className="flex justify-between items-center px-2 text-[10px] font-mono text-slate-400">
          <span>09:42 AM</span>
          <div className="w-16 h-3 bg-slate-800 rounded-full mx-auto"></div>
          <span className="flex items-center gap-1 font-bold">
            {isOffline ? (
              <span className="text-amber-400 flex items-center gap-0.5">
                <WifiOff className="w-3 h-3" /> Offline
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center gap-0.5">
                <Wifi className="w-3 h-3" /> 5G Online
              </span>
            )}
          </span>
        </div>

        {/* Mobile Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-black text-white uppercase tracking-wider">BHUMI-SETU FIELD PWA</h2>
              <p className="text-[10px] text-slate-400 font-mono">Guntur Unit #4 &bull; Officer Rao</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsQrModalOpen(true)}
              className="p-1.5 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 rounded-lg border border-indigo-700 font-mono text-[10px] font-bold flex items-center gap-1"
              title="Scan Land Record QR Code"
            >
              <QrCode className="w-3.5 h-3.5 text-indigo-400" />
              <span>Scan QR</span>
            </button>

            <button
              onClick={() => setIsOffline(!isOffline)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border transition-all ${
                isOffline
                  ? 'bg-amber-950 text-amber-300 border-amber-800'
                  : 'bg-emerald-950 text-emerald-300 border-emerald-800'
              }`}
            >
              {isOffline ? 'OFFLINE' : 'ONLINE'}
            </button>

            <button
              onClick={() => setIsSyncDrawerOpen(true)}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-400 rounded-lg border border-slate-700 relative"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {pendingSyncCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                  {pendingSyncCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Install PWA Prompt Banner */}
        <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <Download className="w-4 h-4 text-indigo-400" />
            <span className="text-slate-300 font-medium text-[11px]">Install Field App on Mobile</span>
          </div>
          <button
            onClick={handleInstallPwa}
            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg shadow"
          >
            Install PWA
          </button>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-3 py-2 rounded-xl text-[11px] font-semibold flex items-center justify-between shadow">
            <span className="leading-snug">{toastMessage}</span>
            <button onClick={() => setToastMessage(null)} className="text-emerald-400">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Offline Sync Banner */}
        {isOffline ? (
          <div className="bg-gradient-to-r from-amber-950/80 to-slate-900 border border-amber-800/80 p-3.5 rounded-2xl space-y-2 text-xs shadow-lg">
            <div className="flex items-center justify-between font-bold text-amber-300">
              <span className="flex items-center gap-1.5">
                <WifiOff className="w-4 h-4 text-amber-400" /> OFFLINE MODE ACTIVE
              </span>
              <span className="font-mono text-[10px] bg-amber-900 px-2 py-0.5 rounded text-white font-bold">
                Pending Sync: {pendingSyncCount}
              </span>
            </div>
            <p className="text-[11px] text-amber-100 leading-snug">
              Field evidence, GeoJSON tags, photos & digital signatures are stored locally in IndexedDB.
            </p>
            <button
              onClick={handleSyncNow}
              className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow"
            >
              <RefreshCw className="w-3.5 h-3.5" /> SYNC QUEUE WITH CLOUD DB
            </button>
          </div>
        ) : (
          <div className="bg-emerald-950/60 border border-emerald-800 p-3 rounded-2xl text-xs flex items-center justify-between text-emerald-200">
            <span className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Connected to BHUMI-SETU Cloud Engine
            </span>
            <button
              onClick={() => setIsSyncDrawerOpen(true)}
              className="text-[10px] font-mono text-emerald-400 hover:underline"
            >
              View Sync Queue
            </button>
          </div>
        )}

        {/* 4 Dashboard Filter Tabs */}
        <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl text-[10px] font-bold">
          <button
            onClick={() => setActiveTab('TODAY')}
            className={`py-1.5 rounded-lg text-center transition-all ${
              activeTab === 'TODAY' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Tasks ({tasks.filter((t) => t.status !== 'COMPLETED').length})
          </button>
          <button
            onClick={() => setActiveTab('HIGH_PRIORITY')}
            className={`py-1.5 rounded-lg text-center transition-all ${
              activeTab === 'HIGH_PRIORITY' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Priority ({tasks.filter((t) => t.priority === 'HIGH' && t.status !== 'COMPLETED').length})
          </button>
          <button
            onClick={() => setActiveTab('PENDING_SYNC')}
            className={`py-1.5 rounded-lg text-center transition-all ${
              activeTab === 'PENDING_SYNC' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Queue ({pendingSyncCount})
          </button>
          <button
            onClick={() => setActiveTab('COMPLETED')}
            className={`py-1.5 rounded-lg text-center transition-all ${
              activeTab === 'COMPLETED' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Done ({tasks.filter((t) => t.status === 'COMPLETED').length})
          </button>
        </div>

        {/* Task Cards Feed */}
        <div className="space-y-3">
          <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span>Assigned Field Tasks ({filteredTasks.length})</span>
            <span className="text-[10px] text-slate-500 font-mono">Guntur Mandal</span>
          </div>

          {filteredTasks.map((t) => (
            <div
              key={t.id}
              className="bg-slate-950 border border-slate-800 p-3.5 rounded-2xl space-y-3 shadow-md hover:border-slate-700 transition-all"
            >
              {/* Task Top Badges */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[9px] font-mono text-indigo-300 px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-800 font-bold">
                    {t.ulpin}
                  </span>
                  <h4 className="font-black text-sm text-white mt-1">Survey No {t.surveyNo} ({t.village})</h4>
                </div>

                <div className="text-right space-y-1">
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold block ${
                      t.priority === 'HIGH' ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {t.priority} PRIORITY
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono block">Due: {t.dueDate}</span>
                </div>
              </div>

              {/* Task Attributes */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Task Type:</span>
                  <span className="font-bold text-sky-400 font-mono px-1.5 py-0.2 rounded bg-slate-900">
                    {t.taskType}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Primary Owner:</span>
                  <strong className="text-white">{t.ownerName}</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Location Distance:</span>
                  <span className="font-mono text-slate-300">{t.distanceKm} km away</span>
                </div>

                {t.disputeNotes && (
                  <div className="bg-amber-950/40 p-2 rounded-lg border border-amber-900/60 text-[10px] text-amber-200 mt-1">
                    ⚠️ {t.disputeNotes}
                  </div>
                )}
              </div>

              {/* Task Action Bar */}
              {t.status !== 'COMPLETED' ? (
                <div className="space-y-2 pt-1">
                  {t.status === 'ASSIGNED' ? (
                    <button
                      onClick={() => handleStartTask(t.id)}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center gap-1.5"
                    >
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Accept & Start Task (Log Timestamp)</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartWorkflow(t)}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Camera className="w-4 h-4 text-amber-300" />
                      <span>SUBMIT FIELD EVIDENCE FORM &rarr;</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <button
                      onClick={() => setExtensionModalTask(t)}
                      className="py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-800 font-bold flex items-center justify-center gap-1"
                    >
                      <Calendar className="w-3 h-3 text-sky-400" /> Request Extension
                    </button>
                    <button
                      onClick={() => setFlagModalTask(t)}
                      className="py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-lg border border-slate-800 font-bold flex items-center justify-center gap-1"
                    >
                      <Flag className="w-3 h-3 text-red-400" /> Flag Issue
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-2 bg-emerald-950/60 border border-emerald-800 text-emerald-300 font-bold text-xs rounded-xl text-center flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> VERIFICATION COMPLETED
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Parcel Verification Form Modal */}
      {activeWorkflowTask && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/80 rounded-3xl max-w-md w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Workflow Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  STEP {workflowStep} OF 4 &bull; {activeWorkflowTask.taskType}
                </span>
                <h3 className="text-base font-black text-white mt-1">
                  Survey No {activeWorkflowTask.surveyNo} ({activeWorkflowTask.village})
                </h3>
              </div>
              <button onClick={() => setActiveWorkflowTask(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitWorkflow} className="space-y-4 text-xs">
              {/* Step 1: Parcel Identification & Attributes */}
              {workflowStep === 1 && (
                <div className="space-y-3">
                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2">
                    <div className="text-[10px] font-bold text-indigo-400 uppercase">1. Parcel Identity</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><span className="text-slate-400">ULPIN:</span> <span className="font-mono text-white font-bold block">{activeWorkflowTask.ulpin}</span></div>
                      <div><span className="text-slate-400">Survey Area:</span> <span className="font-bold text-white block">{activeWorkflowTask.surveyAreaAcres} Acres</span></div>
                      <div><span className="text-slate-400">Owner:</span> <span className="font-bold text-white block">{activeWorkflowTask.ownerName}</span></div>
                      <div><span className="text-slate-400">District:</span> <span className="font-bold text-white block">{activeWorkflowTask.district}</span></div>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-3">
                    <div className="text-[10px] font-bold text-indigo-400 uppercase">2. Field Land Attributes</div>
                    
                    <div>
                      <label className="block text-slate-400 text-[11px] mb-1 font-bold">Land Use Category</label>
                      <select
                        value={landUse}
                        onChange={(e) => setLandUse(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs"
                      >
                        <option>Agriculture</option>
                        <option>Commercial</option>
                        <option>Residential</option>
                        <option>Forest</option>
                        <option>Waste/Barren</option>
                        <option>Water Body</option>
                        <option>Industrial</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 text-[10px] mb-1 font-bold">Structure Type</label>
                        <select
                          value={structureType}
                          onChange={(e) => setStructureType(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs"
                        >
                          <option>Pucca</option>
                          <option>Kutcha</option>
                          <option>Semi-Pucca</option>
                          <option>Commercial Shed</option>
                          <option>Well/Pump</option>
                          <option>None</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 text-[10px] mb-1 font-bold">Condition</label>
                        <select
                          value={structureCondition}
                          onChange={(e) => setStructureCondition(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs"
                        >
                          <option>Good</option>
                          <option>Dilapidated</option>
                          <option>Under Construction</option>
                          <option>Damaged</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 text-[10px] mb-1 font-bold">Crop Type</label>
                        <select
                          value={cropType}
                          onChange={(e) => setCropType(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs"
                        >
                          <option>Cotton</option>
                          <option>Paddy</option>
                          <option>Chilli</option>
                          <option>Sugarcane</option>
                          <option>Wheat</option>
                          <option>Maize</option>
                          <option>None</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 text-[10px] mb-1 font-bold">Crop Stage</label>
                        <select
                          value={cropStage}
                          onChange={(e) => setCropStage(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs"
                        >
                          <option>Vegetative</option>
                          <option>Sowing</option>
                          <option>Harvest Ready</option>
                          <option>Fallow</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 text-[10px] mb-1 font-bold">Tree Species</label>
                        <select
                          value={treeSpecies}
                          onChange={(e) => setTreeSpecies(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs"
                        >
                          <option>Neem</option>
                          <option>Teak</option>
                          <option>Mango</option>
                          <option>Coconut</option>
                          <option>Palm</option>
                          <option>Tamarind</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 text-[10px] mb-1 font-bold">Tree Count</label>
                        <input
                          type="number"
                          value={treeCount}
                          onChange={(e) => setTreeCount(parseInt(e.target.value) || 0)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] mb-1 font-bold">Occupation Status</label>
                      <select
                        value={occupationStatus}
                        onChange={(e) => setOccupationStatus(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs"
                      >
                        <option>Self-Cultivated</option>
                        <option>Tenant Farmer</option>
                        <option>Encroached</option>
                        <option>Vacant</option>
                        <option>Leased</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWorkflowStep(2)}
                    className="w-full py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5"
                  >
                    <span>Proceed to GPS Geotag Capture &rarr;</span>
                  </button>
                </div>
              )}

              {/* Step 2: GPS Boundary Capture Module */}
              {workflowStep === 2 && (
                <div className="space-y-3">
                  <GpsCaptureModule
                    surveyNo={activeWorkflowTask.surveyNo}
                    onCaptureGps={(geoJson) => setCapturedGeoJson(geoJson)}
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setWorkflowStep(1)}
                      className="w-1/3 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkflowStep(3)}
                      className="w-2/3 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow"
                    >
                      Proceed to Photo Capture &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Photo Geotag Capture Module */}
              {workflowStep === 3 && (
                <div className="space-y-3">
                  <PhotoCaptureModule
                    ulpin={activeWorkflowTask.ulpin}
                    onPhotosChange={(photos) => setCapturedPhotoRecords(photos)}
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setWorkflowStep(2)}
                      className="w-1/3 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkflowStep(4)}
                      className="w-2/3 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow"
                    >
                      Proceed to Signature & Notes &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Owner Interaction, Canvas Signature & Inspector Notes */}
              {workflowStep === 4 && (
                <div className="space-y-3">
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                    <div className="text-[10px] font-bold text-emerald-400 uppercase">4. Owner Interaction & Canvas e-Signature</div>
                    
                    <div>
                      <label className="block text-slate-400 text-[10px] mb-1 font-bold">Owner Interaction / Acknowledgement</label>
                      <select
                        value={ownerInteraction}
                        onChange={(e: any) => setOwnerInteraction(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white text-xs"
                      >
                        <option>Agreed & Signed</option>
                        <option>Disputed Boundary</option>
                        <option>Absent</option>
                        <option>Refused</option>
                      </select>
                    </div>

                    <DigitalSignatureCanvas
                      ownerName={activeWorkflowTask.ownerName}
                      onSaveSignature={(dataUrl) => setSignatureDataUrl(dataUrl)}
                    />

                    <div>
                      <label className="block text-slate-400 mb-1 font-bold text-[10px]">Inspector Observations / Notes</label>
                      <textarea
                        rows={2}
                        value={inspectorNotes}
                        onChange={(e) => setInspectorNotes(e.target.value)}
                        placeholder="Enter field observations, boundary condition..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setWorkflowStep(3)}
                      className="w-1/3 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="w-2/3 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>SUBMIT FIELD EVIDENCE REPORT</span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Extension Modal */}
      {extensionModalTask && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-4 space-y-3">
            <h3 className="text-sm font-bold text-white">Request SLA Extension</h3>
            <p className="text-xs text-slate-400">Survey No {extensionModalTask.surveyNo}</p>
            <select
              value={extensionReason}
              onChange={(e) => setExtensionReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white p-2 rounded-xl text-xs"
            >
              <option>Heavy Rainfall / Site Access Blocked</option>
              <option>Landowner Absent / Out of Station</option>
              <option>Law & Order / Local Agitation</option>
              <option>Boundary Dispute Verification Required</option>
            </select>
            <div className="flex gap-2">
              <button onClick={() => setExtensionModalTask(null)} className="w-1/2 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl text-xs">
                Cancel
              </button>
              <button onClick={handleRequestExtension} className="w-1/2 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs">
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Flag Issue Modal */}
      {flagModalTask && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-800 rounded-2xl max-w-sm w-full p-4 space-y-3">
            <h3 className="text-sm font-bold text-amber-300">Flag Field Issue / Discrepancy</h3>
            <p className="text-xs text-slate-400">Parcel {flagModalTask.surveyNo}</p>
            <select
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white p-2 rounded-xl text-xs"
            >
              <option>Boundary Dispute with Neighbouring Parcel</option>
              <option>Title Ownership Mismatch (Name Discrepancy)</option>
              <option>Illegal Encroachment Detected</option>
              <option>High Valuation Anomaly</option>
            </select>
            <div className="flex gap-2">
              <button onClick={() => setFlagModalTask(null)} className="w-1/2 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl text-xs">
                Cancel
              </button>
              <button onClick={handleFlagIssue} className="w-1/2 py-2 bg-amber-600 text-white font-bold rounded-xl text-xs">
                Flag & Escalate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Physical Land Record QR Code Verification Scanner */}
      <QrScannerModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onScanSuccess={handleScanQrSuccess}
      />

      {/* Sync Status Drawer */}
      <SyncStatusDrawer
        isOpen={isSyncDrawerOpen}
        onClose={() => setIsSyncDrawerOpen(false)}
        onSyncComplete={refreshPendingCount}
      />
    </div>
  );
};

export default MobileFieldPWA;
