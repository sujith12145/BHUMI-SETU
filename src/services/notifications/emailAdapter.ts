import { NotificationRecipient, NotificationStatus } from './notificationTypes';

export interface EmailSendResult {
  success: boolean;
  messageId: string;
  status: NotificationStatus;
  sentAt: string;
  deliveredAt: string;
  recipientEmail: string;
  subject: string;
  htmlBody: string;
  error?: string;
}

/**
 * SMTP / Nodemailer Email Dispatcher Adapter
 */
export class EmailAdapter {
  public static async sendEmail(
    recipient: NotificationRecipient,
    subjectTemplate: string,
    bodyTemplate: string,
    params: Record<string, string | number>
  ): Promise<EmailSendResult> {
    const sentAt = new Date().toISOString();
    const email = recipient.email || `${recipient.name.toLowerCase().replace(/\s+/g, '.')}@gov.in`;

    let subject = subjectTemplate;
    let body = bodyTemplate;

    Object.entries(params).forEach(([key, val]) => {
      subject = subject.replace(new RegExp(`{${key}}`, 'g'), String(val));
      body = body.replace(new RegExp(`{${key}}`, 'g'), String(val));
    });

    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #0f172a; color: #f8fafc; margin: 0; padding: 20px; }
          .card { background-color: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 24px; max-width: 600px; margin: 0 auto; }
          .header { border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
          .title { font-size: 20px; font-weight: bold; color: #38bdf8; margin: 0; }
          .subtitle { font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
          .content { font-size: 14px; line-height: 1.6; color: #cbd5e1; margin-bottom: 24px; }
          .footer { border-top: 1px solid #334155; pt-4; font-size: 11px; color: #64748b; text-align: center; margin-top: 24px; padding-top: 12px; }
          .badge { display: inline-block; background-color: #0369a1; color: #e0f2fe; font-size: 10px; font-weight: bold; padding: 2px 8px; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="header">
            <div>
              <h1 class="title">BHUMI-SETU (भूमि-सेतु)</h1>
              <div class="subtitle">Ministry of Rural Development & Land Resources</div>
            </div>
            <span class="badge">OFFICIAL NOTICE</span>
          </div>
          <div class="content">
            <p>Dear <strong>${recipient.name}</strong>,</p>
            <div>${body}</div>
            <p style="margin-top: 20px;">For details and tracking, visit the official portal at <a href="https://bhumisetu.gov.in" style="color: #38bdf8;">bhumisetu.gov.in</a>.</p>
          </div>
          <div class="footer">
            RFCTLARR Act 2013 Statutory Compliance Communication • Automated System Notice
          </div>
        </div>
      </body>
      </html>
    `;

    const messageId = `<${Date.now()}.${Math.random().toString(36).substring(2, 8)}@bhumisetu.gov.in>`;
    const deliveredAt = new Date(Date.now() + 600).toISOString();

    console.log(`[SMTP EMAIL MOCK] Sent to ${email} (${subject}):\n${messageId}`);

    return {
      success: true,
      messageId,
      status: 'DELIVERED',
      sentAt,
      deliveredAt,
      recipientEmail: email,
      subject,
      htmlBody,
    };
  }
}
