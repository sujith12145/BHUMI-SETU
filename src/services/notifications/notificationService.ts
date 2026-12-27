import {
  NotificationChannel,
  NotificationLogItem,
  NotificationPreference,
  NotificationPriority,
  NotificationRecipient,
  NotificationStatus,
  SendNotificationPayload,
  TemplateCode,
} from './notificationTypes';
import { TemplateService } from './templateService';
import { WhatsAppAdapter } from './whatsappAdapter';
import { SMSAdapter } from './smsAdapter';
import { EmailAdapter } from './emailAdapter';

const SEEDED_PREFERENCES: NotificationPreference[] = [
  {
    id: 'pref-01',
    userId: 'user-collector-01',
    userName: 'K. V. Subba Rao (Collector)',
    channels: { WHATSAPP: true, SMS: true, EMAIL: true, IN_APP: true, PUSH: false },
    language: 'en',
    frequency: 'IMMEDIATE',
    whatsappOptIn: true,
    phoneNumber: '+91-9848022334',
    emailAddress: 'collector.guntur@ap.gov.in',
  },
  {
    id: 'pref-02',
    userId: 'user-citizen-01',
    userName: 'Ramesh Kumar (Landowner)',
    channels: { WHATSAPP: true, SMS: true, EMAIL: false, IN_APP: true, PUSH: false },
    language: 'hi',
    frequency: 'IMMEDIATE',
    whatsappOptIn: true,
    phoneNumber: '+91-9876543210',
    emailAddress: 'ramesh.landowner@gmail.com',
  },
];

const SEEDED_LOGS: NotificationLogItem[] = [
  {
    id: 'ntf-101',
    templateCode: 'COMPENSATION_PAID',
    templateName: 'Compensation Disbursement Complete',
    recipientId: 'cit-101',
    recipientName: 'Ramesh Kumar',
    recipientContact: '+91-9876543210',
    recipientType: 'CITIZEN',
    channel: 'WHATSAPP',
    priority: 'HIGH',
    content: '💰 BHUMI-SETU COMPENSATION DISBURSEMENT\nDear Ramesh Kumar,\nCompensation award of ₹18,40,000 for Survey No. 128/2A has been credited via PFMS DBT.\nUTR: PFMS2026091299881',
    status: 'DELIVERED',
    sentAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    deliveredAt: new Date(Date.now() - 3600000 * 2 + 1200).toISOString(),
    messageId: 'WAMID.HBgL984210AXZ908',
    projectId: 'proj-nh48',
    parcelId: 'AP-GNT-0128',
  },
  {
    id: 'ntf-102',
    templateCode: 'OBJ_REGISTERED',
    templateName: 'Objection Registered (Section 15)',
    recipientId: 'cit-102',
    recipientName: 'Venkata Swamy',
    recipientContact: '+91-9440123456',
    recipientType: 'LANDOWNER',
    channel: 'SMS',
    priority: 'MEDIUM',
    content: 'BHUMI-SETU: Objection Ref OBJ-2026-0881 for Survey 142/7 registered. Assigned SLAO K. V. Subba Rao. Track at bhumisetu.gov.in',
    status: 'DELIVERED',
    sentAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    deliveredAt: new Date(Date.now() - 3600000 * 5 + 2500).toISOString(),
    messageId: 'MSG91-SMS-172612345-881',
    projectId: 'proj-nh48',
  },
  {
    id: 'ntf-103',
    templateCode: 'HEARING_SCHEDULED',
    templateName: 'Objection Hearing Scheduled',
    recipientId: 'cit-101',
    recipientName: 'Ramesh Kumar',
    recipientContact: 'ramesh.landowner@gmail.com',
    recipientType: 'CITIZEN',
    channel: 'EMAIL',
    priority: 'HIGH',
    subject: 'NOTICE: Public Hearing Notice for Survey #128/2A on 25-Sep-2026',
    content: 'Notice under Section 15(2): A formal public hearing for Survey No. 128/2A is scheduled on 25-Sep-2026 at Collectorate Office Guntur before SLAO.',
    status: 'DELIVERED',
    sentAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    deliveredAt: new Date(Date.now() - 3600000 * 12 + 800).toISOString(),
    messageId: '<172612000.abc123@bhumisetu.gov.in>',
    projectId: 'proj-nh48',
  },
  {
    id: 'ntf-104',
    templateCode: 'SLA_BREACH_ALERT',
    templateName: 'SLA Breach Warning & Delay Escalation',
    recipientId: 'off-201',
    recipientName: 'K. V. Subba Rao (SLAO)',
    recipientContact: '+91-9848022334',
    recipientType: 'OFFICER',
    channel: 'IN_APP',
    priority: 'CRITICAL',
    content: '⚠️ SLA BREACH: Workflow stage "Objections Hearing" for NH-48 Expansion delayed by 4 Days. Immediate action required.',
    status: 'SENT',
    sentAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    messageId: 'INAPP-MSG-9081',
    projectId: 'proj-nh48',
  },
  {
    id: 'ntf-105',
    templateCode: 'RR_APPROVED',
    templateName: 'R&R Entitlement Allotment Approved',
    recipientId: 'cit-103',
    recipientName: 'Anitha Devi',
    recipientContact: '+91-9988776655',
    recipientType: 'BENEFICIARY',
    channel: 'WHATSAPP',
    priority: 'HIGH',
    content: '🏡 BHUMI-SETU R&R SCHEME APPROVED\nDear Anitha Devi,\nYour R&R Entitlement Package is approved:\n🏠 Unit: Plot 42, Amaravati Housing Colony\n💵 Grant: ₹5,00,000',
    status: 'READ',
    sentAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    deliveredAt: new Date(Date.now() - 3600000 * 24 + 1100).toISOString(),
    readAt: new Date(Date.now() - 3600000 * 22).toISOString(),
    messageId: 'WAMID.HBgL881900AXZ112',
    projectId: 'proj-nh48',
  },
];

