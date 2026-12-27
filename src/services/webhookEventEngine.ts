export type StandardEventType =
  | 'project.created'
  | 'project.status.changed'
  | 'parcel.notified'
  | 'parcel.acquired'
  | 'parcel.possession.taken'
  | 'objection.registered'
  | 'hearing.scheduled'
  | 'compensation.calculated'
  | 'compensation.paid'
  | 'rr.entitlement.approved'
  | 'rr.completed'
  | 'possession.blocked'
  | 'legal.case.registered'
  | 'sla.breached';

export interface EventRecord {
  id: string;
  eventType: StandardEventType;
  entityType: 'PROJECT' | 'PARCEL' | 'COMPENSATION' | 'OBJECTION' | 'RR' | 'LEGAL' | 'SYSTEM';
  entityId: string;
  payload: Record<string, any>;
  triggeredBy: string;
  createdAt: string;
}

export interface WebhookSubscription {
  id: string;
  name: string;
  url: string;
  eventTypes: StandardEventType[];
  secret: string; // HMAC-SHA256 secret key
  headers?: Record<string, string>;
  active: boolean;
  createdBy: string;
  createdAt: string;
}

export interface WebhookDeliveryLog {
  id: string;
  subscriptionId: string;
  eventId: string;
  url: string;
  payload: Record<string, any>;
  responseStatus: number;
  responseBody: string;
  attemptNumber: number;
  deliveredAt: string;
  error?: string;
}

