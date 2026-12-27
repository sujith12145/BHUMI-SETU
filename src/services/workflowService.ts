import { UserRole } from '../types';

export type StageCode =
  | 'PROPOSAL'
  | 'SCRUTINY'
  | 'LAND_IDENTIFICATION'
  | 'LAND_VERIFICATION'
  | 'GIS_VALIDATION'
  | 'LEGAL_CHECK'
  | 'LEGAL_VERIFICATION'
  | 'NOTIFICATION'
  | 'OBJECTION'
  | 'HEARING'
  | 'VALUATION'
  | 'AWARD'
  | 'COMPENSATION'
  | 'RR'
  | 'POSSESSION'
  | 'HANDOVER'
  | 'CLOSED';

export interface WorkflowStageConfig {
  code: StageCode;
  order: number;
  name: string;
  description: string;
  defaultSlaDays: number;
  assignedRole: UserRole;
  requiredDocuments: string[];
  prerequisiteStages: StageCode[];
}

export type SLAStatus = 'ON_TRACK' | 'DUE_SOON' | 'BREACHED';

export interface WorkflowItem {
  id: string;
  projectId: string;
  projectName: string;
  state: string;
  district: string;
  currentStageCode: StageCode;
  currentStageName: string;
  assignedOfficerName: string;
  assignedRole: UserRole;
  startDate: string;
  slaDeadline: string;
  slaDaysTotal: number;
  slaDaysRemaining: number;
  slaStatus: SLAStatus;
  documentsCount: string;
  requiredDocumentsList: string[];
  validationStatus: string;
  dependencies: string[];
  blockers: string[];
  comments: Array<{
    id: string;
    author: string;
    role: string;
    timestamp: string;
    text: string;
  }>;
  status: 'PENDING' | 'IN_PROGRESS' | 'APPROVED' | 'SENT_BACK' | 'REJECTED' | 'ESCALATED';
}

export interface WorkflowAuditEvent {
  id: string;
  workflowId: string;
  eventCode: string;
  actorName: string;
  actorRole: UserRole;
  timestamp: string;
  previousStatus: string;
  newStatus: string;
  comment?: string;
  escalatedTo?: string[];
}

/**
 * State-specific Configurable Workflow Definitions Architecture (16 Canonical Stages)
 */
