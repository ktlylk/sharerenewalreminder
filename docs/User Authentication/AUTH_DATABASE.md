# AUTH_DATABASE — Schema Changes & RLS Policies

> Skill refs: `postgres-best-practices` (Security & RLS — Priority CRITICAL)

## Schema Changes

### Kịch bản A: Single-User (không thay đổi schema)

Không cần thay đổi schema. Auth chỉ bảo vệ API — data vẫn thuộc 1 user duy nhất.

### Kịch bản B: Multi-User (thêm `user_id`)

#### Migration SQL

```sql
-- ============================================
-- Migration: Add user_id to multi-user tables
-- ============================================

-- 1. Thêm cột user_id vào renewals
ALTER TABLE renewals
    ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 2. Backfill data hiện có cho admin user
UPDATE renewals SET user_id = '<admin-user-uuid>' WHERE user_id IS NULL;

-- 3. Set NOT NULL sau khi backfill
ALTER TABLE renewals ALTER COLUMN user_id SET NOT NULL;

-- 4. Index cho query performance (postgres-best-practices: query-missing-indexes)
CREATE INDEX idx_renewals_user ON renewals(user_id) WHERE is_active = TRUE;

-- 5. Thêm user_id vào push_subscriptions
ALTER TABLE push_subscriptions
    ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 6. Compound index cho user + expiry (hot query path)
CREATE INDEX idx_renewals_user_expiry ON renewals(user_id, expiry_date)
    WHERE is_active = TRUE;
```

### Entity Relationship (sau migration)

```mermaid
erDiagram
    auth_users ||--o{ renewals : "owns"
    auth_users ||--o{ push_subscriptions : "subscribes"
    renewals ||--o{ renewal_history : "has many"
    renewals ||--o{ notification_log : "has many"

    auth_users {
        uuid id PK
        text email
        jsonb raw_user_meta_data
        timestamptz created_at
    }

    renewals {
        uuid id PK
        uuid user_id FK "NEW"
        text name
        text type
        date expiry_date
        bool is_active
    }

    push_subscriptions {
        uuid id PK
        uuid user_id FK "NEW"
        text endpoint
    }
```

## Row-Level Security (RLS) Policies

> ⚠️ **Chỉ cần cho Kịch bản B (Multi-User)**

### Nguyên tắc (postgres-best-practices: security-rls)

- Mọi table chứa user data **PHẢI** bật RLS
- Policy dùng `auth.uid()` — hàm built-in của Supabase
- Tách riêng policy cho SELECT / INSERT / UPDATE / DELETE
- Backend service key vẫn bypass RLS (cho cron job)

### RLS Policies

```sql
-- ============================================
-- Enable RLS
-- ============================================
ALTER TABLE renewals ENABLE ROW LEVEL SECURITY;
ALTER TABLE renewal_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_log ENABLE ROW LEVEL SECURITY;

-- ============================================
-- renewals — User chỉ thấy data của mình
-- ============================================
CREATE POLICY "Users SELECT own renewals"
    ON renewals FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users INSERT own renewals"
    ON renewals FOR INSERT
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users UPDATE own renewals"
    ON renewals FOR UPDATE
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users DELETE own renewals"
    ON renewals FOR DELETE
    USING (user_id = auth.uid());

-- ============================================
-- renewal_history — thông qua renewals relationship
-- ============================================
CREATE POLICY "Users SELECT own history"
    ON renewal_history FOR SELECT
    USING (
        renewal_id IN (
            SELECT id FROM renewals WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users INSERT own history"
    ON renewal_history FOR INSERT
    WITH CHECK (
        renewal_id IN (
            SELECT id FROM renewals WHERE user_id = auth.uid()
        )
    );

-- ============================================
-- push_subscriptions — mỗi user có subscription riêng
-- ============================================
CREATE POLICY "Users manage own push subscriptions"
    ON push_subscriptions FOR ALL
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- ============================================
-- notification_log — read-only cho user
-- ============================================
CREATE POLICY "Users SELECT own notifications"
    ON notification_log FOR SELECT
    USING (
        renewal_id IN (
            SELECT id FROM renewals WHERE user_id = auth.uid()
        )
    );

-- ============================================
-- settings — global (không cần user_id)
-- ============================================
-- Settings giữ public read, admin-only write
-- Hoặc tách thành user_preferences table
```

### Performance Notes

> Ref: `postgres-best-practices` — RLS overhead ~2-5ms/query

| Query | Không RLS | Có RLS | Delta |
|---|---|---|---|
| `SELECT * FROM renewals` | ~15ms | ~17-20ms | +2-5ms |
| `INSERT INTO renewals` | ~10ms | ~12ms | +2ms |
| `JOIN renewal_history` | ~20ms | ~25ms | +5ms |

**Kết luận**: Overhead **không đáng kể** cho ứng dụng quy mô ~vài trăm records.

### Index Optimization cho RLS

```sql
-- Partial index cho hot query (user + active + expiry)
-- postgres-best-practices: schema-partial-indexes
CREATE INDEX idx_renewals_user_active_expiry
    ON renewals(user_id, expiry_date)
    WHERE is_active = TRUE;

-- Compound index cho history subquery trong RLS
CREATE INDEX idx_history_renewal_id_date
    ON renewal_history(renewal_id, renewed_date DESC);
```
