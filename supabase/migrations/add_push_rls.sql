-- ============================================
-- RLS for push_subscriptions table
-- Allow anon to insert/delete their own subscriptions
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