export class NotificationService {
  private static logs: NotificationLogItem[] = [...SEEDED_LOGS];
  private static preferences: NotificationPreference[] = [...SEEDED_PREFERENCES];

  public static getLogs(): NotificationLogItem[] {
    return [...this.logs];
  }

  public static getInAppNotifications(recipientId?: string): NotificationLogItem[] {
    return this.logs.filter((l) => l.channel === 'IN_APP');
  }

  public static getUnreadInAppCount(): number {
    return this.logs.filter((l) => l.channel === 'IN_APP' && l.status !== 'READ').length;
  }

  public static markAsRead(id: string): void {
    const item = this.logs.find((l) => l.id === id);
    if (item) {
      item.status = 'READ';
      item.readAt = new Date().toISOString();
    }
  }

  public static markAllInAppAsRead(): void {
    const now = new Date().toISOString();
    this.logs.forEach((l) => {
      if (l.channel === 'IN_APP' && l.status !== 'READ') {
        l.status = 'READ';
        l.readAt = now;
      }
    });
  }

  public static getPreferences(userId: string): NotificationPreference {
    const pref = this.preferences.find((p) => p.userId === userId);
    if (pref) return { ...pref };

    return {
      id: `pref-${Date.now()}`,
      userId,
      userName: 'Current User',
      channels: { WHATSAPP: true, SMS: true, EMAIL: true, IN_APP: true, PUSH: false },
      language: 'en',
      frequency: 'IMMEDIATE',
      whatsappOptIn: true,
      phoneNumber: '+91-9876543210',
      emailAddress: 'user@bhumisetu.gov.in',
    };
  }

  public static updatePreferences(updated: NotificationPreference): void {
    const idx = this.preferences.findIndex((p) => p.userId === updated.userId);
    if (idx !== -1) {
      this.preferences[idx] = { ...updated };
    } else {
      this.preferences.push(updated);
    }
  }

