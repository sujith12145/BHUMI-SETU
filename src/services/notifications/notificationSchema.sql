-- ====================================================================
-- BHUMI-SETU: MULTI-CHANNEL NOTIFICATIONS & WHATSAPP DDL SCHEMA
-- RFCTLARR Act 2013 Statutory Transparency Layer
-- ====================================================================

-- 1. Notification Templates Table
CREATE TABLE IF NOT EXISTS notification_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  whatsapp_body TEXT NOT NULL,
  sms_body TEXT NOT NULL,
  language VARCHAR(10) DEFAULT 'en',
  variables JSONB NOT NULL DEFAULT '[]'::jsonb,
  category VARCHAR(30) DEFAULT 'SYSTEM',
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notification_templates_code ON notification_templates(code);
CREATE INDEX IF NOT EXISTS idx_notification_templates_active ON notification_templates(active);

-- 2. Notifications Dispatch Audit Log Table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_code VARCHAR(50) REFERENCES notification_templates(code) ON DELETE SET NULL,
  recipient_id UUID NOT NULL,
  recipient_name VARCHAR(150),
  recipient_type VARCHAR(30) NOT NULL,
  recipient_contact VARCHAR(200) NOT NULL,
  channel VARCHAR(20) NOT NULL CHECK (channel IN ('WHATSAPP', 'SMS', 'EMAIL', 'IN_APP', 'PUSH')),
  priority VARCHAR(20) DEFAULT 'MEDIUM' CHECK (priority IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
  subject TEXT,
  content TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED')),
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMP WITH TIME ZONE,
  read_at TIMESTAMP WITH TIME ZONE,
  error TEXT,
  message_id VARCHAR(100),
  project_id VARCHAR(50),
  parcel_id VARCHAR(50),
  metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient_id ON notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_channel ON notifications(channel);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);
CREATE INDEX IF NOT EXISTS idx_notifications_sent_at ON notifications(sent_at DESC);

-- 3. Notification Preferences Table
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL,
  user_name VARCHAR(150),
  channels JSONB NOT NULL DEFAULT '{"WHATSAPP": true, "SMS": true, "EMAIL": true, "IN_APP": true, "PUSH": false}'::jsonb,
  language VARCHAR(10) DEFAULT 'en',
  frequency VARCHAR(20) DEFAULT 'IMMEDIATE' CHECK (frequency IN ('IMMEDIATE', 'DAILY_DIGEST')),
  whatsapp_opt_in BOOLEAN DEFAULT TRUE,
  phone_number VARCHAR(20),
  email_address VARCHAR(150),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notification_preferences_user_id ON notification_preferences(user_id);
