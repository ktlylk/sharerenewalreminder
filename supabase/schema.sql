-- ============================================
-- Renewal Reminder App — Database Schema (Full)
-- Supabase PostgreSQL (Singapore)
-- Gộp: schema.sql + add_deleted_at + add_push_rls
-- ============================================

-- 1. renewals — main table
CREATE TABLE IF NOT EXISTS renewals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'domain',        -- domain | hosting | ssl | email | other
    customer TEXT,
    provider TEXT,
    expiry_date DATE NOT NULL,
    cost INTEGER DEFAULT 0,                     -- VND
    renewal_period INTEGER DEFAULT 12,          -- months
    purchase_date DATE,                         -- ngày mua ban đầu (để tính tuổi)
    notes TEXT,
    registration_email TEXT,                -- email/tài khoản đăng ký dịch vụ
    is_active BOOLEAN DEFAULT TRUE,
    deleted_at TIMESTAMPTZ DEFAULT NULL,     -- soft delete timestamp (NULL = active)
    archived_at TIMESTAMPTZ DEFAULT NULL,    -- archive timestamp (NULL = not archived)
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_renewals_expiry ON renewals(expiry_date) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_renewals_type ON renewals(type) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_renewals_customer ON renewals(customer) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_renewals_deleted ON renewals(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_renewals_archived ON renewals(archived_at) WHERE archived_at IS NOT NULL;

-- 2. renewal_history — one record per renewal action
CREATE TABLE IF NOT EXISTS renewal_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    renewal_id UUID NOT NULL REFERENCES renewals(id) ON DELETE CASCADE,
    renewed_date DATE NOT NULL,
    old_expiry DATE NOT NULL,
    new_expiry DATE NOT NULL,
    cost INTEGER DEFAULT 0,
    period_months INTEGER DEFAULT 12,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_history_renewal ON renewal_history(renewal_id);
CREATE INDEX IF NOT EXISTS idx_history_date ON renewal_history(renewed_date);

-- 3. push_subscriptions — Web Push endpoints
CREATE TABLE IF NOT EXISTS push_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint TEXT NOT NULL UNIQUE,
    keys_p256dh TEXT NOT NULL,
    keys_auth TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. notification_log — dedup sent notifications
CREATE TABLE IF NOT EXISTS notification_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    renewal_id UUID NOT NULL REFERENCES renewals(id) ON DELETE CASCADE,
    channel TEXT NOT NULL DEFAULT 'webpush',     -- webpush | telegram
    level TEXT NOT NULL,                         -- 1month | 2weeks | 1week | 3days | 1day | overdue
    is_read BOOLEAN DEFAULT FALSE,              -- in-app notification read state
    read_at TIMESTAMPTZ,                        -- when marked as read
    sent_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notif_renewal_level ON notification_log(renewal_id, level);
CREATE INDEX IF NOT EXISTS idx_notification_log_is_read ON notification_log(is_read) WHERE is_read = false;
CREATE UNIQUE INDEX IF NOT EXISTS idx_notif_unique ON notification_log(renewal_id, channel, level)
    WHERE level != 'overdue';

-- 5. settings — app configuration (key/value)
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. audit_log — tracks all changes
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    renewal_id UUID NOT NULL REFERENCES renewals(id) ON DELETE CASCADE,
    action TEXT NOT NULL,              -- 'create' | 'update' | 'renew' | 'delete' | 'restore'
    changes JSONB,                     -- { field: { old: ..., new: ... } }
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_renewal ON audit_log(renewal_id);
CREATE INDEX IF NOT EXISTS idx_audit_date ON audit_log(created_at DESC);

-- ============================================
-- Auto-update updated_at trigger
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_renewals_updated_at
    BEFORE UPDATE ON renewals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_settings_updated_at
    BEFORE UPDATE ON settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- RLS — push_subscriptions
-- ============================================
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (subscribe)
CREATE POLICY "Allow insert push subscriptions"
    ON push_subscriptions FOR INSERT
    TO anon
    WITH CHECK (true);

-- Allow anyone to delete by endpoint (unsubscribe)
CREATE POLICY "Allow delete push subscriptions"
    ON push_subscriptions FOR DELETE
    TO anon
    USING (true);

-- Only service_role can read all subscriptions (for cron job)
CREATE POLICY "Service role full access push subscriptions"
    ON push_subscriptions FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- 7. login_logs — tracks login attempts
CREATE TABLE IF NOT EXISTS login_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'success',     -- 'success' | 'failed'
    ip_address TEXT,
    user_agent TEXT,
    device_info TEXT,                           -- parsed browser/OS summary
    is_new_device BOOLEAN DEFAULT FALSE,        -- anomaly flag
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_logs_email ON login_logs(email);
CREATE INDEX IF NOT EXISTS idx_login_logs_created ON login_logs(created_at DESC);

-- ============================================
-- Seed data
-- ============================================
INSERT INTO settings (key, value) VALUES
    ('telegram', '{"enabled": false, "bot_token": "", "chat_id": ""}'),
    ('webpush', '{"enabled": true}'),
    ('reminder_time', '{"hour": 8, "minute": 0}'),
    ('service_types', '["domain", "hosting", "ssl", "email", "other"]')
ON CONFLICT (key) DO NOTHING;