export const DEFAULT_ACQUISITION_STAGES: WorkflowStageConfig[] = [
  {
    code: 'PROPOSAL',
    order: 1,
    name: 'Proposal Submission',
    description: 'Initial project land requirement application submission',
    defaultSlaDays: 7,
    assignedRole: 'Project Implementing Agency',
    requiredDocuments: ['Project Report', 'Land Schedule A'],
    prerequisiteStages: [],
  },
  {
    code: 'SCRUTINY',
    order: 2,
    name: 'Digital Scrutiny',
    description: 'Preliminary scrutiny of project coordinates & feasibility',
    defaultSlaDays: 10,
    assignedRole: 'DoLR Administrator',
    requiredDocuments: ['Feasibility Certificate', 'SIA Terms'],
    prerequisiteStages: ['PROPOSAL'],
  },
  {
    code: 'LAND_IDENTIFICATION',
    order: 3,
    name: 'Land Identification',
    description: 'Demarcation of revenue survey numbers & village parcels',
    defaultSlaDays: 14,
    assignedRole: 'Revenue Officer',
    requiredDocuments: ['Adangal Extract', 'Village Survey Map'],
    prerequisiteStages: ['SCRUTINY'],
  },
  {
    code: 'LAND_VERIFICATION',
    order: 4,
    name: 'Land Record Verification',
    description: 'Title deed chain check & encumbrance certification',
    defaultSlaDays: 21,
    assignedRole: 'Revenue Officer',
    requiredDocuments: ['Adangal RoR 1B', 'Title Search Report'],
    prerequisiteStages: ['LAND_IDENTIFICATION'],
  },
  {
    code: 'GIS_VALIDATION',
    order: 5,
    name: 'GIS Vector Validation',
    description: 'PostGIS spatial overlay & boundary overlap check',
    defaultSlaDays: 14,
    assignedRole: 'Land Acquisition Officer',
    requiredDocuments: ['GeoJSON Vector Survey', 'PostGIS Overlap Report'],
    prerequisiteStages: ['LAND_VERIFICATION'],
  },
  {
    code: 'LEGAL_CHECK',
    order: 6,
    name: 'Legal Scrutiny & EC Clearance',
    description: 'Sub-Registrar 13-year Encumbrance Certificate & High Court check',
    defaultSlaDays: 14,
    assignedRole: 'Land Acquisition Officer',
    requiredDocuments: ['Encumbrance Certificate', 'Legal Opinion'],
    prerequisiteStages: ['GIS_VALIDATION'],
  },
  {
    code: 'NOTIFICATION',
    order: 7,
    name: 'Section 20A / Sec 11 Gazette Notification',
    description: 'Official public gazette publication of land acquisition notice',
    defaultSlaDays: 21,
    assignedRole: 'District Collector / Authority',
    requiredDocuments: ['Gazette Sec 20A Draft', 'Public Notice Proof'],
    prerequisiteStages: ['LEGAL_CHECK'],
  },
  {
    code: 'OBJECTION',
    order: 8,
    name: 'Citizen Objections Window',
    description: 'Recording citizen objections under Section 20D & hearing schedules',
    defaultSlaDays: 30,
    assignedRole: 'Land Acquisition Officer',
    requiredDocuments: ['Objection Registry', 'Landowner Notices'],
    prerequisiteStages: ['NOTIFICATION'],
  },
  {
    code: 'HEARING',
    order: 9,
    name: 'Quasi-Judicial Personal Hearings',
    description: 'Gram Sabha public hearings & Social Impact Assessment approval',
    defaultSlaDays: 14,
    assignedRole: 'District Collector / Authority',
    requiredDocuments: ['Gram Sabha Minutes', 'Hearing Proceedings'],
    prerequisiteStages: ['OBJECTION'],
  },
  {
    code: 'VALUATION',
    order: 10,
    name: 'Joint Valuation & Solatium',
    description: 'Joint valuation calculation by Revenue & PWD Engineers with 100% solatium',
    defaultSlaDays: 15,
    assignedRole: 'Revenue Officer',
    requiredDocuments: ['Valuation Calculation Sheet', 'Structure Estimate'],
    prerequisiteStages: ['HEARING'],
  },
  {
    code: 'AWARD',
    order: 11,
    name: 'Award Declaration Sec 20F',
    description: 'Formal Collector Award declaration under RFCTLARR / NH Act',
    defaultSlaDays: 14,
    assignedRole: 'District Collector / Authority',
    requiredDocuments: ['Award Order 20F', 'Solatium Calculation'],
    prerequisiteStages: ['VALUATION'],
  },
  {
    code: 'COMPENSATION',
    order: 12,
    name: 'Compensation DBT Disbursement',
    description: 'PFMS Treasury direct bank transfer to verified landowners',
    defaultSlaDays: 10,
    assignedRole: 'Finance Officer',
    requiredDocuments: ['Bank Aadhaar Linkage Proof', 'PFMS Advice'],
    prerequisiteStages: ['AWARD'],
  },
  {
    code: 'RR',
    order: 13,
    name: 'R&R Settlement & Housing',
    description: 'Rehabilitation plot allotment & displacement grant release',
    defaultSlaDays: 30,
    assignedRole: 'R&R Officer',
    requiredDocuments: ['R&R Card', 'Colony Plot Allotment Order'],
    prerequisiteStages: ['COMPENSATION'],
  },
  {
    code: 'POSSESSION',
    order: 14,
    name: 'Possession Takeover & Panchnama',
    description: 'Physical site boundary takeover & boundary pillar placement with DGPS',
    defaultSlaDays: 7,
    assignedRole: 'Field Officer',
    requiredDocuments: ['Geotagged Photo Proof', 'Possession Memo'],
    prerequisiteStages: ['RR'],
  },
  {
    code: 'HANDOVER',
    order: 15,
    name: 'Final Project Handover',
    description: 'Formal land vesting certificate transfer to implementing agency',
    defaultSlaDays: 5,
    assignedRole: 'Central Ministry Officer',
    requiredDocuments: ['Vesting Certificate', 'Final Transfer Order'],
    prerequisiteStages: ['POSSESSION'],
  },
  {
    code: 'CLOSED',
    order: 16,
    name: 'Case Audit & Statutory Closure',
    description: 'Final audit signoff, treasury reconciliation, and case archival',
    defaultSlaDays: 10,
    assignedRole: 'Central Ministry Officer',
    requiredDocuments: ['Audit Clearance Certificate', 'Final Reconciliation Scroll'],
    prerequisiteStages: ['HANDOVER'],
  },
];

class WorkflowService {
  private stages: WorkflowStageConfig[] = DEFAULT_ACQUISITION_STAGES;
  private auditLogs: WorkflowAuditEvent[] = [];

  /**
   * Calculate SLA Status
   */
  public calculateSLAStatus(daysRemaining: number): SLAStatus {
    if (daysRemaining < 0) return 'BREACHED';
    if (daysRemaining <= 3) return 'DUE_SOON';
    return 'ON_TRACK';
  }

  /**
   * Get Configurable Stages List
   */
  public getStages(): WorkflowStageConfig[] {
    return this.stages;
  }

