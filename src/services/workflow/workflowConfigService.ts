// ============================================================================
// BHUMI-SETU WORKFLOW CONFIGURATION SERVICE LAYER
// ============================================================================

import {
  WorkflowTemplate,
  WorkflowStageConfigItem,
  ProjectSectorType,
} from './workflowConfigTypes';

// Pre-built Template Stages Library
const STANDARD_10_STAGES: WorkflowStageConfigItem[] = [
  {
    id: 'stg-1',
    stageCode: 'PROPOSAL',
    stageName: 'Proposal Submission & Scrutiny',
    stageOrder: 1,
    responsibleRole: 'Project Implementing Agency',
    slaDays: 7,
    mandatoryDocs: ['Project DPR Report', 'Land Schedule A'],
    approvalRequired: true,
    autoActions: { notifyLandowners: true },
    conditions: { minAreaHectares: 1 },
  },
  {
    id: 'stg-2',
    stageCode: 'SIA',
    stageName: 'Social Impact Assessment (SIA)',
    stageOrder: 2,
    responsibleRole: 'Empanelled SIA Agency',
    slaDays: 60,
    mandatoryDocs: ['ToR Document', 'SIA Survey Report', 'SIMP Plan'],
    approvalRequired: true,
    autoActions: { escalateOnSlaBreach: true },
    conditions: { siaRequired: true },
  },
  {
    id: 'stg-3',
    stageCode: 'NOTIFICATION',
    stageName: 'Preliminary Notification Sec 11/20A',
    stageOrder: 3,
    responsibleRole: 'District Collector / Authority',
    slaDays: 21,
    mandatoryDocs: ['Sec 20A Gazette Draft', 'Public Notice Proof'],
    approvalRequired: true,
    autoActions: { triggerSec11Notice: true },
    conditions: {},
  },
  {
    id: 'stg-4',
    stageCode: 'OBJECTIONS',
    stageName: 'Objection Registration Sec 15',
    stageOrder: 4,
    responsibleRole: 'Land Acquisition Officer',
    slaDays: 60,
    mandatoryDocs: ['Objection Registry'],
    approvalRequired: false,
    autoActions: {},
    conditions: {},
  },
  {
    id: 'stg-5',
    stageCode: 'HEARING',
    stageName: 'Public Hearing & Disposal',
    stageOrder: 5,
    responsibleRole: 'Land Acquisition Officer',
    slaDays: 15,
    mandatoryDocs: ['Hearing Minutes', 'SLAO Hearing Report'],
    approvalRequired: true,
    autoActions: { notifyLandowners: true },
    conditions: {},
  },
  {
    id: 'stg-6',
    stageCode: 'FINAL_DECLARATION',
    stageName: 'Final Declaration Sec 19/20F',
    stageOrder: 6,
    responsibleRole: 'District Collector / Authority',
    slaDays: 14,
    mandatoryDocs: ['Final Declaration Gazette'],
    approvalRequired: true,
    autoActions: { escalateOnSlaBreach: true },
    conditions: {},
  },
  {
    id: 'stg-7',
    stageCode: 'AWARD',
    stageName: 'Land & Structure Award Sanction',
    stageOrder: 7,
    responsibleRole: 'District Collector / Authority',
    slaDays: 14,
    mandatoryDocs: ['Award Order 20F', 'Solatium Calculation Sheet'],
    approvalRequired: true,
    autoActions: {},
    conditions: {},
  },
  {
    id: 'stg-8',
    stageCode: 'COMPENSATION',
    stageName: 'Compensation DBT Disbursement',
    stageOrder: 8,
    responsibleRole: 'Finance Officer',
    slaDays: 10,
    mandatoryDocs: ['Bank Aadhaar Linkage Proof', 'PFMS Advice'],
    approvalRequired: true,
    autoActions: { autoInitiatePFMS: true },
    conditions: {},
  },
  {
    id: 'stg-9',
    stageCode: 'RR',
    stageName: 'R&R Housing & Livelihood Settlement',
    stageOrder: 9,
    responsibleRole: 'R&R Officer',
    slaDays: 30,
    mandatoryDocs: ['R&R Card', 'Colony Plot Allotment Order'],
    approvalRequired: true,
    autoActions: {},
    conditions: {},
  },
  {
    id: 'stg-10',
    stageCode: 'POSSESSION',
    stageName: 'Physical Possession Takeover',
    stageOrder: 10,
    responsibleRole: 'Field Inspection Surveyor',
    slaDays: 7,
    mandatoryDocs: ['Geotagged Photo Proof', 'Possession Memo'],
    approvalRequired: true,
    autoActions: {},
    conditions: {},
  },
];

