import React, { useState, useEffect } from 'react';
import { offlineSyncService, SyncQueueItem } from '../../services/offlineSyncService';
import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Database,
  ShieldCheck,
  X,
  RotateCcw,
  Layers,
  Sparkles,
} from 'lucide-react';

interface SyncStatusDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSyncComplete?: () => void;
}

export const SyncStatusDrawer: React.FC<SyncStatusDrawerProps> = ({ isOpen, onClose, onSyncComplete }) => {
  const [queueItems, setQueueItems] = useState<SyncQueueItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [conflictLogs, setConflictLogs] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const loadQueue = async () => {
    const items = await offlineSyncService.getAllQueueItems();
    setQueueItems([...items]);
  };

  useEffect(() => {
    if (isOpen) {
      loadQueue();
    }
  }, [isOpen]);

  const handleSyncAll = async () => {
    setIsSyncing(true);
    const result = await offlineSyncService.syncQueueWithServer();
    setIsSyncing(false);
    setConflictLogs(result.conflictLogs);

    await loadQueue();
    setToast(`SYNC COMPLETED: ${result.syncedCount} records pushed to BHUMI-SETU Cloud DB.`);
    if (onSyncComplete) onSyncComplete();
    setTimeout(() => setToast(null), 4000);
  };

  const handleRetryItem = async (id: string) => {
    await offlineSyncService.retrySingleItem(id);
    await loadQueue();
    setToast(`RETRYSUCCESS: Item ${id} synced.`);
    setTimeout(() => setToast(null), 3000);
  };

  if (!isOpen) return null;

  const pendingCount = queueItems.filter((i) => i.status === 'pending' || i.status === 'failed').length;
  const completedCount = queueItems.filter((i) => i.status === 'completed').length;
  const failedCount = queueItems.filter((i) => i.status === 'failed').length;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
      <div className="bg-slate-900 border-l border-slate-700 max-w-md w-full h-full p-5 space-y-4 overflow-y-auto font-sans shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">PWA SYNC ENGINE MANAGER</h3>
              <p className="text-[10px] text-slate-400 font-mono">IndexedDB Storage: BhumiSetuFieldDB</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast alert */}
        {toast && (
          <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 p-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow">
            <span>{toast}</span>
            <button onClick={() => setToast(null)} className="text-emerald-400">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Sync Summary Metrics */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl text-center">
            <div className="text-lg font-black text-amber-400 font-mono">{pendingCount}</div>
            <div className="text-[10px] text-slate-400 uppercase font-bold">Pending</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl text-center">
            <div className="text-lg font-black text-emerald-400 font-mono">{completedCount}</div>
            <div className="text-[10px] text-slate-400 uppercase font-bold">Synced</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl text-center">
            <div className="text-lg font-black text-red-400 font-mono">{failedCount}</div>
            <div className="text-[10px] text-slate-400 uppercase font-bold">Failed</div>
          </div>
        </div>

        {/* Sync Action & Strategy Banner */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-indigo-900/60 space-y-3 shadow-inner">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-300">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> CONFLICT STRATEGY
            </span>
            <span className="text-[10px] font-mono bg-indigo-950 text-indigo-200 px-2 py-0.5 rounded border border-indigo-800">
              Last-Write-Wins (LWW)
            </span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Submissions are cached locally in IndexedDB object stores. Conflicts are automatically resolved using LWW timestamp ranking with immutable audit trail creation.
          </p>

          <button
            onClick={handleSyncAll}
            disabled={isSyncing || pendingCount === 0}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-amber-300' : ''}`} />
            <span>{isSyncing ? 'SYNCING IN PROGRESS...' : `FORCE SYNC ALL PENDING (${pendingCount})`}</span>
          </button>
        </div>

        {/* Conflict Resolution Audit Log */}
        {conflictLogs.length > 0 && (
          <div className="bg-amber-950/40 border border-amber-800/80 p-3 rounded-2xl space-y-2">
            <div className="text-[10px] font-bold text-amber-300 uppercase flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Conflict Engine Audit Trail ({conflictLogs.length})
            </div>
            {conflictLogs.map((log, idx) => (
              <div key={idx} className="text-[10px] font-mono text-amber-200 bg-amber-900/30 p-2 rounded-lg leading-tight">
                {log}
              </div>
            ))}
          </div>
        )}

        {/* Queue Items Breakdown */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span>Offline Submissions Queue</span>
            <span className="text-[10px] font-mono text-slate-500">IndexedDB Payload</span>
          </div>

          {queueItems.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs italic bg-slate-950 rounded-2xl border border-slate-800">
              No offline submissions in queue.
            </div>
          ) : (
            queueItems.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950 border border-slate-800 p-3.5 rounded-2xl space-y-2 text-xs shadow-md"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                      {item.type} &bull; {item.ulpin}
                    </span>
                    <h4 className="font-bold text-white text-xs mt-1">Survey No {item.data.surveyNo} ({item.data.village})</h4>
                  </div>

                  <div>
                    {item.status === 'completed' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Synced
                      </span>
                    )}
                    {item.status === 'pending' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Queued
                      </span>
                    )}
                    {item.status === 'failed' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-300 border border-red-800 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Error
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 font-mono space-y-0.5">
                  <div>Created: {new Date(item.createdAt).toLocaleTimeString()}</div>
                  {item.syncedAt && <div className="text-emerald-400">Synced: {new Date(item.syncedAt).toLocaleTimeString()}</div>}
                  {item.lastError && <div className="text-red-400">Error: {item.lastError}</div>}
                </div>

                {item.status === 'failed' && (
                  <button
                    onClick={() => handleRetryItem(item.id)}
                    className="w-full py-1.5 bg-red-950 hover:bg-red-900 border border-red-800 text-red-200 text-[10px] font-bold rounded-xl flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Retry Failed Submission
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
