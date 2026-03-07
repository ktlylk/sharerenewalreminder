# Database Schema — Renewal Reminder

Database: **Supabase PostgreSQL** (Region: Singapore ap-southeast-1)

## Entity Relationship

```mermaid
erDiagram
    renewals ||--o{ renewal_history : "has many"
    renewals ||--o{ notification_log : "has many"
    renewals ||--o{ audit_log : "has many"

    renewals {
        uuid id PK
        text name
        text type
        text customer
        text provider
        date expiry_date
        int cost
        int renewal_period
        date purchase_date
        text notes
        text registration_email
        bool is_active
        timestamptz archived_at
        timestamptz deleted_at
        timestamptz created_at
        timestamptz updated_at
    }

    renewal_history {
        uuid id PK
        uuid renewal_id FK
        date renewed_date
        date old_expiry
        date new_expiry
        int cost
        int period_months
        text notes
        timestamptz created_at
    }

    push_subscriptions {
        uuid id PK
        text endpoint
        text keys_p256dh
        text keys_auth
        timestamptz created_at
    }

    notification_log {
        uuid id PK
        uuid renewal_id FK
        text channel
        text level
        timestamptz sent_at
    }

    audit_log {
        uuid id PK
        uuid renewal_id FK
        text action
        jsonb changes
        timestamptz created_at
    }

    settings {
        text key PK
        jsonb value
    }

    login_logs {
        uuid id PK
        text email
        text status
        text ip_address
        text user_agent
        text device_info
        bool is_new_device
        timestamptz created_at
    }
```

## Tables

### `renewals`

Main table for tracking hosting, domain, SSL services.

```sql
CREATE TABLE renewals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'domain',      -- domain | hosting | ssl | email | other
    customer TEXT,
    provider TEXT,
    expiry_date DATE NOT NULL,
    cost INTEGER DEFAULT 0,                   -- VND
    renewal_period INTEGER DEFAULT 12,        -- months
    purchase_date DATE,
    notes TEXT,
    registration_email TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    archived_at TIMESTAMPTZ DEFAULT NULL,
    deleted_at TIMESTAMPTZ DEFAULT NULL,      -- soft delete (NULL = active)
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_renewals_expiry ON renewals(expiry_date) WHERE is_active = TRUE;
CREATE INDEX idx_renewals_type ON renewals(type) WHERE is_active = TRUE;
CREATE INDEX idx_renewals_customer ON renewals(customer) WHERE is_active = TRUE;
CREATE INDEX idx_renewals_deleted ON renewals(deleted_at) WHERE deleted_at IS NOT NULL;
```

### `renewal_history`

Each renewal action = 1 record. Cost and period may vary per renewal.

```sql
CREATE TABLE renewal_history (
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

CREATE INDEX idx_history_renewal ON renewal_history(renewal_id);
CREATE INDEX idx_history_date ON renewal_history(renewed_date);
```

### `push_subscriptions`

```sql
CREATE TABLE push_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint TEXT NOT NULL UNIQUE,
    keys_p256dh TEXT NOT NULL,
    keys_auth TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### `notification_log`

```sql
CREATE TABLE notification_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    renewal_id UUID NOT NULL REFERENCES renewals(id) ON DELETE CASCADE,
    channel TEXT NOT NULL DEFAULT 'webpush',   -- webpush | telegram
    level TEXT NOT NULL,                       -- 1month | 2weeks | 1week | 3days | 1day | overdue
    sent_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notif_renewal_level ON notification_log(renewal_id, level);
CREATE UNIQUE INDEX idx_notif_unique ON notification_log(renewal_id, channel, level)
    WHERE level != 'overdue';
```

### `audit_log`

```sql
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    renewal_id UUID NOT NULL REFERENCES renewals(id) ON DELETE CASCADE,
    action TEXT NOT NULL,        -- create | renew | update | delete | restore | archive | unarchive
    changes JSONB,              -- { field: { old, new } }
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_renewal ON audit_log(renewal_id);
```

### `settings`

```sql
CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO settings (key, value) VALUES
    ('telegram', '{"enabled": false, "bot_token": "", "chat_id": ""}'),
    ('webpush', '{"enabled": true}'),
    ('reminder_time', '{"hour": 8, "minute": 0}'),
    ('service_types', '["domain", "hosting", "ssl", "email", "other"]');
```

### `login_logs`

```sql
CREATE TABLE login_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'success',     -- 'success' | 'failed'
    ip_address TEXT,
    user_agent TEXT,
    device_info TEXT,                           -- parsed browser/OS summary
    is_new_device BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_login_logs_email ON login_logs(email);
CREATE INDEX idx_login_logs_created ON login_logs(created_at DESC);
```

## Common Queries

```sql
-- Dashboard: renewals sorted by urgency
SELECT *, (expiry_date - CURRENT_DATE) AS days_remaining
FROM renewals WHERE is_active = TRUE AND deleted_at IS NULL
ORDER BY expiry_date ASC;

-- Cron: find renewals needing alerts
SELECT r.*, (r.expiry_date - CURRENT_DATE) AS days_remaining
FROM renewals r
WHERE r.is_active = TRUE AND r.deleted_at IS NULL
AND (r.expiry_date - CURRENT_DATE) <= 30;

-- Analytics: cost by customer
SELECT customer, COUNT(*) AS total_items, SUM(cost) AS total_cost
FROM renewals WHERE is_active = TRUE
GROUP BY customer ORDER BY total_cost DESC;

-- Analytics: cost by year
SELECT EXTRACT(YEAR FROM renewed_date) AS year, SUM(cost) AS total_cost
FROM renewal_history GROUP BY year ORDER BY year DESC;

-- Trash: items in trash bin
SELECT * FROM renewals
WHERE is_active = FALSE AND deleted_at IS NOT NULL
ORDER BY deleted_at DESC;

-- Trash: auto-purge (items > 45 days)
DELETE FROM renewals
WHERE deleted_at <= NOW() - INTERVAL '45 days';
```
