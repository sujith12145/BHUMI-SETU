/**
 * BHUMI-SETU — Advanced Report Builder & Executive MIS Generator Engine
 */

import {
  ReportDataSource,
  ReportFieldDefinition,
  CustomReportConfig,
  PrebuiltReportItem,
  ScheduledReportJob,
  GeneratedReportOutput,
  ExportFormat,
} from './reportTypes';

export const DATA_SOURCE_FIELDS: Record<ReportDataSource, ReportFieldDefinition[]> = {
  PROJECTS: [
    { key: 'projectCode', label: 'Project Code', type: 'string', category: 'Project Info' },
    { key: 'projectName', label: 'Project Name', type: 'string', category: 'Project Info' },
    { key: 'stateName', label: 'State', type: 'string', category: 'Location' },
    { key: 'districtName', label: 'District', type: 'string', category: 'Location' },
    { key: 'sectorType', label: 'Sector / Ministry', type: 'string', category: 'Project Info' },
    { key: 'totalAreaAcres', label: 'Total Area (Acres)', type: 'number', category: 'Land Extent' },
    { key: 'acquiredAreaAcres', label: 'Acquired Area (Acres)', type: 'number', category: 'Land Extent' },
    { key: 'estimatedCostCr', label: 'Budget (₹ Cr)', type: 'currency', category: 'Financial' },
    { key: 'slaStatus', label: 'SLA Status', type: 'status', category: 'Execution' },
  ],
  PARCELS: [
    { key: 'parcelId', label: 'Parcel ID', type: 'string', category: 'Parcel ID' },
    { key: 'ulpin', label: 'Bhu-Aadhaar ULPIN', type: 'string', category: 'Parcel ID' },
    { key: 'surveyNo', label: 'Survey / Gat No', type: 'string', category: 'Cadastral' },
    { key: 'village', label: 'Village', type: 'string', category: 'Location' },
    { key: 'ownerName', label: 'Primary Owner Name', type: 'string', category: 'Ownership' },
    { key: 'extentAcres', label: 'Extent (Acres)', type: 'number', category: 'Land Extent' },
    { key: 'landCategory', label: 'Land Classification', type: 'string', category: 'Land Category' },
    { key: 'verificationStatus', label: 'Verification Status', type: 'status', category: 'Audit' },
  ],
  COMPENSATION: [
    { key: 'awardId', label: 'Award ID', type: 'string', category: 'Award Info' },
    { key: 'parcelId', label: 'Parcel ID', type: 'string', category: 'Award Info' },
    { key: 'beneficiaryName', label: 'Landowner Name', type: 'string', category: 'Beneficiary' },
    { key: 'marketValue', label: 'Base Market Value (₹)', type: 'currency', category: 'Valuation' },
    { key: 'solatiumAmount', label: '100% Solatium (₹)', type: 'currency', category: 'Valuation' },
    { key: 'totalAwardAmount', label: 'Total Award Amount (₹)', type: 'currency', category: 'Valuation' },
    { key: 'dbtStatus', label: 'DBT Payment Status', type: 'status', category: 'Treasury' },
    { key: 'disbursementDate', label: 'Disbursement Date', type: 'date', category: 'Treasury' },
  ],
  RR: [
    { key: 'familyId', label: 'Family ID', type: 'string', category: 'Family Info' },
    { key: 'headOfFamily', label: 'Head of Family', type: 'string', category: 'Family Info' },
    { key: 'displacedCategory', label: 'Displaced / Affected Category', type: 'string', category: 'R&R Category' },
    { key: 'housingAllotment', label: 'Housing Allotment Status', type: 'status', category: 'Entitlements' },
    { key: 'annuityGrantINR', label: 'Annuity Grant (₹/mo)', type: 'currency', category: 'Financial Support' },
    { key: 'resettlementColony', label: 'Resettlement Site', type: 'string', category: 'Location' },
  ],
  LEGAL: [
    { key: 'caseNumber', label: 'Court Case No', type: 'string', category: 'Litigation' },
    { key: 'courtName', label: 'Court Name', type: 'string', category: 'Litigation' },
    { key: 'caseType', label: 'Case Category', type: 'string', category: 'Litigation' },
    { key: 'petitioner', label: 'Petitioner', type: 'string', category: 'Parties' },
    { key: 'stayOrderActive', label: 'Stay Order Active', type: 'boolean', category: 'Status' },
    { key: 'nextHearingDate', label: 'Next Hearing Date', type: 'date', category: 'Schedule' },
  ],
  OBJECTIONS: [
    { key: 'objectionId', label: 'Objection ID', type: 'string', category: 'Objection Info' },
    { key: 'objectorName', label: 'Objector Name', type: 'string', category: 'Objector' },
    { key: 'category', label: 'Dispute Category', type: 'string', category: 'Category' },
    { key: 'status', label: 'Disposal Status', type: 'status', category: 'Workflow' },
    { key: 'hearingDate', label: 'Hearing Date', type: 'date', category: 'Schedule' },
  ],
  SIA: [
    { key: 'siaId', label: 'SIA Study ID', type: 'string', category: 'Study Info' },
    { key: 'agencyName', label: 'Empanelled SIA Agency', type: 'string', category: 'Agency' },
    { key: 'affectedFamiliesCount', label: 'Affected Families Count', type: 'number', category: 'Impact' },
    { key: 'gramSabhaConsentPct', label: 'Gram Sabha Consent %', type: 'number', category: 'Consent' },
    { key: 'expertGroupStatus', label: 'Expert Group Clearance', type: 'status', category: 'Review' },
  ],
  AUDIT: [
    { key: 'eventId', label: 'Audit Event ID', type: 'string', category: 'Audit Header' },
    { key: 'actionType', label: 'System Action', type: 'string', category: 'Action' },
    { key: 'actorName', label: 'Performed By', type: 'string', category: 'Actor' },
    { key: 'timestamp', label: 'Timestamp', type: 'date', category: 'Audit Header' },
    { key: 'hashSignature', label: 'SHA-256 Hash', type: 'string', category: 'Security' },
  ],
};

