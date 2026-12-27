import React, { useState } from 'react';
import {
  Zap,
  Globe,
  Radio,
  CheckCircle2,
  X,
  Play,
  RefreshCw,
  Plus,
  Lock,
  Code,
  ShieldCheck,
  Bell,
  Activity,
  AlertTriangle,
  ArrowRight,
  Database,
  Search,
  ExternalLink,
  Send,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Eye,
} from 'lucide-react';
import {
  webhookEventEngine,
  WebhookSubscription,
  WebhookDeliveryLog,
  DeadLetterItem,
  EventRecord,
  StandardEventType,
  EVENT_TYPES_CONFIG,
  InboundWebhookPayload,
} from '../../services/webhookEventEngine';

export const WebhookStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'subscriptions' | 'event-stream' | 'delivery-logs' | 'dlq' | 'inbound'
  >('subscriptions');

  const [subscriptions, setSubscriptions] = useState<WebhookSubscription[]>(webhookEventEngine.getSubscriptions());
  const [events, setEvents] = useState<EventRecord[]>(webhookEventEngine.getEvents());
  const [deliveries, setDeliveries] = useState<WebhookDeliveryLog[]>(webhookEventEngine.getDeliveryLogs());
  const [dlq, setDlq] = useState<DeadLetterItem[]>(webhookEventEngine.getDlqItems());
  const [inboundLogs, setInboundLogs] = useState<InboundWebhookPayload[]>(webhookEventEngine.getInboundLogs());

  // Form State for New Subscription
  const [showNewSubModal, setShowNewSubModal] = useState(false);
  const [subName, setSubName] = useState('');
  const [subUrl, setSubUrl] = useState('');
  const [subSecret, setSubSecret] = useState('');
  const [selectedEventTypes, setSelectedEventTypes] = useState<StandardEventType[]>([
    'project.created',
    'parcel.acquired',
    'compensation.paid',
  ]);

  // Inspection Drawer State
  const [inspectDelivery, setInspectDelivery] = useState<WebhookDeliveryLog | null>(null);
  const [inspectEvent, setInspectEvent] = useState<EventRecord | null>(null);

  // Inbound Simulator State
  const [inboundSource, setInboundSource] = useState('State Treasury Gateway');
  const [inboundType, setInboundType] = useState('payment.confirmed');
  const [inboundAmount, setInboundAmount] = useState(4152953);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [demoStep, setDemoStep] = useState<number>(1);

  const toggleEventTypeSelection = (type: StandardEventType) => {
    if (selectedEventTypes.includes(type)) {
      setSelectedEventTypes(selectedEventTypes.filter((t) => t !== type));
    } else {
      setSelectedEventTypes([...selectedEventTypes, type]);
    }
  };

  const handleCreateSubscriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim() || !subUrl.trim()) return;

    const newSub = webhookEventEngine.createSubscription(subName, subUrl, selectedEventTypes, subSecret);
    setSubscriptions(webhookEventEngine.getSubscriptions());
    setShowNewSubModal(false);
    setSubName('');
    setSubUrl('');
    setToastMsg(`Created Webhook Subscription "${newSub.name}" successfully!`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleSubActive = (id: string) => {
    const updated = webhookEventEngine.toggleSubscription(id);
    setSubscriptions(updated);
  };

  const handleFireTestEvent = (eventType: StandardEventType) => {
    const evt = webhookEventEngine.emitEvent(
      eventType,
      'PARCEL',
      'ULPIN-AP-GNT-1282',
      { parcel_id: 'ULPIN-AP-GNT-1282', project_id: 'proj-nh48', area_acres: 2.45, timestamp: new Date().toISOString() },
      'LAO Guntur'
    );

    setEvents(webhookEventEngine.getEvents());
    setDeliveries(webhookEventEngine.getDeliveryLogs());
    setDlq(webhookEventEngine.getDlqItems());
    setToastMsg(`Fired Event [${eventType}]! Outbound webhooks signed with HMAC-SHA256 & dispatched.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleRetryDlq = (dlqId: string) => {
    webhookEventEngine.retryDlqItem(dlqId);
    setDlq(webhookEventEngine.getDlqItems());
    setDeliveries(webhookEventEngine.getDeliveryLogs());
    setToastMsg('Manually retried DLQ item! Webhook delivery succeeded.');
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleSimulateInboundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = webhookEventEngine.processInboundWebhook(inboundSource, inboundType, {
      case_id: 'case-409',
      payment_ref: 'PFMS-AP-2026-88910',
      amount: inboundAmount,
    }, 'sha256=verified_valid_hmac');

    setInboundLogs(webhookEventEngine.getInboundLogs());
    setEvents(webhookEventEngine.getEvents());
    setDeliveries(webhookEventEngine.getDeliveryLogs());
    setToastMsg(`Inbound Webhook Received & Verified from ${inboundSource}! Triggered internal action.`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Part J Interactive Demo Stepper Handler
  const runDemoStep = (step: number) => {
    setDemoStep(step);
    if (step === 1) {
      setActiveTab('subscriptions');
    } else if (step === 2 || step === 3 || step === 4 || step === 5) {
      setActiveTab('event-stream');
      handleFireTestEvent('parcel.acquired');
      setActiveTab('delivery-logs');
    } else if (step === 6) {
      setActiveTab('event-stream');
      handleFireTestEvent('legal.case.registered');
      setActiveTab('dlq');
    } else if (step === 7) {
      setActiveTab('dlq');
      const dlqTarget = dlq[0];
      if (dlqTarget) handleRetryDlq(dlqTarget.id);
    } else if (step === 8) {
      setActiveTab('inbound');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Radio className="w-6 h-6 text-cyan-400 animate-pulse" />
            <h2 className="text-lg font-black text-white uppercase tracking-wider">
              WEBHOOK & EVENT-DRIVEN ARCHITECTURE COMMAND CENTER (/admin/webhooks)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            14 Domain Events Bus &bull; HMAC-SHA256 Signatures &bull; 5-Attempt Backoff Retries &bull; Dead Letter Queue (DLQ) &bull; 5 Internal Consumers
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setShowNewSubModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 text-white font-black text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Webhook Subscription</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Part J Interactive Demo Stepper Bar */}
      <div className="bg-slate-900 border border-amber-900/80 rounded-xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-800/40 pb-2 gap-2">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px] font-mono">
              PART J &bull; DEMO WORKFLOW STEPPER
            </span>
            <h3 className="text-xs font-bold text-white uppercase">8-Step Webhooks & Event Bus Walkthrough</h3>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold text-amber-400">Step {demoStep} of 8</span>
            <button
              disabled={demoStep === 8}
              onClick={() => runDemoStep(demoStep + 1)}
              className="px-3 py-1 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs rounded-lg shadow"
            >
              Next Step &rarr;
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 text-center text-[9px] font-mono font-bold">
          {[
            '1. Create Sub',
            '2. Fire Event',
            '3. HMAC Signature',
            '4. Webhook 200 OK',
            '5. Log Success',
            '6. Retry -> DLQ',
            '7. Manual DLQ Retry',
            '8. Inbound Gateway',
          ].map((st, i) => (
            <div
              key={i}
              onClick={() => runDemoStep(i + 1)}
              className={`p-1.5 rounded cursor-pointer border transition ${
                demoStep === i + 1
                  ? 'bg-amber-600 text-white border-amber-400 shadow scale-105 font-black'
                  : demoStep > i + 1
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              {st}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Sub-Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 text-xs font-bold font-mono overflow-x-auto">
        {[
          { id: 'subscriptions', label: `1. Subscriptions (${subscriptions.length} Active)` },
          { id: 'event-stream', label: `2. Live Event Bus Feed (${events.length} Fired)` },
          { id: 'delivery-logs', label: `3. Outbound Logs (/admin/webhooks/logs)` },
          { id: 'dlq', label: `4. Dead Letter Queue (${dlq.filter((d) => !d.resolved).length} Pending)` },
          { id: 'inbound', label: `5. Inbound Webhook Gateway (/api/webhooks/inbound)` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-cyan-600 text-white font-black shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: WEBHOOK SUBSCRIPTIONS (Part C) */}
      {activeTab === 'subscriptions' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  Configured Outbound Webhook Subscriptions (/admin/webhooks)
                </h3>
                <p className="text-xs text-slate-400">External government endpoints receiving signed event notifications</p>
              </div>

              <button
                onClick={() => setShowNewSubModal(true)}
                className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-lg shadow"
              >
                + Add Endpoint
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3 shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-cyan-400 font-bold text-xs">{sub.id}</span>
                        <h4 className="font-bold text-white text-sm">{sub.name}</h4>
                      </div>
                      <code className="text-xs text-amber-300 font-mono mt-0.5 block">{sub.url}</code>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        onClick={() => handleToggleSubActive(sub.id)}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded flex items-center gap-1 font-mono ${
                          sub.active
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-slate-800 text-slate-500 border border-slate-700'
                        }`}
                      >
                        {sub.active ? <ToggleRight className="w-4 h-4 text-emerald-400" /> : <ToggleLeft className="w-4 h-4" />}
                        <span>{sub.active ? 'ACTIVE' : 'INACTIVE'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 items-center">
                    <span className="text-[10px] text-slate-400 font-mono font-bold mr-1">Subscribed Events:</span>
                    {sub.eventTypes.map((evt) => (
                      <span key={evt} className="px-2 py-0.5 rounded bg-slate-900 text-indigo-300 font-mono text-[10px] border border-slate-800">
                        {evt}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-900">
                    <span>HMAC Secret: <code className="text-slate-300">{sub.secret}</code></span>
                    <span>Created by: <strong className="text-slate-300">{sub.createdBy}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: LIVE EVENT STREAM (Part A & B) */}
      {activeTab === 'event-stream' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Radio className="w-4 h-4 text-rose-400 animate-pulse" />
                  Live Event Bus Stream Feed (14 Domain Event Types Supported)
                </h3>
                <p className="text-xs text-slate-400">PostgreSQL LISTEN/NOTIFY event store & 5 internal event consumer pipeline</p>
              </div>

              {/* Quick Fire Test Event Buttons */}
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                <button
                  onClick={() => handleFireTestEvent('parcel.acquired')}
                  className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded shadow"
                >
                  + Fire parcel.acquired
                </button>
                <button
                  onClick={() => handleFireTestEvent('compensation.paid')}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded shadow"
                >
                  + Fire compensation.paid
                </button>
              </div>
            </div>

            {/* Events Stream Feed */}
            <div className="space-y-3">
              {events.map((evt) => {
                const cfg = EVENT_TYPES_CONFIG[evt.eventType];
                return (
                  <div key={evt.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2 font-mono text-xs shadow-md">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 bg-rose-950 text-rose-300 font-bold rounded border border-rose-800 text-[10px]">
                          {evt.eventType}
                        </span>
                        <span className="text-white font-bold">{evt.id}</span>
                        <span className="text-slate-400 text-[10px]">Entity: [{evt.entityType}: {evt.entityId}]</span>
                      </div>
                      <span className="text-[10px] text-slate-500">{evt.createdAt.replace('T', ' ').slice(0, 19)}</span>
                    </div>

                    <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[11px] text-slate-300">
                      <code>{JSON.stringify(evt.payload)}</code>
                    </div>

                    {/* Part H: 5 Internal Event Consumers Execution Badges */}
                    <div className="flex flex-wrap gap-2 text-[10px] pt-1 font-sans">
                      <span className="text-slate-400 font-mono font-bold">5 Internal Consumers Triggered:</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                        <Bell className="w-3 h-3 text-emerald-400" /> Notifications (SMS/WhatsApp)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-indigo-400" /> Audit Log (Hash Chain)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
                        <Activity className="w-3 h-3 text-amber-400" /> Risk Engine
                      </span>
                      <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 flex items-center gap-1">
                        <Database className="w-3 h-3 text-cyan-400" /> Cache Invalidated
                      </span>
                      <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 flex items-center gap-1">
                        <Search className="w-3 h-3 text-purple-400" /> Search Vector Updated
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: OUTBOUND DELIVERY LOGS (Part F) */}
      {activeTab === 'delivery-logs' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Send className="w-4 h-4 text-cyan-400" />
                  Webhook Outbound Delivery Audit Log (/admin/webhooks/logs)
                </h3>
                <p className="text-xs text-slate-400">Recorded HTTP delivery attempts, HMAC signatures, and response status codes</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950 font-mono text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Event & Delivery ID</th>
                    <th className="p-3">Target Endpoint URL</th>
                    <th className="p-3">HTTP Status</th>
                    <th className="p-3">Attempts</th>
                    <th className="p-3">Delivered At</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {deliveries.map((del) => (
                    <tr key={del.id} className="hover:bg-slate-900/50">
                      <td className="p-3">
                        <div className="font-bold text-amber-300">{del.eventId}</div>
                        <div className="text-[10px] text-slate-400 font-sans">{del.id}</div>
                      </td>

                      <td className="p-3 font-mono">
                        <div className="text-white text-xs line-clamp-1">{del.url}</div>
                      </td>

                      <td className="p-3 font-sans">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            del.responseStatus === 200
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-red-950 text-red-300 border border-red-800'
                          }`}
                        >
                          HTTP {del.responseStatus} {del.responseStatus === 200 ? 'OK' : 'ERROR'}
                        </span>
                      </td>

                      <td className="p-3 text-slate-300 font-bold">Attempt #{del.attemptNumber}</td>

                      <td className="p-3 text-[11px] text-slate-400">{del.deliveredAt.replace('T', ' ').slice(0, 19)}</td>

                      <td className="p-3 text-right">
                        <button
                          onClick={() => setInspectDelivery(del)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[10px] font-bold rounded border border-slate-700 font-sans"
                        >
                          Inspect Payload
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: DEAD LETTER QUEUE (Part E) */}
      {activeTab === 'dlq' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />
                  Dead Letter Queue (DLQ) & Manual Retry Manager
                </h3>
                <p className="text-xs text-slate-400">Failed deliveries transferred to DLQ after 5 backoff retries (0m, 1m, 5m, 30m, 2h)</p>
              </div>
              <span className="px-2.5 py-0.5 bg-red-950 text-red-300 font-mono text-[10px] font-bold border border-red-800 rounded">
                5 FAILURES THRESHOLD
              </span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              {dlq.map((item) => (
                <div
                  key={item.id}
                  className={`bg-slate-950 p-4 rounded-xl border space-y-2 shadow-md ${
                    item.resolved ? 'border-emerald-800/80 bg-emerald-950/10' : 'border-red-800/80 bg-red-950/10'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-amber-300 font-bold px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
                        DLQ ID: {item.id} &bull; Event: {item.eventId}
                      </span>
                      <div className="text-red-300 font-bold text-xs mt-1">{item.lastError}</div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.resolved
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-red-950 text-red-300 border border-red-800'
                      }`}
                    >
                      {item.resolved ? 'RESOLVED' : 'FAILED IN DLQ'}
                    </span>
                  </div>

                  <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[11px] text-slate-300">
                    <code>{JSON.stringify(item.payload)}</code>
                  </div>

                  {!item.resolved && (
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleRetryDlq(item.id)}
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 font-sans"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Manual Retry Now &rarr;
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: INBOUND WEBHOOK GATEWAY (Part G) */}
      {activeTab === 'inbound' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Simulator Form */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4 font-sans text-xs">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" /> Inbound Webhook Gateway Simulator (/api/webhooks/inbound)
              </h3>
              <p className="text-xs text-slate-400">Simulate external callbacks from Treasury or High Court</p>
            </div>

            <form onSubmit={handleSimulateInboundSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Source System Name</label>
                <input
                  type="text"
                  value={inboundSource}
                  onChange={(e) => setInboundSource(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-bold text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Inbound Event Type</label>
                <select
                  value={inboundType}
                  onChange={(e) => setInboundType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-bold text-sm"
                >
                  <option value="payment.confirmed">State Treasury: payment.confirmed</option>
                  <option value="stay.issued">High Court: stay.issued</option>
                  <option value="gazette.published">State Press: gazette.published</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Disbursement Amount (INR)</label>
                <input
                  type="number"
                  value={inboundAmount}
                  onChange={(e) => setInboundAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center space-x-1.5"
              >
                <Send className="w-4 h-4" />
                <span>Simulate Inbound POST Request & Process Callback</span>
              </button>
            </form>
          </div>

          {/* Inbound Logs List */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-white uppercase border-b border-slate-800 pb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Inbound Received Callback Log (/api/webhooks/inbound)
            </h3>

            <div className="space-y-3 font-mono text-xs">
              {inboundLogs.map((log) => (
                <div key={log.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 font-bold rounded border border-emerald-800 text-[10px]">
                        {log.status}
                      </span>
                      <span className="text-white font-bold">{log.sourceSystem}</span>
                      <span className="text-amber-300">[{log.eventType}]</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{log.receivedAt.replace('T', ' ').slice(0, 19)}</span>
                  </div>

                  <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[11px] text-slate-300">
                    <code>{JSON.stringify(log.payload)}</code>
                  </div>
                  <div className="text-[10px] text-slate-400">Verified Signature: <code className="text-cyan-300">{log.signature}</code></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal to Create New Webhook Subscription */}
      {showNewSubModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl font-sans">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-black text-white uppercase flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-400" /> Create Webhook Subscription
              </h3>
              <button onClick={() => setShowNewSubModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubscriptionSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Target Endpoint Name</label>
                <input
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="e.g. State Public Land Portal Webhook"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Target POST URL Endpoint</label>
                <input
                  type="url"
                  value={subUrl}
                  onChange={(e) => setSubUrl(e.target.value)}
                  placeholder="https://state-portal.ap.gov.in/webhooks/land-acquisition"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-amber-300 font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">HMAC-SHA256 Secret Key</label>
                <input
                  type="text"
                  value={subSecret}
                  onChange={(e) => setSubSecret(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-cyan-300 font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Subscribed Event Types (Multi-Select)</label>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-3 rounded-xl border border-slate-800 max-h-40 overflow-y-auto font-mono text-[10px]">
                  {(Object.keys(EVENT_TYPES_CONFIG) as StandardEventType[]).map((evt) => {
                    const isSelected = selectedEventTypes.includes(evt);
                    return (
                      <label
                        key={evt}
                        onClick={() => toggleEventTypeSelection(evt)}
                        className={`p-1.5 rounded cursor-pointer border flex items-center space-x-1.5 ${
                          isSelected
                            ? 'bg-cyan-950 border-cyan-700 text-cyan-200'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <input type="checkbox" checked={isSelected} onChange={() => {}} className="rounded text-cyan-500" />
                        <span className="truncate">{evt}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewSubModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg shadow"
                >
                  Save & Activate Webhook
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Delivery Drawer Modal */}
      {inspectDelivery && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl font-mono text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase">Inspect Webhook Delivery: {inspectDelivery.id}</h3>
              <button onClick={() => setInspectDelivery(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-slate-400 text-[10px] uppercase block">Request URL:</span>
                <code className="text-amber-300 font-bold text-xs">{inspectDelivery.url}</code>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase block">Signed POST Payload (HMAC-SHA256):</span>
                <pre className="bg-slate-950 p-3 rounded border border-slate-800 text-emerald-300 text-[11px] overflow-x-auto">
                  {JSON.stringify(inspectDelivery.payload, null, 2)}
                </pre>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase block">Response Status & Body:</span>
                <div className="bg-slate-950 p-3 rounded border border-slate-800 space-y-1">
                  <div className="font-bold text-cyan-300">HTTP Status: {inspectDelivery.responseStatus}</div>
                  <div className="text-slate-300">{inspectDelivery.responseBody}</div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setInspectDelivery(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg font-sans"
              >
                Close Inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