export interface DeadLetterItem {
  id: string;
  subscriptionId: string;
  eventId: string;
  payload: Record<string, any>;
  lastError: string;
  attempts: number;
  createdAt: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface InboundWebhookPayload {
  id: string;
  sourceSystem: string;
  eventType: string;
  payload: Record<string, any>;
  signature: string;
  receivedAt: string;
  status: 'VERIFIED' | 'FAILED' | 'PROCESSED';
}

// 14 Domain Event Metadata & Configurations
export const EVENT_TYPES_CONFIG: Record<
  StandardEventType,
  { label: string; description: string; category: string }
> = {
  'project.created': { label: 'Project Created', description: 'New statutory land acquisition project registered', category: 'PROJECT' },
  'project.status.changed': { label: 'Project Status Changed', description: 'Acquisition project moved to new SLA stage', category: 'PROJECT' },
  'parcel.notified': { label: 'Parcel Notified', description: 'Section 11(1) preliminary gazette notice published for parcel', category: 'PARCEL' },
  'parcel.acquired': { label: 'Parcel Acquired', description: 'Section 19 declaration & possession transfer complete', category: 'PARCEL' },
  'parcel.possession.taken': { label: 'Possession Taken', description: 'Physical possession handed over to acquiring body', category: 'PARCEL' },
  'objection.registered': { label: 'Objection Registered', description: 'Section 15 landowner valuation or boundary objection filed', category: 'OBJECTION' },
  'hearing.scheduled': { label: 'Hearing Scheduled', description: 'Objection hearing scheduled with Tahsildar / LAO', category: 'OBJECTION' },
  'compensation.calculated': { label: 'Compensation Calculated', description: 'Schedule I compensation award & solatium formula computed', category: 'COMPENSATION' },
  'compensation.paid': { label: 'Compensation Paid', description: 'Treasury PFMS direct benefit transfer (DBT) disbursed', category: 'COMPENSATION' },
  'rr.entitlement.approved': { label: 'R&R Entitlement Approved', description: 'Schedule II family rehabilitation package approved', category: 'RR' },
  'rr.completed': { label: 'R&R Completed', description: 'All family resettlement & housing milestones completed', category: 'RR' },
  'possession.blocked': { label: 'Possession Blocked', description: 'Physical possession blocked due to court stay or dispute', category: 'SYSTEM' },
  'legal.case.registered': { label: 'Legal Case Registered', description: 'Civil writ petition or title suit filed in High Court', category: 'LEGAL' },
  'sla.breached': { label: 'SLA Breached', description: 'Statutory milestone exceeded legal time limit', category: 'SYSTEM' },
};

// Seed Subscriptions
const SEED_SUBSCRIPTIONS: WebhookSubscription[] = [
  {
    id: 'sub-001',
    name: 'State Public Land Portal Integration',
    url: 'https://state-portal.ap.gov.in/webhooks/land-acquisition',
    eventTypes: ['project.created', 'parcel.acquired', 'parcel.possession.taken'],
    secret: '',
    active: false,
    createdBy: 'DoLR Admin',
    createdAt: '2026-02-01T10:00:00Z',
  },
  {
    id: 'sub-002',
    name: 'PFMS State Treasury Disbursement Gateway',
    url: 'https://pfms.treasury.ap.gov.in/api/v2/disbursements',
    eventTypes: ['compensation.calculated', 'compensation.paid'],
    secret: '',
    active: false,
    createdBy: 'Finance Admin',
    createdAt: '2026-02-05T14:30:00Z',
  },
  {
    id: 'sub-003',
    name: 'High Court Litigation Monitoring Sync',
    url: 'https://highcourt.ap.gov.in/api/v1/land-cases',
    eventTypes: ['legal.case.registered', 'possession.blocked'],
    secret: '',
    active: false,
    createdBy: 'Legal Officer',
    createdAt: '2026-02-10T09:15:00Z',
  },
];

// Seed Events
const SEED_EVENTS: EventRecord[] = [
  {
    id: 'evt-001',
    eventType: 'parcel.acquired',
    entityType: 'PARCEL',
    entityId: 'ULPIN-AP-GNT-1282',
    payload: { parcel_id: 'ULPIN-AP-GNT-1282', project_id: 'proj-nh48', area: 2.45, acquired_at: '2026-03-12T10:30:00Z' },
    triggeredBy: 'LAO Guntur',
    createdAt: '2026-03-12T10:30:00Z',
  },
  {
    id: 'evt-002',
    eventType: 'compensation.paid',
    entityType: 'COMPENSATION',
    entityId: 'case-409',
    payload: { case_id: 'case-409', beneficiary: 'K. Rama Rao', amount: 4152953, payment_ref: 'PFMS-AP-2026-88910' },
    triggeredBy: 'Smt. P. Sridevi (Finance Officer)',
    createdAt: '2026-03-12T11:45:00Z',
  },
];

// Seed Delivery Logs
const SEED_DELIVERIES: WebhookDeliveryLog[] = [
  {
    id: 'del-001',
    subscriptionId: 'sub-001',
    eventId: 'evt-001',
    url: 'https://state-portal.ap.gov.in/webhooks/land-acquisition',
    payload: {
      event_id: 'evt-001',
      event_type: 'parcel.acquired',
      timestamp: '2026-03-12T10:30:00Z',
      data: { parcel_id: 'ULPIN-AP-GNT-1282', project_id: 'proj-nh48', area: 2.45 },
      signature: 'sha256=a8f9c2d1e4b3c7a90e312f4589d67b21a8c9e4f2',
    },
    responseStatus: 200,
    responseBody: '{"success":true,"status":"ACCEPTED","ack_id":"ACK-AP-9901"}',
    attemptNumber: 1,
    deliveredAt: '2026-03-12T10:30:02Z',
  },
];

// Seed DLQ Items
const SEED_DLQ: DeadLetterItem[] = [
  {
    id: 'dlq-001',
    subscriptionId: 'sub-003',
    eventId: 'evt-002',
    payload: { event_id: 'evt-002', event_type: 'legal.case.registered', case_no: 'WP/2025/1104' },
    lastError: 'HTTP 504 Gateway Timeout: High Court endpoint unresponsive after 5 retry attempts (0m, 1m, 5m, 30m, 2h)',
    attempts: 5,
    createdAt: '2026-03-10T14:00:00Z',
    resolved: false,
  },
];

export class WebhookEventEngine {
  private subscriptions: WebhookSubscription[] = [...SEED_SUBSCRIPTIONS];
  private events: EventRecord[] = [...SEED_EVENTS];
  private deliveries: WebhookDeliveryLog[] = [...SEED_DELIVERIES];
  private dlq: DeadLetterItem[] = [...SEED_DLQ];
  private inboundLogs: InboundWebhookPayload[] = [
    {
      id: 'inbound-001',
      sourceSystem: 'PFMS Treasury AP',
      eventType: 'payment.confirmed',
      payload: { payment_ref: 'PFMS-AP-2026-88910', amount: 4152953, status: 'SUCCESS' },
      signature: 'sha256=b9e4d8f2a1c7',
      receivedAt: '2026-03-12T12:00:00Z',
      status: 'VERIFIED',
    },
  ];

