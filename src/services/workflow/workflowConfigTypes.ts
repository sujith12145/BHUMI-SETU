// ============================================================================
// BHUMI-SETU CONFIGURABLE WORKFLOW TEMPLATES TYPES & POSTGRESQL SCHEMAS
// ============================================================================

export type ProjectSectorType =
  | 'STANDARD_RFCTLARR'
  | 'HIGHWAY'
  | 'RAILWAY'
  | 'IRRIGATION'
  | 'INDUSTRIAL'
  | 'SOLAR';

export interface WorkflowStageConfigItem {
  id: string;
  stageCode: string;
  stageName: string;
  stageOrder: number;
  responsibleRole: string;
  slaDays: number;
  mandatoryDocs: string[];
  approvalRequired: boolean;
  autoActions: {
    notifyLandowners?: boolean;
    escalateOnSlaBreach?: boolean;
    triggerSec11Notice?: boolean;
    autoInitiatePFMS?: boolean;
  };
  conditions: {
    minAreaHectares?: number;
    siaRequired?: boolean;
    gramSabhaConsentRequired?: boolean;
  };
}

export interface VersionHistoryItem {
  version: number;
  changeLog: string;
  effectiveDate: string;
  stagesCount: number;
  createdBy: string;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  stateCode: string; // 'IN-CENTRAL' | 'AP' | 'MH' | 'KA' | 'TS' | 'UP'
  stateName: string;
  projectType: ProjectSectorType;
  version: number;
  isActive: boolean;
  description: string;
  stages: WorkflowStageConfigItem[];
  appliedProjectsCount: number;
  effectiveDate: string;
  createdBy: string;
  createdAt: string;
  versionHistory: VersionHistoryItem[];
}

// ============================================================================
// PART E: POSTGRESQL DDL SCHEMAS FOR WORKFLOW TEMPLATES
// ============================================================================

export const WORKFLOW_CONFIG_SQL_SCHEMAS = `
-- Table: workflow_templates
CREATE TABLE IF NOT EXISTS workflow_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  state_code VARCHAR(10) NOT NULL,
  project_type VARCHAR(50) NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  config JSONB NOT NULL,
  created_by UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_workflow_templates_state ON workflow_templates(state_code);
CREATE INDEX IF NOT EXISTS idx_workflow_templates_type ON workflow_templates(project_type);

-- Table: workflow_stage_config
CREATE TABLE IF NOT EXISTS workflow_stage_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID REFERENCES workflow_templates(id) ON DELETE CASCADE,
  stage_name VARCHAR(100) NOT NULL,
  stage_order INTEGER NOT NULL,
  responsible_role VARCHAR(50) NOT NULL,
  sla_days INTEGER NOT NULL,
  mandatory_docs JSONB DEFAULT '[]'::jsonb,
  approval_required BOOLEAN DEFAULT true,
  auto_actions JSONB DEFAULT '{}'::jsonb,
  conditions JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_workflow_stage_template ON workflow_stage_config(template_id, stage_order);
`;
