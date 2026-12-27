/**
 * alertNotificationService.ts
 * ===========================
 * Automated SLA Breach Detection + Escalation Notification Engine
 * SIH 26016 Requirement: Automated alerts for SLA breach, escalation routing, and critical events
 */

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
export type AlertCategory =
  | 'SLA_BREACH'
  | 'SLA_WARNING'
  | 'COURT_INJUNCTION'
  | 'AWARD_OVERDUE'
  | 'COMPENSATION_PENDING'
  | 'DOCUMENT_CONFLICT'
  | 'TITLE_DISPUTE'
  | 'POSSESSION_BLOCKED'
  | 'BUDGET_THRESHOLD'
  | 'RISK_ESCALATION'
  | 'WORKFLOW_STALLED'
  | 'OCR_FAILURE'
  | 'FIELD_VERIFICATION';

export type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'ESCALATED';

export type EscalationLevel = 1 | 2 | 3 | 4; // 1=Officer, 2=DC, 3=Commissioner, 4=Secretary

export interface WorkflowAlert {
  id: string;
  projectId: string;
  projectName: string;
  state: string;
  district: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  description: string;
  affectedCount?: number;
  affectedUnit?: string;
  createdAt: string;
  slaDeadline?: string;
  slaDaysOverdue?: number;
  escalationLevel: EscalationLevel;
  escalationTarget: string;
  status: AlertStatus;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  actionRecommended: string;
  autoEscalateAfterDays: number;
  linkedWorkflowStage?: string;
  linkedParcelIds?: string[];
  notificationChannels: ('DASHBOARD' | 'EMAIL' | 'SMS' | 'WHATSAPP')[];
}

export interface EscalationRule {
  category: AlertCategory;
  level1Target: string;  // Assigned Officer
  level2Target: string;  // District Collector
  level3Target: string;  // Revenue Commissioner
  level4Target: string;  // Principal Secretary
  escalateAfterDays: number;
  autoClose: boolean;
}

const ESCALATION_RULES: EscalationRule[] = [
  {
    category: 'SLA_BREACH',
    level1Target: 'Land Acquisition Officer',
    level2Target: 'District Collector',
    level3Target: 'Revenue Commissioner',
    level4Target: 'Principal Secretary (Revenue)',
    escalateAfterDays: 3,
    autoClose: false,
  },
  {
    category: 'AWARD_OVERDUE',
    level1Target: 'Special Collector',
    level2Target: 'District Collector',
    level3Target: 'Revenue Commissioner',
    level4Target: 'Chief Secretary',
    escalateAfterDays: 7,
    autoClose: false,
  },
  {
    category: 'COURT_INJUNCTION',
    level1Target: 'Legal Cell (State)',
    level2Target: 'District Collector',
    level3Target: 'Advocate General Office',
    level4Target: 'Chief Secretary',
    escalateAfterDays: 1,
    autoClose: false,
  },
  {
    category: 'COMPENSATION_PENDING',
    level1Target: 'Disbursement Officer',
    level2Target: 'District Collector',
    level3Target: 'Finance Controller',
    level4Target: 'Secretary Finance',
    escalateAfterDays: 5,
    autoClose: true,
  },
  {
    category: 'TITLE_DISPUTE',
    level1Target: 'Revenue Officer',
    level2Target: 'District Collector',
    level3Target: 'Revenue Commissioner',
    level4Target: 'Principal Secretary (Revenue)',
    escalateAfterDays: 14,
    autoClose: false,
  },
  {
    category: 'RISK_ESCALATION',
    level1Target: 'Land Acquisition Officer',
    level2Target: 'District Collector',
    level3Target: 'Revenue Commissioner',
    level4Target: 'Secretary Infrastructure',
    escalateAfterDays: 2,
    autoClose: false,
  },
];

