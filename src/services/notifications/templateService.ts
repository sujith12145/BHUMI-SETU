import { NotificationTemplate, TemplateCode } from './notificationTypes';

const SEEDED_TEMPLATES: NotificationTemplate[] = [
  {
    id: 'tmpl-01',
    code: 'OBJ_REGISTERED',
    name: 'Objection Registered (Section 15)',
    category: 'LEGAL',
    subject: 'BHUMI-SETU: Objection Acknowledgement Ref #{objection_id}',
    body: 'Your objection regarding Survey No. <strong>{survey_no}</strong> in Project <strong>{project_name}</strong> has been registered successfully. Case Ref: <strong>{objection_id}</strong>. Assigned SLAO: <strong>{officer_name}</strong>.',
    whatsappBody: '📌 *BHUMI-SETU OBJECTION ACKNOWLEDGEMENT*\nDear *{citizen_name}*,\n\nYour objection for Survey No. *{survey_no}* under Project *{project_name}* is registered.\n\n🆔 *Ref ID:* {objection_id}\n👨‍💼 *Assigned SLAO:* {officer_name}\n📅 *Hearing Target:* Within 30 Days\n\nTrack status: https://bhumisetu.gov.in/track?id={objection_id}',
    smsBody: 'BHUMI-SETU: Objection Ref {objection_id} for Survey {survey_no} registered. Assigned SLAO {officer_name}. Track at bhumisetu.gov.in',
    language: 'en',
    variables: ['citizen_name', 'survey_no', 'project_name', 'objection_id', 'officer_name'],
    active: true,
  },
  {
    id: 'tmpl-02',
    code: 'HEARING_SCHEDULED',
    name: 'Objection Hearing Scheduled',
    category: 'LEGAL',
    subject: 'NOTICE: Public Hearing Notice for Survey #{survey_no} on {hearing_date}',
    body: 'Notice under Section 15(2): A formal public hearing for Survey No. <strong>{survey_no}</strong> is scheduled on <strong>{hearing_date}</strong> at <strong>{venue}</strong> before Special Land Acquisition Officer <strong>{officer_name}</strong>.',
    whatsappBody: '⚖️ *BHUMI-SETU OFFICIAL HEARING NOTICE*\nDear *{citizen_name}*,\n\nPublic hearing for Survey No. *{survey_no}* is scheduled:\n📅 *Date & Time:* {hearing_date}\n📍 *Venue:* {venue}\n👨‍⚖️ *Presiding Officer:* {officer_name}\n\nPlease bring original land title documents and Aadhaar.',
    smsBody: 'BHUMI-SETU: Hearing for Survey {survey_no} scheduled on {hearing_date} at {venue} before SLAO {officer_name}. Bring original land title docs.',
    language: 'en',
    variables: ['citizen_name', 'survey_no', 'hearing_date', 'venue', 'officer_name'],
    active: true,
  },
  {
    id: 'tmpl-03',
    code: 'COMPENSATION_PAID',
    name: 'Compensation Disbursement Complete (DBT/PFMS)',
    category: 'COMPENSATION',
    subject: 'BHUMI-SETU: Compensation Credit Confirmation ₹{amount}',
    body: 'Compensation award of <strong>₹{amount}</strong> for Survey No. <strong>{survey_no}</strong> has been credited to your bank account via PFMS DBT. UTR Transaction Ref: <strong>{utr_number}</strong>.',
    whatsappBody: '💰 *BHUMI-SETU COMPENSATION DISBURSEMENT*\nDear *{citizen_name}*,\n\nCompensation award has been credited via PFMS Direct Benefit Transfer:\n💵 *Amount:* ₹{amount}\n🌾 *Survey No:* {survey_no}\n🏦 *Bank A/C:* {bank_account}\n🏛️ *PFMS UTR:* {utr_number}\n\nView e-Award Slip: https://bhumisetu.gov.in/award?id={utr_number}',
    smsBody: 'BHUMI-SETU: Compensation of Rs.{amount} for Survey {survey_no} credited to A/C {bank_account}. UTR: {utr_number}. PFMS Govt of India.',
    language: 'en',
    variables: ['citizen_name', 'amount', 'survey_no', 'bank_account', 'utr_number'],
    active: true,
  },
  {
    id: 'tmpl-04',
    code: 'RR_APPROVED',
    name: 'R&R Entitlement Allotment Approved',
    category: 'RR',
    subject: 'BHUMI-SETU: Rehabilitation & Resettlement Entitlement Approved',
    body: 'Your Rehabilitation & Resettlement (R&R) scheme entitlement of <strong>₹{rr_amount}</strong> and <strong>{housing_unit}</strong> for Project <strong>{project_name}</strong> has been approved by the District Collector.',
    whatsappBody: '🏡 *BHUMI-SETU R&R SCHEME APPROVED*\nDear *{citizen_name}*,\n\nYour R&R Entitlement Package is approved:\n🏠 *Resettlement Allotment:* {housing_unit}\n💵 *Grant Amount:* ₹{rr_amount}\n📋 *Approval Ref:* {rr_approval_id}\n\nContact R&R Officer: {officer_name} ({phone})',
    smsBody: 'BHUMI-SETU: R&R entitlement approved. Grant Rs.{rr_amount} + Unit {housing_unit}. Ref: {rr_approval_id}. Visit R&R Desk.',
    language: 'en',
    variables: ['citizen_name', 'housing_unit', 'rr_amount', 'project_name', 'rr_approval_id', 'officer_name', 'phone'],
    active: true,
  },
  {
    id: 'tmpl-05',
    code: 'POSSESSION_NOTICE',
    name: 'Land Possession Handover Notice (Section 38)',
    category: 'LEGAL',
    subject: 'STATUTORY NOTICE: Land Handover Notice under Section 38 - Survey #{survey_no}',
    body: 'Notice under Section 38 of RFCTLARR Act 2013: Possession of Survey No. <strong>{survey_no}</strong> ({area_acres} Acres) will be taken by the Requisitioning Body on <strong>{possession_date}</strong> following full compensation disbursement.',
    whatsappBody: '📜 *BHUMI-SETU LAND POSSESSION NOTICE*\nNotice under Section 38 RFCTLARR Act:\n\n🌾 *Survey No:* {survey_no}\n📐 *Area:* {area_acres} Acres\n📅 *Handover Date:* {possession_date}\n🏛️ *Acquiring Body:* {acquiring_dept}\n\nFull compensation has been transferred to PFMS escrow.',
    smsBody: 'BHUMI-SETU: Section 38 Notice. Possession of Survey {survey_no} ({area_acres} Acres) scheduled on {possession_date}. SLAO Office.',
    language: 'en',
    variables: ['survey_no', 'area_acres', 'possession_date', 'acquiring_dept'],
    active: true,
  },
  {
    id: 'tmpl-06',
    code: 'SLA_BREACH_ALERT',
    name: 'SLA Breach Warning & Delay Escalation',
    category: 'SLA',
    subject: 'URGENT SLA BREACH: Workflow Stage "{stage_name}" Delayed by {overdue_days} Days',
    body: 'CRITICAL ALERT: Workflow stage <strong>{stage_name}</strong> for Project <strong>{project_name}</strong> is overdue by <strong>{overdue_days} days</strong>. Responsible Officer: <strong>{officer_name}</strong>.',
    whatsappBody: '⚠️ *BHUMI-SETU SLA BREACH ESCALATION*\nATTN: *{officer_name}*\n\nWorkflow stage delay detected:\n📌 *Stage:* {stage_name}\n🏗️ *Project:* {project_name}\n⏳ *Overdue:* {overdue_days} Days\n🚨 *Action Required:* Submit justification within 24 hours.',
    smsBody: 'BHUMI-SETU ALERT: SLA breach in stage {stage_name} ({overdue_days} days overdue). Officer {officer_name}. Action required within 24h.',
    language: 'en',
    variables: ['stage_name', 'project_name', 'overdue_days', 'officer_name'],
    active: true,
  },
  {
    id: 'tmpl-07',
    code: 'RISK_ESCALATION',
    name: 'High Risk Litigation / Stay Order Escalation',
    category: 'LEGAL',
    subject: 'HIGH RISK ESCALATION: High Court Stay Order Linked to Parcel #{survey_no}',
    body: 'Risk Engine Alert: High Court stay order WP <strong>{case_no}</strong> has been linked to Survey No. <strong>{survey_no}</strong>. Impact score increased to HIGH. District Collector notified.',
    whatsappBody: '🚨 *BHUMI-SETU LEGAL RISK ESCALATION*\nDistrict Collector Alert:\n\n⚖️ *Case No:* {case_no}\n🌾 *Parcel:* {survey_no}\n🏛️ *Court:* {court_name}\n⚡ *Impact:* Project Timeline Delayed by ~90 Days\n\nReview Case: https://bhumisetu.gov.in/legal/cases',
    smsBody: 'BHUMI-SETU: Stay Order Alert. Case {case_no} linked to Survey {survey_no} in {court_name}. High Risk flagged.',
    language: 'en',
    variables: ['case_no', 'survey_no', 'court_name'],
    active: true,
  },
  {
    id: 'tmpl-08',
    code: 'GRIEVANCE_RESOLVED',
    name: 'Citizen Grievance Resolution Confirmation',
    category: 'SYSTEM',
    subject: 'BHUMI-SETU: Grievance Ref #{grievance_id} Resolved',
    body: 'Your grievance regarding <strong>{subject_summary}</strong> (Ref: <strong>{grievance_id}</strong>) has been investigated and resolved by SLAO <strong>{officer_name}</strong>.',
    whatsappBody: '✅ *BHUMI-SETU GRIEVANCE RESOLVED*\nDear *{citizen_name}*,\n\nYour grievance has been resolved:\n🆔 *Grievance ID:* {grievance_id}\n📝 *Summary:* {subject_summary}\n👨‍💼 *Resolved By:* {officer_name}\n\nView Resolution Report: https://bhumisetu.gov.in/grievance?id={grievance_id}',
    smsBody: 'BHUMI-SETU: Grievance {grievance_id} resolved by SLAO {officer_name}. View details on bhumisetu.gov.in',
    language: 'en',
    variables: ['citizen_name', 'grievance_id', 'subject_summary', 'officer_name'],
    active: true,
  },
];

export class TemplateService {
  private static templates: NotificationTemplate[] = [...SEEDED_TEMPLATES];

  public static getTemplates(): NotificationTemplate[] {
    return [...this.templates];
  }

  public static getTemplateByCode(code: TemplateCode): NotificationTemplate | undefined {
    return this.templates.find((t) => t.code === code);
  }

  public static updateTemplate(updated: NotificationTemplate): void {
    const idx = this.templates.findIndex((t) => t.code === updated.code);
    if (idx !== -1) {
      this.templates[idx] = { ...updated };
    } else {
      this.templates.push(updated);
    }
  }

  public static toggleActive(code: TemplateCode): void {
    const tmpl = this.templates.find((t) => t.code === code);
    if (tmpl) {
      tmpl.active = !tmpl.active;
    }
  }
}