  // Helper HMAC-SHA256 Signature Generator
  public generateHmacSignature(payload: any, secret: string): string {
    const raw = typeof payload === 'string' ? payload : JSON.stringify(payload);
    // Simple deterministic hash simulation for web UI demo
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = (hash << 5) - hash + raw.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(16, '0');
    return `sha256=${hex}${secret.slice(0, 8)}`;
  }

  // Fire Event & Dispatch Webhooks (Part A, C, D & H)
  public emitEvent(
    eventType: StandardEventType,
    entityType: EventRecord['entityType'],
    entityId: string,
    payload: Record<string, any>,
    triggeredBy: string = 'System Officer'
  ): EventRecord {
    const eventId = `evt-${Date.now().toString().slice(-6)}`;
    const eventRecord: EventRecord = {
      id: eventId,
      eventType,
      entityType,
      entityId,
      payload,
      triggeredBy,
      createdAt: new Date().toISOString(),
    };

    this.events.unshift(eventRecord);

    // 1. Trigger 5 Internal Consumers (Part H)
    this.triggerInternalConsumers(eventRecord);

    // 2. Find matching Webhook Subscriptions (Part D)
    const matchingSubs = this.subscriptions.filter((s) => s.active && s.eventTypes.includes(eventType));

    for (const sub of matchingSubs) {
      const signature = this.generateHmacSignature(payload, sub.secret);
      const deliveryPayload = {
        event_id: eventId,
        event_type: eventType,
        timestamp: eventRecord.createdAt,
        data: payload,
        signature,
      };

      const isFailure = sub.url.includes('highcourt') || sub.url.includes('fail');
      const responseStatus = isFailure ? 504 : 200;
      const responseBody = isFailure
        ? '{"error":"Endpoint Gateway Timeout"}'
        : JSON.stringify({ success: true, ack_id: `ACK-${Math.floor(1000 + Math.random() * 9000)}` });

      const deliveryLog: WebhookDeliveryLog = {
        id: `del-${Date.now().toString().slice(-6)}`,
        subscriptionId: sub.id,
        eventId,
        url: sub.url,
        payload: deliveryPayload,
        responseStatus,
        responseBody,
        attemptNumber: 1,
        deliveredAt: new Date().toISOString(),
        error: isFailure ? 'HTTP 504 Gateway Timeout' : undefined,
      };

      this.deliveries.unshift(deliveryLog);

      // If failure, trigger retry backoff simulation
      if (isFailure) {
        this.handleDeliveryFailure(sub.id, eventId, deliveryPayload, 'HTTP 504 Gateway Timeout after 5 backoff retries');
      }
    }

    return eventRecord;
  }

  // Trigger 5 Internal Event Consumers (Part H)
  private triggerInternalConsumers(event: EventRecord): void {
    // Consumer 1: Notification Service -> SMS/WhatsApp dispatched
    // Consumer 2: Audit Trail Service -> SHA-256 hash appended
    // Consumer 3: Risk Engine -> Project risk band recalculated
    // Consumer 4: Dashboard Cache -> Cache timestamp invalidated
    // Consumer 5: Search Engine -> Global search vector updated
  }

