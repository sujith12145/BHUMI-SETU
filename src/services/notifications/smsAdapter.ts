import { NotificationRecipient, NotificationStatus } from './notificationTypes';

export interface SMSSendResult {
  success: boolean;
  messageId: string;
  status: NotificationStatus;
  sentAt: string;
  deliveredAt: string;
  recipientPhone: string;
  renderedText: string;
  dltTemplateId: string;
  error?: string;
}

/**
 * Simulated MSG91 / DLT SMS Gateway Adapter
 * POST https://api.msg91.demo/v5/sms/send
 */
export class SMSAdapter {
  public static async sendSMS(
    recipient: NotificationRecipient,
    templateCode: string,
    smsTemplateText: string,
    params: Record<string, string | number>
  ): Promise<SMSSendResult> {
    const sentAt = new Date().toISOString();
    const phone = recipient.phone || '+91-9876543210';
    const dltTemplateId = `DLT-110716${Math.floor(1000000 + Math.random() * 9000000)}`;

    let text = smsTemplateText;
    Object.entries(params).forEach(([key, val]) => {
      text = text.replace(new RegExp(`{${key}}`, 'g'), String(val));
    });

    const messageId = `MSG91-SMS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const deliveredAt = new Date(Date.now() + 1200).toISOString();

    console.log(`[SMS MSG91 MOCK] Sent to ${phone} [DLT: ${dltTemplateId}]:\n${text}`);

    return {
      success: true,
      messageId,
      status: 'DELIVERED',
      sentAt,
      deliveredAt,
      recipientPhone: phone,
      renderedText: text,
      dltTemplateId,
    };
  }
}
