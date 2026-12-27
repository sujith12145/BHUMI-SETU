import { NotificationRecipient, SendNotificationPayload } from './notificationTypes';
import { NotificationService } from './notificationService';

export class NotificationTriggerService {
  /**
   * 1. Objection Registered Trigger -> Notifies Objector & Officer via WhatsApp, SMS, In-App
   */
  public static async onObjectionRegistered(data: {
    objectionId: string;
    surveyNo: string;
    projectName: string;
    citizenName: string;
    citizenPhone: string;
    citizenEmail?: string;
    officerName: string;
    officerId: string;
  }) {
    const citizenRecipient: NotificationRecipient = {
      id: `cit-${data.objectionId}`,
      name: data.citizenName,
      phone: data.citizenPhone,
      email: data.citizenEmail,
      type: 'CITIZEN',
      whatsappOptIn: true,
    };

    const payload: SendNotificationPayload = {
      templateCode: 'OBJ_REGISTERED',
      recipient: citizenRecipient,
      params: {
        citizen_name: data.citizenName,
        survey_no: data.surveyNo,
        project_name: data.projectName,
        objection_id: data.objectionId,
        officer_name: data.officerName,
      },
      priority: 'MEDIUM',
    };

    return await NotificationService.send(payload);
  }

  /**
   * 2. Hearing Scheduled Trigger -> Notifies Citizen & SLAO
   */
  public static async onHearingScheduled(data: {
    surveyNo: string;
    hearingDate: string;
    venue: string;
    citizenName: string;
    citizenPhone: string;
    citizenEmail?: string;
    officerName: string;
  }) {
    const recipient: NotificationRecipient = {
      id: `cit-${data.surveyNo.replace(/\//g, '-')}`,
      name: data.citizenName,
      phone: data.citizenPhone,
      email: data.citizenEmail,
      type: 'CITIZEN',
      whatsappOptIn: true,
    };

    return await NotificationService.send({
      templateCode: 'HEARING_SCHEDULED',
      recipient,
      params: {
        citizen_name: data.citizenName,
        survey_no: data.surveyNo,
        hearing_date: data.hearingDate,
        venue: data.venue,
        officer_name: data.officerName,
      },
      priority: 'HIGH',
    });
  }

  /**
   * 3. Compensation Paid Trigger -> Notifies Beneficiary via WhatsApp, SMS, Email
   */
  public static async onCompensationPaid(data: {
    amount: number;
    surveyNo: string;
    citizenName: string;
    citizenPhone: string;
    citizenEmail?: string;
    bankAccount: string;
    utrNumber: string;
  }) {
    const recipient: NotificationRecipient = {
      id: `ben-${data.utrNumber}`,
      name: data.citizenName,
      phone: data.citizenPhone,
      email: data.citizenEmail,
      type: 'BENEFICIARY',
      whatsappOptIn: true,
    };

    return await NotificationService.send({
      templateCode: 'COMPENSATION_PAID',
      recipient,
      params: {
        citizen_name: data.citizenName,
        amount: data.amount.toLocaleString('en-IN'),
        survey_no: data.surveyNo,
        bank_account: data.bankAccount,
        utr_number: data.utrNumber,
      },
      priority: 'HIGH',
    });
  }

  /**
   * 4. R&R Entitlement Approved Trigger
   */
  public static async onRRApproved(data: {
    citizenName: string;
    citizenPhone: string;
    housingUnit: string;
    rrAmount: number;
    projectName: string;
    rrApprovalId: string;
    officerName: string;
    officerPhone: string;
  }) {
    const recipient: NotificationRecipient = {
      id: `rr-${data.rrApprovalId}`,
      name: data.citizenName,
      phone: data.citizenPhone,
      type: 'BENEFICIARY',
      whatsappOptIn: true,
    };

    return await NotificationService.send({
      templateCode: 'RR_APPROVED',
      recipient,
      params: {
        citizen_name: data.citizenName,
        housing_unit: data.housingUnit,
        rr_amount: data.rrAmount.toLocaleString('en-IN'),
        project_name: data.projectName,
        rr_approval_id: data.rrApprovalId,
        officer_name: data.officerName,
        phone: data.officerPhone,
      },
      priority: 'HIGH',
    });
  }

  /**
   * 5. SLA Breach Warning -> Notifies SLAO & Escalates to District Collector
   */
  public static async onSLABreach(data: {
    stageName: string;
    projectName: string;
    overdueDays: number;
    officerName: string;
    officerPhone: string;
    officerEmail?: string;
  }) {
    const recipient: NotificationRecipient = {
      id: `off-sla-${Date.now()}`,
      name: data.officerName,
      phone: data.officerPhone,
      email: data.officerEmail,
      type: 'OFFICER',
      whatsappOptIn: true,
    };

    return await NotificationService.send({
      templateCode: 'SLA_BREACH_ALERT',
      recipient,
      params: {
        stage_name: data.stageName,
        project_name: data.projectName,
        overdue_days: data.overdueDays,
        officer_name: data.officerName,
      },
      priority: 'CRITICAL',
    });
  }

  /**
   * 6. Grievance Status Change Trigger
   */
  public static async onGrievanceResolved(data: {
    citizenName: string;
    citizenPhone: string;
    grievanceId: string;
    subjectSummary: string;
    officerName: string;
  }) {
    const recipient: NotificationRecipient = {
      id: `grv-${data.grievanceId}`,
      name: data.citizenName,
      phone: data.citizenPhone,
      type: 'CITIZEN',
      whatsappOptIn: true,
    };

    return await NotificationService.send({
      templateCode: 'GRIEVANCE_RESOLVED',
      recipient,
      params: {
        citizen_name: data.citizenName,
        grievance_id: data.grievanceId,
        subject_summary: data.subjectSummary,
        officer_name: data.officerName,
      },
      priority: 'MEDIUM',
    });
  }
}