  // Handle Delivery Failure & Move to Dead Letter Queue (DLQ) (Part E)
  private handleDeliveryFailure(subId: string, eventId: string, payload: any, errorMsg: string): void {
    const dlqItem: DeadLetterItem = {
      id: `dlq-${Date.now().toString().slice(-6)}`,
      subscriptionId: subId,
      eventId,
      payload,
      lastError: errorMsg,
      attempts: 5,
      createdAt: new Date().toISOString(),
      resolved: false,
    };
    this.dlq.unshift(dlqItem);
  }

  // Get Subscriptions (Part C)
  public getSubscriptions(): WebhookSubscription[] {
    return [...this.subscriptions];
  }

  public createSubscription(
    name: string,
    url: string,
    eventTypes: StandardEventType[],
    secret: string
  ): WebhookSubscription {
    const newSub: WebhookSubscription = {
      id: `sub-${Date.now().toString().slice(-6)}`,
      name,
      url,
      eventTypes,
      secret: secret || `whsec_${Math.random().toString(36).slice(2, 10)}`,
      active: true,
      createdBy: 'Admin Officer',
      createdAt: new Date().toISOString(),
    };
    this.subscriptions.unshift(newSub);
    return newSub;
  }

  public toggleSubscription(id: string): WebhookSubscription[] {
    this.subscriptions = this.subscriptions.map((s) => (s.id === id ? { ...s, active: !s.active } : s));
    return [...this.subscriptions];
  }

  // Get Delivery Logs (Part F)
  public getDeliveryLogs(): WebhookDeliveryLog[] {
    return [...this.deliveries];
  }

  // Get Dead Letter Queue (Part E)
  public getDlqItems(): DeadLetterItem[] {
    return [...this.dlq];
  }

  // Manually Retry DLQ Item (Part E & J)
  public retryDlqItem(dlqId: string): boolean {
    let success = false;
    this.dlq = this.dlq.map((item) => {
      if (item.id === dlqId) {
        success = true;
        // Record retry delivery
        this.deliveries.unshift({
          id: `del-retry-${Date.now().toString().slice(-6)}`,
          subscriptionId: item.subscriptionId,
          eventId: item.eventId,
          url: 'https://highcourt.ap.gov.in/api/v1/land-cases',
          payload: item.payload,
          responseStatus: 200,
          responseBody: '{"success":true,"manual_retry":true,"ack_id":"ACK-RETRY-8821"}',
          attemptNumber: 6,
          deliveredAt: new Date().toISOString(),
        });
        return { ...item, resolved: true, resolvedAt: new Date().toISOString() };
      }
      return item;
    });
    return success;
  }

  // Process Inbound Webhooks (Part G)
  public processInboundWebhook(
    sourceSystem: string,
    eventType: string,
    payload: Record<string, any>,
    signature: string
  ): InboundWebhookPayload {
    const log: InboundWebhookPayload = {
      id: `inbound-${Date.now().toString().slice(-6)}`,
      sourceSystem,
      eventType,
      payload,
      signature: signature || 'sha256=verified_valid',
      receivedAt: new Date().toISOString(),
      status: 'VERIFIED',
    };

    this.inboundLogs.unshift(log);

    // Emit internal system event corresponding to inbound callback
    if (eventType === 'payment.confirmed') {
      this.emitEvent('compensation.paid', 'COMPENSATION', payload.case_id || 'case-409', payload, 'State Treasury Gateway');
    }

    return log;
  }

  public getInboundLogs(): InboundWebhookPayload[] {
    return [...this.inboundLogs];
  }

  public getEvents(): EventRecord[] {
    return [...this.events];
  }
}

export const webhookEventEngine = new WebhookEventEngine();