// Seeded Alert Data — reflecting real government land acquisition pain points
const SEEDED_ALERTS: WorkflowAlert[] = [
  {
    id: 'ALT-001',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    category: 'AWARD_OVERDUE',
    severity: 'CRITICAL',
    title: 'Award Declaration OVERDUE — 18 Parcels Pending',
    description:
      '18 title-disputed parcels in Guntur Sector are 14 days past the Section 20F Award deadline. Imminent court contempt risk if unresolved.',
    affectedCount: 18,
    affectedUnit: 'parcels',
    createdAt: '2026-09-01T09:00:00Z',
    slaDeadline: '2026-08-25T23:59:00Z',
    slaDaysOverdue: 14,
    escalationLevel: 3,
    escalationTarget: 'Revenue Commissioner (Andhra Pradesh)',
    status: 'ACTIVE',
    actionRecommended:
      'Issue emergency Award Order for 18 contested parcels under Section 20F. Coordinate with Guntur District Tribunal.',
    autoEscalateAfterDays: 1,
    linkedWorkflowStage: 'AWARD',
    linkedParcelIds: ['p-10293', 'p-10294', 'p-10295'],
    notificationChannels: ['DASHBOARD', 'EMAIL', 'SMS'],
  },
  {
    id: 'ALT-002',
    projectId: 'proj-004',
    projectName: 'Bhogapuram International Airport Phase I',
    state: 'Andhra Pradesh',
    district: 'Vizianagaram',
    category: 'COURT_INJUNCTION',
    severity: 'CRITICAL',
    title: 'High Court Stay Injunction — 12 Parcels Frozen',
    description:
      'AP High Court has issued an ad-interim stay on possession of 12 parcels due to inadequate notice service under Section 19. Acquisition stalled.',
    affectedCount: 12,
    affectedUnit: 'parcels',
    createdAt: '2026-09-03T14:30:00Z',
    slaDeadline: '2026-09-04T23:59:00Z',
    slaDaysOverdue: 5,
    escalationLevel: 4,
    escalationTarget: 'Chief Secretary (Andhra Pradesh)',
    status: 'ACKNOWLEDGED',
    acknowledgedBy: 'Commissioner, Revenue Department',
    acknowledgedAt: '2026-09-04T11:00:00Z',
    actionRecommended:
      'File counter-affidavit within 7 days. Re-issue Section 19 notices with proper service proof via Aadhaar-verified delivery.',
    autoEscalateAfterDays: 1,
    linkedWorkflowStage: 'POSSESSION',
    notificationChannels: ['DASHBOARD', 'EMAIL'],
  },
  {
    id: 'ALT-003',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    category: 'COMPENSATION_PENDING',
    severity: 'HIGH',
    title: 'DBT Credit Failure — 47 Families Awaiting Payment',
    description:
      '47 family compensation disbursements failed PFMS validation due to incorrect Aadhaar-linked bank accounts. RTGS reversals pending for ₹3.2 Cr.',
    affectedCount: 47,
    affectedUnit: 'families',
    createdAt: '2026-09-05T08:00:00Z',
    slaDeadline: '2026-09-10T23:59:00Z',
    slaDaysOverdue: 0,
    escalationLevel: 2,
    escalationTarget: 'District Collector (Guntur)',
    status: 'ACTIVE',
    actionRecommended:
      'Re-verify Aadhaar-bank linkage for all 47 beneficiaries via e-KYC. Retry PFMS DBT after correction.',
    autoEscalateAfterDays: 5,
    linkedWorkflowStage: 'COMPENSATION',
    notificationChannels: ['DASHBOARD', 'EMAIL', 'SMS', 'WHATSAPP'],
  },
  {
    id: 'ALT-004',
    projectId: 'proj-003',
    projectName: 'Polavaram Irrigation Phase IV',
    state: 'Andhra Pradesh',
    district: 'West Godavari',
    category: 'SLA_BREACH',
    severity: 'HIGH',
    title: 'Social Impact Assessment SLA BREACHED — 22 Days Overdue',
    description:
      'SIA study for Phase IV acquisition (288 families, 6 villages) has exceeded the statutory 180-day SIA window by 22 days.',
    affectedCount: 288,
    affectedUnit: 'families',
    createdAt: '2026-08-18T00:00:00Z',
    slaDeadline: '2026-08-17T23:59:00Z',
    slaDaysOverdue: 22,
    escalationLevel: 3,
    escalationTarget: 'Revenue Commissioner',
    status: 'ESCALATED',
    actionRecommended:
      'File SIA extension application with Ministry within 48 hours. Expedite expert group review.',
    autoEscalateAfterDays: 3,
    linkedWorkflowStage: 'SIA',
    notificationChannels: ['DASHBOARD', 'EMAIL'],
  },
  {
    id: 'ALT-005',
    projectId: 'proj-002',
    projectName: 'Chennai-Bengaluru Expressway Section B',
    state: 'Tamil Nadu',
    district: 'Vellore',
    category: 'TITLE_DISPUTE',
    severity: 'MEDIUM',
    title: 'Title Partition Dispute — 8 Parcels Under Adjudication',
    description:
      '8 parcels with inherited ownership disputes pending in Vellore Revenue Court. Acquisition blocked at Section 20A Notification stage.',
    affectedCount: 8,
    affectedUnit: 'parcels',
    createdAt: '2026-09-02T10:00:00Z',
    escalationLevel: 2,
    escalationTarget: 'District Collector (Vellore)',
    status: 'ACTIVE',
    actionRecommended:
      'Expedite revenue court adjudication via Section 31 fast-track provision. Deposit compensation in court trust.',
    autoEscalateAfterDays: 14,
    linkedWorkflowStage: 'NOTIFICATION',
    notificationChannels: ['DASHBOARD', 'EMAIL'],
  },
  {
    id: 'ALT-006',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    category: 'RISK_ESCALATION',
    severity: 'HIGH',
    title: 'AI Risk Score ELEVATED to CRITICAL — 91/100',
    description:
      'AI Risk Engine flagged NH-48 Guntur Sector as CRITICAL (score: 91/100) based on 4 AWARD delays, 18 title disputes, and 2 court stays. Immediate executive review required.',
    createdAt: '2026-09-07T06:00:00Z',
    escalationLevel: 3,
    escalationTarget: 'Revenue Commissioner (AP)',
    status: 'ACTIVE',
    actionRecommended:
      'Open Executive Action Center → Run What-If Recovery Simulator → Authorize Emergency Fast-Track Protocol.',
    autoEscalateAfterDays: 2,
    notificationChannels: ['DASHBOARD', 'SMS'],
  },
  {
    id: 'ALT-007',
    projectId: 'proj-005',
    projectName: 'Delhi-Mumbai Industrial Corridor (Rajasthan Segment)',
    state: 'Rajasthan',
    district: 'Alwar',
    category: 'POSSESSION_BLOCKED',
    severity: 'MEDIUM',
    title: 'Physical Possession Blocked — Farmer Protest at 3 Sites',
    description:
      'Farmer groups blocking entry to 3 village sites in Alwar district. Police lathi-charge incident reported. Physical possession of 224 acres halted.',
    affectedCount: 224,
    affectedUnit: 'acres',
    createdAt: '2026-09-06T14:00:00Z',
    escalationLevel: 2,
    escalationTarget: 'District Collector (Alwar)',
    status: 'ACTIVE',
    actionRecommended:
      'Initiate LARR Gram Sabha dialogue session. Deploy State Land Acquisition Ombudsman for mediation.',
    autoEscalateAfterDays: 3,
    linkedWorkflowStage: 'POSSESSION',
    notificationChannels: ['DASHBOARD', 'EMAIL', 'SMS'],
  },
  {
    id: 'ALT-008',
    projectId: 'proj-nh48',
    projectName: 'NH-48 Corridor Expansion (Guntur Sector)',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    category: 'SLA_WARNING',
    severity: 'LOW',
    title: 'Award Order SLA Warning — 2 Days Remaining',
    description:
      'Section 20F Award Order for NH-48 Guntur (Survey 128/2) is due in 2 days. 3 documents still pending officer sign-off.',
    createdAt: '2026-09-07T07:00:00Z',
    slaDeadline: '2026-09-09T23:59:00Z',
    slaDaysOverdue: 0,
    escalationLevel: 1,
    escalationTarget: 'Land Acquisition Officer (Guntur)',
    status: 'ACTIVE',
    actionRecommended: 'Complete pending document sign-off and file Award Order within 48 hours.',
    autoEscalateAfterDays: 2,
    linkedWorkflowStage: 'AWARD',
    notificationChannels: ['DASHBOARD', 'EMAIL'],
  },
];