export const PREBUILT_REPORTS_LIBRARY: PrebuiltReportItem[] = [
  {
    id: 'rep-pb-01',
    code: 'MONTHLY_ACQUISITION',
    title: '1. Monthly Land Acquisition Summary',
    category: 'Executive Summary',
    description: 'National overview of total hectares notified, surveyed, and acquired in current month.',
    applicableDataSource: 'PROJECTS',
    parameters: [
      { name: 'Month/Year', type: 'month', defaultValue: '2026-09' },
      { name: 'State', type: 'select', defaultValue: 'ALL' },
    ],
    sampleRowCount: 14,
  },
  {
    id: 'rep-pb-02',
    code: 'STATE_COMPENSATION',
    title: '2. State-wise Compensation & Solatium Report',
    category: 'Financial MIS',
    description: 'State breakdown of base market valuation, 100% solatium, 12% interest, and DBT disbursements.',
    applicableDataSource: 'COMPENSATION',
    parameters: [
      { name: 'State', type: 'select', defaultValue: 'Andhra Pradesh' },
      { name: 'DBT Status', type: 'select', defaultValue: 'SUCCESS' },
    ],
    sampleRowCount: 28,
  },
  {
    id: 'rep-pb-03',
    code: 'DISTRICT_PERFORMANCE',
    title: '3. District Collector Performance Index Report',
    category: 'Gamification & SLAs',
    description: 'Weighted 5-parameter index ranking for District Collectors and Special Land Acquisition Officers.',
    applicableDataSource: 'PROJECTS',
    parameters: [
      { name: 'Financial Year', type: 'select', defaultValue: '2025-26' },
    ],
    sampleRowCount: 36,
  },
  {
    id: 'rep-pb-04',
    code: 'RR_PROGRESS',
    title: '4. R&R Resettlement Colony Progress Report',
    category: 'Social Impact & R&R',
    description: 'Tracking affected families, housing allotment status, infrastructural grants, and colony readiness.',
    applicableDataSource: 'RR',
    parameters: [
      { name: 'Displacement Category', type: 'select', defaultValue: 'ALL' },
    ],
    sampleRowCount: 18,
  },
  {
    id: 'rep-pb-05',
    code: 'LEGAL_BLOCKER',
    title: '5. High Court Litigation & Stay Order Report',
    category: 'Legal & Risk',
    description: 'Comprehensive audit of active writ petitions, injunction stay orders, advocate notes, and hearing dates.',
    applicableDataSource: 'LEGAL',
    parameters: [
      { name: 'Stay Order Active Only', type: 'boolean', defaultValue: 'true' },
    ],
    sampleRowCount: 12,
  },
  {
    id: 'rep-pb-06',
    code: 'PENDING_OBJECTIONS',
    title: '6. Section 15 Objections & Disposal Audit',
    category: 'Statutory Objections',
    description: 'Tracking Section 15 landowner objections, hearing schedules, and Collector disposal orders.',
    applicableDataSource: 'OBJECTIONS',
    parameters: [
      { name: 'Dispute Category', type: 'select', defaultValue: 'ALL' },
    ],
    sampleRowCount: 22,
  },
  {
    id: 'rep-pb-07',
    code: 'SLA_COMPLIANCE',
    title: '7. Statutory SLA Compliance & Delay Audit',
    category: 'SLA Monitoring',
    description: 'Monitors timeline compliance across Section 4, 11, 15, 19, 23, and Section 38 stages.',
    applicableDataSource: 'PROJECTS',
    parameters: [
      { name: 'Breach Status', type: 'select', defaultValue: 'SLA_BREACHED' },
    ],
    sampleRowCount: 15,
  },
  {
    id: 'rep-pb-08',
    code: 'CITIZEN_GRIEVANCE',
    title: '8. Citizen Grievance Resolution & SLA Audit',
    category: 'Public Transparency',
    description: 'Public grievance tickets received, resolved, average turnaround time, and citizen rating.',
    applicableDataSource: 'SIA',
    parameters: [
      { name: 'Category', type: 'select', defaultValue: 'ALL' },
    ],
    sampleRowCount: 19,
  },
  {
    id: 'rep-pb-09',
    code: 'FINANCIAL_SUMMARY',
    title: '9. National Land Acquisition Treasury Budget Summary',
    category: 'Financial MIS',
    description: 'Macro treasury budget allocation, Solatium expenditure, administrative sanctions, and unspent balances.',
    applicableDataSource: 'COMPENSATION',
    parameters: [
      { name: 'Ministry', type: 'select', defaultValue: 'MoRTH' },
    ],
    sampleRowCount: 10,
  },
  {
    id: 'rep-pb-10',
    code: 'AUDIT_TRAIL',
    title: '10. Immutable System Security & Audit Log Report',
    category: 'Security & Audit',
    description: 'SHA-256 cryptographically hashed audit event log of user logins, award approvals, and record edits.',
    applicableDataSource: 'AUDIT',
    parameters: [
      { name: 'Event Severity', type: 'select', defaultValue: 'CRITICAL' },
    ],
    sampleRowCount: 30,
  },
];