  /**
   * Main Dispatch Router
   */
  public static async send(payload: SendNotificationPayload): Promise<NotificationLogItem[]> {
    const template = TemplateService.getTemplateByCode(payload.templateCode);
    if (!template || !template.active) {
      console.warn(`[NOTIFICATION ENGINE] Template ${payload.templateCode} is inactive or missing.`);
      return [];
    }

    const recipientPref = this.getPreferences(payload.recipient.id);
    const channelsToUse = payload.channels || (Object.keys(recipientPref.channels).filter((c) => recipientPref.channels[c as NotificationChannel]) as NotificationChannel[]);

    const priority: NotificationPriority = payload.priority || 'MEDIUM';
    const newLogs: NotificationLogItem[] = [];

    for (const ch of channelsToUse) {
      const logId = `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      if (ch === 'WHATSAPP') {
        const result = await WhatsAppAdapter.sendMessage(
          payload.recipient,
          template.code,
          template.whatsappBody,
          payload.params
        );

        const item: NotificationLogItem = {
          id: logId,
          templateCode: template.code,
          templateName: template.name,
          recipientId: payload.recipient.id,
          recipientName: payload.recipient.name,
          recipientContact: result.recipientPhone,
          recipientType: payload.recipient.type,
          channel: 'WHATSAPP',
          priority,
          content: result.renderedText,
          status: result.status,
          sentAt: result.sentAt,
          deliveredAt: result.deliveredAt,
          error: result.error,
          messageId: result.messageId,
          projectId: payload.projectId,
          parcelId: payload.parcelId,
        };

        this.logs.unshift(item);
        newLogs.push(item);
      } else if (ch === 'SMS') {
        const result = await SMSAdapter.sendSMS(
          payload.recipient,
          template.code,
          template.smsBody,
          payload.params
        );

        const item: NotificationLogItem = {
          id: logId,
          templateCode: template.code,
          templateName: template.name,
          recipientId: payload.recipient.id,
          recipientName: payload.recipient.name,
          recipientContact: result.recipientPhone,
          recipientType: payload.recipient.type,
          channel: 'SMS',
          priority,
          content: result.renderedText,
          status: result.status,
          sentAt: result.sentAt,
          deliveredAt: result.deliveredAt,
          messageId: result.messageId,
          projectId: payload.projectId,
          parcelId: payload.parcelId,
        };

        this.logs.unshift(item);
        newLogs.push(item);
      } else if (ch === 'EMAIL') {
        const result = await EmailAdapter.sendEmail(
          payload.recipient,
          template.subject,
          template.body,
          payload.params
        );

        const item: NotificationLogItem = {
          id: logId,
          templateCode: template.code,
          templateName: template.name,
          recipientId: payload.recipient.id,
          recipientName: payload.recipient.name,
          recipientContact: result.recipientEmail,
          recipientType: payload.recipient.type,
          channel: 'EMAIL',
          priority,
          subject: result.subject,
          content: result.htmlBody,
          status: result.status,
          sentAt: result.sentAt,
          deliveredAt: result.deliveredAt,
          messageId: result.messageId,
          projectId: payload.projectId,
          parcelId: payload.parcelId,
        };

        this.logs.unshift(item);
        newLogs.push(item);
      } else if (ch === 'IN_APP') {
        let content = template.body;
        Object.entries(payload.params).forEach(([k, v]) => {
          content = content.replace(new RegExp(`{${k}}`, 'g'), String(v));
        });
        // Strip HTML tags for in-app simple view
        content = content.replace(/<[^>]*>?/gm, '');

        const item: NotificationLogItem = {
          id: logId,
          templateCode: template.code,
          templateName: template.name,
          recipientId: payload.recipient.id,
          recipientName: payload.recipient.name,
          recipientContact: 'In-App Portal',
          recipientType: payload.recipient.type,
          channel: 'IN_APP',
          priority,
          content,
          status: 'SENT',
          sentAt: new Date().toISOString(),
          messageId: `INAPP-${Date.now()}`,
          projectId: payload.projectId,
          parcelId: payload.parcelId,
        };

        this.logs.unshift(item);
        newLogs.push(item);
      } else if (ch === 'PUSH') {
        let content = template.smsBody;
        Object.entries(payload.params).forEach(([k, v]) => {
          content = content.replace(new RegExp(`{${k}}`, 'g'), String(v));
        });

        const item: NotificationLogItem = {
          id: logId,
          templateCode: template.code,
          templateName: template.name,
          recipientId: payload.recipient.id,
          recipientName: payload.recipient.name,
          recipientContact: 'Firebase Push Token',
          recipientType: payload.recipient.type,
          channel: 'PUSH',
          priority,
          content,
          status: 'DELIVERED',
          sentAt: new Date().toISOString(),
          deliveredAt: new Date(Date.now() + 500).toISOString(),
          messageId: `FCM-${Date.now()}`,
          projectId: payload.projectId,
          parcelId: payload.parcelId,
        };

        this.logs.unshift(item);
        newLogs.push(item);
      }
    }

    return newLogs;
  }
}