  /**
   * Action: Approve Workflow Item
   */
  public approveWorkflow(
    item: WorkflowItem,
    actorName: string,
    actorRole: UserRole,
    comment?: string
  ): { updatedItem: WorkflowItem; auditEvent: WorkflowAuditEvent } {
    const currentStageIndex = this.stages.findIndex(s => s.code === item.currentStageCode);
    const nextStage = this.stages[currentStageIndex + 1];

    const prevStatus = item.status;
    const newStatus = nextStage ? 'PENDING' : 'APPROVED';

    const updatedItem: WorkflowItem = {
      ...item,
      currentStageCode: nextStage ? nextStage.code : item.currentStageCode,
      currentStageName: nextStage ? nextStage.name : `${item.currentStageName} (Completed)`,
      assignedRole: nextStage ? nextStage.assignedRole : item.assignedRole,
      status: newStatus,
      slaDaysTotal: nextStage ? nextStage.defaultSlaDays : 0,
      slaDaysRemaining: nextStage ? nextStage.defaultSlaDays : 0,
      slaStatus: nextStage ? this.calculateSLAStatus(nextStage.defaultSlaDays) : 'ON_TRACK',
    };

    const auditEvent: WorkflowAuditEvent = {
      id: `evt-${Date.now()}`,
      workflowId: item.id,
      eventCode: `${item.currentStageCode}_APPROVED`,
      actorName,
      actorRole,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      previousStatus: prevStatus,
      newStatus: `${newStatus} -> ${nextStage ? nextStage.name : 'Final Handover'}`,
      comment: comment || 'Approved statutory stage progression',
    };

    this.auditLogs.unshift(auditEvent);
    return { updatedItem, auditEvent };
  }

  /**
   * Action: Send Back Workflow Item
   */
  public sendBackWorkflow(
    item: WorkflowItem,
    actorName: string,
    actorRole: UserRole,
    reason: string
  ): { updatedItem: WorkflowItem; auditEvent: WorkflowAuditEvent } {
    const currentStageIndex = this.stages.findIndex(s => s.code === item.currentStageCode);
    const prevStage = this.stages[Math.max(0, currentStageIndex - 1)];

    const updatedItem: WorkflowItem = {
      ...item,
      currentStageCode: prevStage.code,
      currentStageName: prevStage.name,
      assignedRole: prevStage.assignedRole,
      status: 'SENT_BACK',
      slaDaysRemaining: prevStage.defaultSlaDays,
      slaStatus: this.calculateSLAStatus(prevStage.defaultSlaDays),
    };

    const auditEvent: WorkflowAuditEvent = {
      id: `evt-${Date.now()}`,
      workflowId: item.id,
      eventCode: `${item.currentStageCode}_SENT_BACK`,
      actorName,
      actorRole,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      previousStatus: item.status,
      newStatus: `SENT_BACK to ${prevStage.name}`,
      comment: reason,
    };

    this.auditLogs.unshift(auditEvent);
    return { updatedItem, auditEvent };
  }

  /**
   * Action: Escalate Workflow Item (Automatic SLA Breach Escalation)
   */
  public escalateWorkflow(
    item: WorkflowItem,
    actorName: string,
    actorRole: UserRole,
    reason: string
  ): { updatedItem: WorkflowItem; auditEvent: WorkflowAuditEvent } {
    const updatedItem: WorkflowItem = {
      ...item,
      status: 'ESCALATED',
      slaStatus: 'BREACHED',
    };

    const auditEvent: WorkflowAuditEvent = {
      id: `evt-${Date.now()}`,
      workflowId: item.id,
      eventCode: `${item.currentStageCode}_SLA_BREACH_ESCALATED`,
      actorName,
      actorRole,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      previousStatus: item.status,
      newStatus: 'ESCALATED_HIGH_PRIORITY',
      comment: reason,
      escalatedTo: ['District Collector / Authority', 'State Administrator'],
    };

    this.auditLogs.unshift(auditEvent);
    return { updatedItem, auditEvent };
  }

  /**
   * Action: Reassign Workflow Task
   */
  public reassignWorkflow(
    item: WorkflowItem,
    newOfficerName: string,
    newRole: UserRole,
    actorName: string,
    actorRole: UserRole
  ): { updatedItem: WorkflowItem; auditEvent: WorkflowAuditEvent } {
    const updatedItem: WorkflowItem = {
      ...item,
      assignedOfficerName: newOfficerName,
      assignedRole: newRole,
    };

    const auditEvent: WorkflowAuditEvent = {
      id: `evt-${Date.now()}`,
      workflowId: item.id,
      eventCode: 'TASK_REASSIGNED',
      actorName,
      actorRole,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      previousStatus: item.assignedOfficerName,
      newStatus: newOfficerName,
      comment: `Reassigned task responsibility to ${newOfficerName} (${newRole})`,
    };

    this.auditLogs.unshift(auditEvent);
    return { updatedItem, auditEvent };
  }

  /**
   * Action: Append Comment
   */
  public addComment(
    item: WorkflowItem,
    text: string,
    author: string,
    role: string
  ): WorkflowItem {
    const newComment = {
      id: `cmt-${Date.now()}`,
      author,
      role,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      text,
    };

    return {
      ...item,
      comments: [...item.comments, newComment],
    };
  }
}

export const workflowService = new WorkflowService();