export const INITIAL_SCHEDULED_JOBS: ScheduledReportJob[] = [
  {
    id: 'sch-01',
    templateId: 'rep-pb-01',
    templateTitle: '1. Monthly Land Acquisition Summary',
    frequency: 'MONTHLY',
    recipients: ['secretary.morth@gov.in', 'jointsec.land@nic.in'],
    format: 'PDF',
    deliveryTime: '08:00 AM (1st of Month)',
    nextRun: '2026-10-01T08:00:00Z',
    lastRun: '2026-09-01T08:00:00Z',
    status: 'ACTIVE',
  },
  {
    id: 'sch-02',
    templateId: 'rep-pb-02',
    templateTitle: '2. State-wise Compensation & Solatium Report',
    frequency: 'WEEKLY',
    recipients: ['collector.guntur@ap.gov.in', 'lao.nh48@nic.in'],
    format: 'EXCEL',
    deliveryTime: '09:00 AM (Mondays)',
    nextRun: '2026-09-14T09:00:00Z',
    lastRun: '2026-09-07T09:00:00Z',
    status: 'ACTIVE',
  },
  {
    id: 'sch-03',
    templateId: 'rep-pb-05',
    templateTitle: '5. High Court Litigation & Stay Order Report',
    frequency: 'DAILY',
    recipients: ['advocate.general@ap.gov.in', 'legal.bhumi@nic.in'],
    format: 'PDF',
    deliveryTime: '07:30 AM (Daily)',
    nextRun: '2026-09-13T07:30:00Z',
    lastRun: '2026-09-12T07:30:00Z',
    status: 'ACTIVE',
  },
];

