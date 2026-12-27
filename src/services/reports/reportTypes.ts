/**
 * BHUMI-SETU — Advanced Report Builder & Executive MIS Data Types
 */

export type ReportDataSource =
  | 'PROJECTS'
  | 'PARCELS'
  | 'COMPENSATION'
  | 'RR'
  | 'LEGAL'
  | 'OBJECTIONS'
  | 'SIA'
  | 'AUDIT';

export type ReportVisualization = 'TABLE' | 'BAR' | 'LINE' | 'PIE';

export type ExportFormat = 'PDF' | 'EXCEL' | 'CSV' | 'JSON';

export type ReportFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface ReportFieldDefinition {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'currency' | 'status' | 'boolean';
  category: string;
}

export interface ReportFilterCriteria {
  state?: string;
  district?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface CustomReportConfig {
  id: string;
  title: string;
  description: string;
  dataSource: ReportDataSource;
  selectedFields: string[]; // array of field keys
  filters: ReportFilterCriteria;
  visualization: ReportVisualization;
  createdAt: string;
  authorName: string;
}

export interface PrebuiltReportItem {
  id: string;
  code: string;
  title: string;
  category: string;
  description: string;
  applicableDataSource: ReportDataSource;
  parameters: Array<{ name: string; type: string; defaultValue: string }>;
  sampleRowCount: number;
}

export interface ScheduledReportJob {
  id: string;
  templateId: string;
  templateTitle: string;
  frequency: ReportFrequency;
  recipients: string[]; // email array
  format: ExportFormat;
  deliveryTime: string; // e.g. "08:00 AM"
  nextRun: string;
  lastRun: string | null;
  status: 'ACTIVE' | 'PAUSED';
}

export interface GeneratedReportOutput {
  reportId: string;
  title: string;
  dataSource: ReportDataSource;
  generatedAt: string;
  totalRecords: number;
  columns: { key: string; label: string }[];
  rows: Record<string, any>[];
  summaryStats?: { label: string; value: string }[];
  format: ExportFormat;
}
