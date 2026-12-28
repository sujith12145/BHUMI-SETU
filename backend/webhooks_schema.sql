-- ============================================================================
-- BHUMI-SETU — WEBHOOK & EVENT-DRIVEN ARCHITECTURE SCHEMA
-- ============================================================================
-- Supporting 14 Domain Events, HMAC-SHA256 Signatures, 5-Attempt Backoff Retries,
-- Dead Letter Queue (DLQ), and Inbound Webhook Processing.
-- MVP uses PostgreSQL events & delivery tables.
-- Production scale-out recommendation: Apache Kafka / Redis Pub/Sub cluster.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DROP TABLE IF EXISTS dead_letter_queue CASCADE;
DROP TABLE IF EXISTS webhook_deliveries CASCADE;
DROP TABLE IF EXISTS webhook_subscriptions CASCADE;
DROP TABLE IF EXISTS events CASCADE;

-- 1. Events Table (Unified domain event bus store)
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(100) NOT NULL, -- e.g. project.created, parcel.acquired, compensation.paid
    entity_type VARCHAR(50) NOT NULL,  -- PROJECT, PARCEL, COMPENSATION, OBJECTION, RR, LEGAL, SYSTEM
    entity_id VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    triggered_by VARCHAR(100) NOT NULL DEFAULT 'SYSTEM',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_type ON events(event_type);
CREATE INDEX idx_events_entity ON events(entity_type, entity_id);
CREATE INDEX idx_events_created ON events(created_at);

-- 2. Webhook Subscriptions Table
CREATE TABLE webhook_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    url TEXT NOT NULL,
    event_types JSONB NOT NULL DEFAULT '[]'::jsonb, -- e.g. ["parcel.acquired", "possession.taken"]
    signing_key_ref VARCHAR(200), -- External key reference only
    headers JSONB DEFAULT '{}'::jsonb,
    active BOOLEAN DEFAULT FALSE,
    created_by VARCHAR(100) DEFAULT 'ADMIN',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wh_sub_active ON webhook_subscriptions(active);

-- 3. Webhook Deliveries Table (Outbound Delivery Audit Log)
CREATE TABLE webhook_deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES webhook_subscriptions(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    payload JSONB NOT NULL,
    response_status INTEGER, -- 200, 500, 404, etc.
    response_body TEXT,
    attempt_number INTEGER NOT NULL DEFAULT 1,
    delivered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    error TEXT
);

CREATE INDEX idx_wh_del_subscription ON webhook_deliveries(subscription_id);
CREATE INDEX idx_wh_del_event ON webhook_deliveries(event_id);
CREATE INDEX idx_wh_del_status ON webhook_deliveries(response_status);

-- 4. Dead Letter Queue (DLQ) Table (Failed After 5 Backoff Retries)
CREATE TABLE dead_letter_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES webhook_subscriptions(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    payload JSONB NOT NULL,
    last_error TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 5,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_dlq_resolved ON dead_letter_queue(resolved);

-- Seed Subscriptions & Events Data
INSERT INTO webhook_subscriptions (id, name, url, event_types, signing_key_ref, active)
VALUES
('sub-001', 'State Public Land Portal Integration', 'https://state-portal.ap.gov.in/webhooks/land-acquisition', '["project.created", "parcel.acquired", "parcel.possession.taken"]'::jsonb, NULL, FALSE),
('sub-002', 'PFMS State Treasury Disbursement Gateway', 'https://pfms.treasury.ap.gov.in/api/v2/disbursements', '["compensation.calculated", "compensation.paid"]'::jsonb, NULL, FALSE),
('sub-003', 'High Court Litigation Monitoring Sync', 'https://highcourt.ap.gov.in/api/v1/land-cases', '["legal.case.registered", "possession.blocked"]'::jsonb, NULL, FALSE);

INSERT INTO events (id, event_type, entity_type, entity_id, payload, triggered_by)
VALUES
('evt-001', 'parcel.acquired', 'PARCEL', 'ULPIN-AP-GNT-1282', '{"parcelId":"ULPIN-AP-GNT-1282","projectId":"proj-nh48","areaAcres":2.45,"acquiredAt":"2026-03-12T10:30:00Z"}'::jsonb, 'LAO Guntur'),
('evt-002', 'compensation.paid', 'COMPENSATION', 'case-409', '{"caseId":"case-409","beneficiary":"K. Rama Rao","amount":4152953,"paymentRef":"PFMS-AP-2026-88910"}'::jsonb, 'Finance Officer');

INSERT INTO webhook_deliveries (subscription_id, event_id, url, payload, response_status, response_body, attempt_number)
VALUES
('sub-001', 'evt-001', 'https://state-portal.ap.gov.in/webhooks/land-acquisition', '{"event_id":"evt-001","event_type":"parcel.acquired","signature":"sha256=a8f9c2..."}'::jsonb, 200, '{"success":true,"ack_id":"ACK-AP-9901"}', 1);

INSERT INTO dead_letter_queue (id, subscription_id, event_id, payload, last_error, attempts, resolved)
VALUES
('dlq-001', 'sub-003', 'evt-002', '{"event_id":"evt-002","event_type":"legal.case.registered"}'::jsonb, 'HTTP 504 Gateway Timeout: Endpoint unresponsive after 5 retry attempts', 5, FALSE);
