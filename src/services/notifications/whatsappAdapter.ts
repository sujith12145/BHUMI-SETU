import { NotificationRecipient, NotificationStatus } from './notificationTypes';

export interface WhatsAppSendResult {
  success: boolean;
  messageId: string;
  status: NotificationStatus;
  sentAt: string;
  deliveredAt: string;
  recipientPhone: string;
  renderedText: string;
  error?: string;
}

/**
 * Simulated WhatsApp Cloud API Adapter (Twilio / Meta Graph API)
 * POST https://api.whatsapp.demo/v1/messages/send
 */
export class WhatsAppAdapter {
  private static API_ENDPOINT = 'https://api.whatsapp.demo/v1/messages/send';

  public static async sendMessage(
    recipient: NotificationRecipient,
    templateCode: string,
    formattedText: string,
    params: Record<string, string | number>
  ): Promise<WhatsAppSendResult> {
    const sentAt = new Date().toISOString();
    const phone = recipient.phone || '+91-9876543210';

    // Verify WhatsApp Opt-In
    if (recipient.whatsappOptIn === false) {
      return {
        success: false,
        messageId: `WA-ERR-${Date.now()}`,
        status: 'FAILED',
        sentAt,
        deliveredAt: sentAt,
        recipientPhone: phone,
        renderedText: formattedText,
        error: 'Recipient has opted out of WhatsApp communications (Consent Required under IT Act).',
      };
    }

    // Simulate API network roundtrip
    const randomSeq = Math.floor(100000 + Math.random() * 900000);
    const messageId = `WAMID.HBgL${randomSeq}AXZ908`;

    // Render variables into template
    let text = formattedText;
    Object.entries(params).forEach(([key, val]) => {
      text = text.replace(new RegExp(`{${key}}`, 'g'), String(val));
    });

    const deliveredTime = new Date(Date.now() + 800).toISOString();

    console.log(`[WHATSAPP API MOCK] Sent to ${phone} via Meta Cloud API (${messageId}):\n${text}`);

    return {
      success: true,
      messageId,
      status: 'DELIVERED',
      sentAt,
      deliveredAt: deliveredTime,
      recipientPhone: phone,
      renderedText: text,
    };
  }
}