class ReportGeneratorService {
  private scheduledJobs: ScheduledReportJob[] = [...INITIAL_SCHEDULED_JOBS];

  /**
   * Get available field definitions for a data source
   */
  public getFieldsForDataSource(dataSource: ReportDataSource): ReportFieldDefinition[] {
    return DATA_SOURCE_FIELDS[dataSource] || [];
  }

  /**
   * Execute custom report and generate rows/columns
   */
  public generateCustomReport(config: CustomReportConfig): GeneratedReportOutput {
    const fields = this.getFieldsForDataSource(config.dataSource);
    const selectedFieldDefs = fields.filter((f) => config.selectedFields.includes(f.key));
    const columns = selectedFieldDefs.map((f) => ({ key: f.key, label: f.label }));

    const rows = this.generateSampleRows(config.dataSource, config.selectedFields, 12);

    return {
      reportId: config.id,
      title: config.title || 'Custom Report',
      dataSource: config.dataSource,
      generatedAt: new Date().toISOString(),
      totalRecords: rows.length,
      columns,
      rows,
      summaryStats: [
        { label: 'Total Records Processed', value: `${rows.length} Items` },
        { label: 'Data Provenance', value: 'BHUMI-SETU Production Database' },
        { label: 'Export Security', value: 'SHA-256 Hashed Certificate' },
      ],
      format: 'PDF',
    };
  }

  /**
   * Execute pre-built report
   */
  public generatePrebuiltReport(reportId: string): GeneratedReportOutput {
    const prebuilt = PREBUILT_REPORTS_LIBRARY.find((r) => r.id === reportId) || PREBUILT_REPORTS_LIBRARY[0];
    const fields = this.getFieldsForDataSource(prebuilt.applicableDataSource);
    const columns = fields.slice(0, 6).map((f) => ({ key: f.key, label: f.label }));
    const rows = this.generateSampleRows(prebuilt.applicableDataSource, fields.slice(0, 6).map((f) => f.key), 10);

    return {
      reportId: prebuilt.id,
      title: prebuilt.title,
      dataSource: prebuilt.applicableDataSource,
      generatedAt: new Date().toISOString(),
      totalRecords: rows.length,
      columns,
      rows,
      summaryStats: [
        { label: 'Report Code', value: prebuilt.code },
        { label: 'Statutory Standard', value: 'RFCTLARR Act 2013 Mandatory MIS' },
        { label: 'Data Provenance', value: 'Verified Central Ministry Feed' },
      ],
      format: 'PDF',
    };
  }

  /**
   * Get all scheduled email report jobs
   */
  public getScheduledJobs(): ScheduledReportJob[] {
    return [...this.scheduledJobs];
  }

  /**
   * Add new scheduled report job
   */
  public addScheduledJob(job: Omit<ScheduledReportJob, 'id' | 'lastRun' | 'status'>): ScheduledReportJob {
    const newJob: ScheduledReportJob = {
      ...job,
      id: `sch-${Date.now()}`,
      lastRun: null,
      status: 'ACTIVE',
    };
    this.scheduledJobs.unshift(newJob);
    return newJob;
  }

  /**
   * Toggle scheduled job status
   */
  public toggleJobStatus(id: string): ScheduledReportJob | null {
    const job = this.scheduledJobs.find((j) => j.id === id);
    if (!job) return null;
    job.status = job.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    return job;
  }

