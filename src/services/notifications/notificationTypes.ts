export type NotificationChannel = 'WHATSAPP' | 'SMS' | 'EMAIL' | 'IN_APP' | 'PUSH';

export type NotificationStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';

export type NotificationPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type RecipientType = 'CITIZEN' | 'LANDOWNER' | 'OFFICER' | 'ADMIN' | 'BENEFICIARY';

export interface NotificationRecipient {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  type: RecipientType;
  preferredLanguage?: 'en' | 'hi' | 'te' | 'ta' | 'mr';
  whatsappOptIn?: boolean;
}

export type TemplateCode =
  | 'OBJ_REGISTERED'
  | 'HEARING_SCHEDULED'
  | 'COMPENSATION_PAID'
  | 'RR_APPROVED'
  | 'POSSESSION_NOTICE'
  | 'SLA_BREACH_ALERT'
  | 'RISK_ESCALATION'
  | 'GRIEVANCE_RESOLVED';

export interface NotificationTemplate {
  id: string;
  code: TemplateCode;
  name: string;
  subject: string; // Email Subject
  body: string; // Default/Email Body (HTML/Text with variables)
  whatsappBody: string; // WhatsApp formatted text (bold with *, params)
  smsBody: string; // DLT registered SMS template text
  language: 'en' | 'hi' | 'te' | 'ta' | 'mr';
  variables: string[]; // e.g. ['citizen_name', 'survey_no', 'amount', 'date']
  active: boolean;
  category: 'LEGAL' | 'COMPENSATION' | 'RR' | 'SLA' | 'SYSTEM';
}

export interface NotificationLogItem {
  id: string;
  templateCode: TemplateCode;
  templateName: string;
  recipientId: string;
  recipientName: string;
  recipientContact: string; // phone or email
  recipientType: RecipientType;
  channel: NotificationChannel;
  priority: NotificationPriority;
  subject?: string;
  content: string;
  status: NotificationStatus;
  sentAt: string;
  deliveredAt?: string;
  readAt?: string;
  error?: string;
  messageId?: string; // e.g. WAMID / MSG91 ID / SMTP MsgId
  projectId?: string;
  parcelId?: string;
  metadata?: Record<string, any>;
}

export interface NotificationPreference {
  id: string;
  userId: string;
  userName: string;
  channels: Record<NotificationChannel, boolean>;
  language: 'en' | 'hi' | 'te' | 'ta' | 'mr';
  frequency: 'IMMEDIATE' | 'DAILY_DIGEST';
  whatsappOptIn: boolean;
  phoneNumber: string;
  emailAddress: string;
}

export interface SendNotificationPayload {
  templateCode: TemplateCode;
  recipient: NotificationRecipient;
  params: Record<string, string | number>;
  channels?: NotificationChannel[];
  priority?: NotificationPriority;
  projectId?: string;
  parcelId?: string;
}