// Pre-built Seed Templates
const SEED_TEMPLATES: Record<string, WorkflowTemplate> = {
  'tpl-central-default': {
    id: 'tpl-central-default',
    name: 'Central RFCTLARR Standard Template',
    stateCode: 'IN-CENTRAL',
    stateName: 'Central / Default Ministry',
    projectType: 'STANDARD_RFCTLARR',
    version: 1,
    isActive: true,
    description: 'Default 10-stage statutory template matching Chapter II & III of RFCTLARR Act 2013.',
    stages: [...STANDARD_10_STAGES],
    appliedProjectsCount: 42,
    effectiveDate: '2025-01-01',
    createdBy: 'Central Ministry Officer',
    createdAt: '2025-01-01 10:00 AM',
    versionHistory: [
      {
        version: 1,
        changeLog: 'Initial central baseline workflow configuration published.',
        effectiveDate: '2025-01-01',
        stagesCount: 10,
        createdBy: 'Central Ministry Officer',
      },
    ],
  },
  'tpl-maharashtra': {
    id: 'tpl-maharashtra',
    name: 'Maharashtra PWD & MSRDC Template',
    stateCode: 'MH',
    stateName: 'Maharashtra',
    projectType: 'HIGHWAY',
    version: 1,
    isActive: true,
    description: 'State template for Maharashtra expressways (Samruddhi, Pune Ring Road) incorporating Gram Sabha consent rules.',
    stages: [...STANDARD_10_STAGES],
    appliedProjectsCount: 28,
    effectiveDate: '2025-03-15',
    createdBy: 'State Administrator (Maharashtra)',
    createdAt: '2025-03-15 02:30 PM',
    versionHistory: [
      {
        version: 1,
        changeLog: 'Baseline Maharashtra state acquisition template loaded.',
        effectiveDate: '2025-03-15',
        stagesCount: 10,
        createdBy: 'State Administrator (Maharashtra)',
      },
    ],
  },
  'tpl-andhra-pradesh': {
    id: 'tpl-andhra-pradesh',
    name: 'Andhra Pradesh Fast-Track Highway Template',
    stateCode: 'AP',
    stateName: 'Andhra Pradesh',
    projectType: 'HIGHWAY',
    version: 1,
    isActive: true,
    description: 'Fast-track corridor workflow tuned for NH-48 and Amaravati Seed Axis expansion projects.',
    stages: [...STANDARD_10_STAGES],
    appliedProjectsCount: 35,
    effectiveDate: '2025-02-10',
    createdBy: 'State Administrator (Andhra Pradesh)',
    createdAt: '2025-02-10 11:00 AM',
    versionHistory: [
      {
        version: 1,
        changeLog: 'Andhra Pradesh state highway workflow baseline.',
        effectiveDate: '2025-02-10',
        stagesCount: 10,
        createdBy: 'State Administrator (Andhra Pradesh)',
      },
    ],
  },
  'tpl-karnataka': {
    id: 'tpl-karnataka',
    name: 'Karnataka KIADB & K-RIDE Template',
    stateCode: 'KA',
    stateName: 'Karnataka',
    projectType: 'INDUSTRIAL',
    version: 1,
    isActive: true,
    description: 'State template for KIADB industrial areas and Bengaluru Suburban Rail Corridor.',
    stages: [...STANDARD_10_STAGES],
    appliedProjectsCount: 19,
    effectiveDate: '2025-04-01',
    createdBy: 'State Administrator (Karnataka)',
    createdAt: '2025-04-01 09:15 AM',
    versionHistory: [
      {
        version: 1,
        changeLog: 'Karnataka KIADB statutory industrial workflow loaded.',
        effectiveDate: '2025-04-01',
        stagesCount: 10,
        createdBy: 'State Administrator (Karnataka)',
      },
    ],
  },
  'tpl-railways': {
    id: 'tpl-railways',
    name: 'Railway High-Speed Corridor Template',
    stateCode: 'IN-CENTRAL',
    stateName: 'Central / Indian Railways',
    projectType: 'RAILWAY',
    version: 1,
    isActive: true,
    description: 'Railway Act Section 20A-20P specific expedited land acquisition template.',
    stages: [...STANDARD_10_STAGES],
    appliedProjectsCount: 14,
    effectiveDate: '2025-05-01',
    createdBy: 'Ministry of Railways Officer',
    createdAt: '2025-05-01 10:00 AM',
    versionHistory: [
      {
        version: 1,
        changeLog: 'Railway Act Section 20A workflow configuration published.',
        effectiveDate: '2025-05-01',
        stagesCount: 10,
        createdBy: 'Ministry of Railways Officer',
      },
    ],
  },
  'tpl-solar': {
    id: 'tpl-solar',
    name: 'Solar Park Land Acquisition & Lease Template',
    stateCode: 'TS',
    stateName: 'Telangana & Multi-State',
    projectType: 'SOLAR',
    version: 1,
    isActive: true,
    description: 'Expedited workflow for renewable energy solar parks and green energy corridors.',
    stages: [...STANDARD_10_STAGES],
    appliedProjectsCount: 10,
    effectiveDate: '2025-06-01',
    createdBy: 'MNRE Renewable Energy Cell',
    createdAt: '2025-06-01 03:00 PM',
    versionHistory: [
      {
        version: 1,
        changeLog: 'Solar Park expedited acquisition workflow published.',
        effectiveDate: '2025-06-01',
        stagesCount: 10,
        createdBy: 'MNRE Renewable Energy Cell',
      },
    ],
  },
};

