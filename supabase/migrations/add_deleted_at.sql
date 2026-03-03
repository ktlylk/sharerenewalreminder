-- ============================================
-- Migration: Add Trash Bin (Soft Delete) support
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Add deleted_at column for soft delete tracking
ALTER TABLE renewals 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- 2. Add partial index for efficient trash queries
CREATE INDEX IF NOT EXISTS idx_renewals_deleted 
ON renewals(deleted_at) 
WHERE deleted_at IS NOT NULL;

-- 3. Verify migration
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'renewals' AND column_name = 'deleted_at';
