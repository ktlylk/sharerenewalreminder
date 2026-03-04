/**
 * Singleton Supabase Admin Client
 * All API routes should import from here instead of creating their own client.
 * Uses SERVICE_KEY for full admin access (bypasses RLS).
 */
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);