// ─── Service ──────────────────────────────────────────────────────────────────

class AlertNotificationService {
  private alerts: WorkflowAlert[] = [...SEEDED_ALERTS];

  getAllAlerts(): WorkflowAlert[] {
    return [...this.alerts].sort((a, b) => {
      const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, INFO: 4 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }

  getActiveAlerts(): WorkflowAlert[] {
    return this.getAllAlerts().filter((a) => a.status === 'ACTIVE' || a.status === 'ESCALATED');
  }

  getAlertsByProject(projectId: string): WorkflowAlert[] {
    return this.getAllAlerts().filter((a) => a.projectId === projectId);
  }

  getAlertsByCategory(category: AlertCategory): WorkflowAlert[] {
    return this.getAllAlerts().filter((a) => a.category === category);
  }

  getCriticalCount(): number {
    return this.getActiveAlerts().filter((a) => a.severity === 'CRITICAL').length;
  }

  getAlertById(id: string): WorkflowAlert | undefined {
    return this.alerts.find((a) => a.id === id);
  }

  acknowledgeAlert(id: string, officerName: string): boolean {
    const alert = this.alerts.find((a) => a.id === id);
    if (!alert || alert.status === 'RESOLVED') return false;
    alert.status = 'ACKNOWLEDGED';
    alert.acknowledgedBy = officerName;
    alert.acknowledgedAt = new Date().toISOString();
    return true;
  }

  resolveAlert(id: string): boolean {
    const alert = this.alerts.find((a) => a.id === id);
    if (!alert) return false;
    alert.status = 'RESOLVED';
    alert.resolvedAt = new Date().toISOString();
    return true;
  }

  escalateAlert(id: string): boolean {
    const alert = this.alerts.find((a) => a.id === id);
    if (!alert || alert.status === 'RESOLVED') return false;
    alert.status = 'ESCALATED';
    const nextLevel = Math.min(alert.escalationLevel + 1, 4) as EscalationLevel;
    alert.escalationLevel = nextLevel;
    const rule = ESCALATION_RULES.find((r) => r.category === alert.category);
    if (rule) {
      const targets = [rule.level1Target, rule.level2Target, rule.level3Target, rule.level4Target];
      alert.escalationTarget = targets[nextLevel - 1];
    }
    return true;
  }

  getEscalationRules(): EscalationRule[] {
    return ESCALATION_RULES;
  }

  getSeverityColor(severity: AlertSeverity): string {
    switch (severity) {
      case 'CRITICAL': return 'red';
      case 'HIGH': return 'amber';
      case 'MEDIUM': return 'yellow';
      case 'LOW': return 'blue';
      default: return 'slate';
    }
  }

  getCategoryLabel(category: AlertCategory): string {
    const labels: Record<AlertCategory, string> = {
      SLA_BREACH: 'SLA Breach',
      SLA_WARNING: 'SLA Warning',
      COURT_INJUNCTION: 'Court Injunction',
      AWARD_OVERDUE: 'Award Overdue',
      COMPENSATION_PENDING: 'Compensation Pending',
      DOCUMENT_CONFLICT: 'Document Conflict',
      TITLE_DISPUTE: 'Title Dispute',
      POSSESSION_BLOCKED: 'Possession Blocked',
      BUDGET_THRESHOLD: 'Budget Alert',
      RISK_ESCALATION: 'Risk Escalation',
      WORKFLOW_STALLED: 'Workflow Stalled',
      OCR_FAILURE: 'OCR Failure',
      FIELD_VERIFICATION: 'Field Verification',
    };
    return labels[category] || category;
  }

  createAlert(params: {
    type: string;
    title: string;
    message: string;
    severity: AlertSeverity;
    entityId: string;
    entityType: string;
  }): WorkflowAlert {
    const alert: WorkflowAlert = {
      id: `ALT-${Date.now()}`,
      projectId: 'proj-nh48',
      projectName: 'NH-48 Corridor Expansion',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      category: 'SLA_BREACH',
      severity: params.severity,
      title: params.title,
      description: params.message,
      createdAt: new Date().toISOString(),
      escalationLevel: 2,
      escalationTarget: 'District Collector',
      status: 'ACTIVE',
      actionRecommended: 'Review statutory timeline and resolve breach immediately.',
      autoEscalateAfterDays: 3,
      notificationChannels: ['DASHBOARD', 'EMAIL', 'SMS'],
    };
    this.alerts.unshift(alert);
    return alert;
  }
}

export const alertNotificationService = new AlertNotificationService();
export default alertNotificationService;