export const workflowConfigService = {
  /**
   * Get all active workflow templates with optional state/type filters
   */
  getAllTemplates(filters?: { stateCode?: string; projectType?: string; search?: string }): WorkflowTemplate[] {
    return Object.values(SEED_TEMPLATES).filter((tpl) => {
      if (filters?.stateCode && filters.stateCode !== 'ALL' && tpl.stateCode !== filters.stateCode) return false;
      if (filters?.projectType && filters.projectType !== 'ALL' && tpl.projectType !== filters.projectType) return false;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        const match =
          tpl.name.toLowerCase().includes(q) ||
          tpl.stateName.toLowerCase().includes(q) ||
          tpl.description.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  },

  /**
   * Get template by ID
   */
  getTemplateById(id: string): WorkflowTemplate | null {
    return SEED_TEMPLATES[id] || null;
  },

  /**
   * Save Customized Stages & Increment Version (e.g. v1 -> v2)
   */
  saveTemplateVersion(
    templateId: string,
    newStages: WorkflowStageConfigItem[],
    changeLogNotes: string,
    authorName = 'State Administrator'
  ): WorkflowTemplate {
    const existing = SEED_TEMPLATES[templateId];
    if (!existing) {
      throw new Error(`Template ${templateId} not found`);
    }

    const newVersionNumber = existing.version + 1;
    const today = new Date().toISOString().split('T')[0];

    // Re-index stage order
    const orderedStages = newStages.map((stg, idx) => ({
      ...stg,
      stageOrder: idx + 1,
    }));

    const newVersionRecord = {
      version: newVersionNumber,
      changeLog: changeLogNotes || `Updated template configuration to version ${newVersionNumber}`,
      effectiveDate: today,
      stagesCount: orderedStages.length,
      createdBy: authorName,
    };

    const updatedTemplate: WorkflowTemplate = {
      ...existing,
      version: newVersionNumber,
      stages: orderedStages,
      effectiveDate: today,
      versionHistory: [newVersionRecord, ...existing.versionHistory],
    };

    SEED_TEMPLATES[templateId] = updatedTemplate;
    return updatedTemplate;
  },

  /**
   * Rollback template to a previous version
   */
  rollbackTemplateVersion(templateId: string, targetVersion: number, authorName = 'System Admin'): WorkflowTemplate {
    const tpl = SEED_TEMPLATES[templateId];
    if (!tpl) throw new Error('Template not found');

    const historyRecord = tpl.versionHistory.find((v) => v.version === targetVersion);
    if (!historyRecord) throw new Error(`Version ${targetVersion} not found in history`);

    const newVersionNumber = tpl.version + 1;
    const today = new Date().toISOString().split('T')[0];

    const rollbackNote = {
      version: newVersionNumber,
      changeLog: `Rollback to parameters from Version ${targetVersion}`,
      effectiveDate: today,
      stagesCount: historyRecord.stagesCount,
      createdBy: authorName,
    };

    const updatedTemplate: WorkflowTemplate = {
      ...tpl,
      version: newVersionNumber,
      effectiveDate: today,
      versionHistory: [rollbackNote, ...tpl.versionHistory],
    };

    SEED_TEMPLATES[templateId] = updatedTemplate;
    return updatedTemplate;
  },

  /**
   * Create New Blank Workflow Template
   */
  createNewTemplate(payload: {
    name: string;
    stateCode: string;
    stateName: string;
    projectType: ProjectSectorType;
    description: string;
    authorName?: string;
  }): WorkflowTemplate {
    const id = `tpl-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];

    const newTemplate: WorkflowTemplate = {
      id,
      name: payload.name,
      stateCode: payload.stateCode,
      stateName: payload.stateName,
      projectType: payload.projectType,
      version: 1,
      isActive: true,
      description: payload.description,
      stages: [...STANDARD_10_STAGES],
      appliedProjectsCount: 0,
      effectiveDate: today,
      createdBy: payload.authorName || 'State Administrator',
      createdAt: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
      versionHistory: [
        {
          version: 1,
          changeLog: 'Initial workflow template created.',
          effectiveDate: today,
          stagesCount: 10,
          createdBy: payload.authorName || 'State Administrator',
        },
      ],
    };

    SEED_TEMPLATES[id] = newTemplate;
    return newTemplate;
  },
};
