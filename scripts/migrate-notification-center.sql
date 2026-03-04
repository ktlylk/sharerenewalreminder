-- Migration: Add is_read and read_at columns to notification_log
-- Run this in Supabase SQL Editor

ALTER TABLE notification_log
    ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ;

-- Index for fast unread count queries
CREATE INDEX IF NOT EXISTS idx_notification_log_is_read
    ON notification_log (is_read) WHERE is_read = false;