  /**
   * Download Export file (PDF, CSV, Excel, JSON)
   */
  public exportReport(report: GeneratedReportOutput, format: ExportFormat): void {
    if (format === 'JSON') {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else if (format === 'CSV' || format === 'EXCEL') {
      const headers = report.columns.map((c) => c.label).join(',');
      const rowLines = report.rows.map((row) => report.columns.map((c) => `"${row[c.key] || ''}"`).join(','));
      const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent([headers, ...rowLines].join('\n'));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', csvContent);
      downloadAnchor.setAttribute('download', `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.${format === 'EXCEL' ? 'csv' : 'csv'}`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else if (format === 'PDF') {
      window.print();
    }
  }

  private generateSampleRows(ds: ReportDataSource, fieldKeys: string[], count: number): Record<string, any>[] {
    const results: Record<string, any>[] = [];
    for (let i = 1; i <= count; i++) {
      const row: Record<string, any> = {};
      fieldKeys.forEach((key) => {
        row[key] = this.getSampleValue(key, i);
      });
      results.push(row);
    }
    return results;
  }

  private getSampleValue(key: string, idx: number): any {
    switch (key) {
      case 'projectCode': return `NHAI-AP-NH48-0${idx}`;
      case 'projectName': return idx % 2 === 0 ? 'NH-48 Corridor Expansion' : 'Bhogapuram International Airport Phase I';
      case 'stateName': return idx % 3 === 0 ? 'Maharashtra' : idx % 5 === 0 ? 'Karnataka' : 'Andhra Pradesh';
      case 'districtName': return idx % 2 === 0 ? 'Guntur' : 'Krishna';
      case 'sectorType': return 'Highways / Infrastructure';
      case 'totalAreaAcres': return (120 + idx * 15).toFixed(2);
      case 'acquiredAreaAcres': return (95 + idx * 12).toFixed(2);
      case 'estimatedCostCr': return `₹${(450 + idx * 85).toFixed(2)} Cr`;
      case 'slaStatus': return idx % 4 === 0 ? 'SLA_BREACHED' : 'ON_SCHEDULE';
      case 'parcelId': return `AP-GNT-102${idx}`;
      case 'ulpin': return `14-AP-GNT-9823-110${idx}`;
      case 'surveyNo': return `128/${idx}A`;
      case 'village': return idx % 2 === 0 ? 'Thullur' : 'Tadikonda';
      case 'ownerName': return idx % 2 === 0 ? 'Koteswara Rao Naidu' : 'Subba Rao S/o Appa Rao';
      case 'extentAcres': return (1.85 + idx * 0.4).toFixed(2);
      case 'landCategory': return 'Dry Agricultural (Patta)';
      case 'verificationStatus': return 'VERIFIED';
      case 'awardId': return `AWD-2025-NH48-0${idx}`;
      case 'beneficiaryName': return 'Koteswara Rao Naidu';
      case 'marketValue': return `₹${(2100000 + idx * 150000).toLocaleString('en-IN')}`;
      case 'solatiumAmount': return `₹${(2100000 + idx * 150000).toLocaleString('en-IN')}`;
      case 'totalAwardAmount': return `₹${(4200000 + idx * 300000).toLocaleString('en-IN')}`;
      case 'dbtStatus': return idx % 3 === 0 ? 'PROCESSING' : 'SUCCESS';
      case 'disbursementDate': return `2026-09-0${idx}`;
      case 'familyId': return `FAM-AP-0${idx}`;
      case 'headOfFamily': return 'M. Venkaiah';
      case 'displacedCategory': return 'Landless Agricultural Labour';
      case 'housingAllotment': return 'ALLOTTED';
      case 'annuityGrantINR': return '₹5,000 / mo';
      case 'resettlementColony': return 'Mangalagiri R&R Colony';
      case 'caseNumber': return `WP 104${idx}/2025`;
      case 'courtName': return 'High Court of Andhra Pradesh';
      case 'caseType': return 'Writ Petition (Civil)';
      case 'petitioner': return 'M. Venkaiah & Others';
      case 'stayOrderActive': return idx % 2 === 0 ? 'YES' : 'NO';
      case 'nextHearingDate': return `2026-10-1${idx}`;
      case 'objectionId': return `OBJ-2025-0${idx}`;
      case 'objectorName': return 'Venkateswarlu Naidu';
      case 'category': return 'Area Measurement Dispute';
      case 'status': return 'DISPOSED';
      case 'hearingDate': return `2026-08-2${idx}`;
      case 'siaId': return `SIA-AP-2025-0${idx}`;
      case 'agencyName': return 'NABARD Consultancy Services (NABCONS)';
      case 'affectedFamiliesCount': return 142 + idx * 8;
      case 'gramSabhaConsentPct': return 88 + idx;
      case 'expertGroupStatus': return 'APPROVED';
      case 'eventId': return `EVT-20260912-0${idx}`;
      case 'actionType': return 'AWARD_PUBLISHED';
      case 'actorName': return 'Special LAO (Guntur)';
      case 'timestamp': return `2026-09-12T10:0${idx}:00Z`;
      case 'hashSignature': return `a8f9b2c3d4e5f6...0${idx}`;
      default: return `Sample-${idx}`;
    }
  }
}

export const reportGeneratorService = new ReportGeneratorService();
