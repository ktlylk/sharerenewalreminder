#!/usr/bin/env node
/**
 * 🔔 Test Push Notification — Local dev
 *
 * Reads subscriptions from Supabase and sends a test push notification.
 *
 * Usage:
 *   node scripts/test-push.js
 *   node scripts/test-push.js "Tiêu đề tùy chỉnh" "Nội dung tùy chỉnh"
 */
import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '..', '.env') });

// --- Config ---
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const VAPID_PUBLIC = process.env.VITE_VAPID_PUBLIC_KEY;
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@example.com';

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('❌ Missing SUPABASE_URL or SUPABASE_KEY in .env');
    process.exit(1);
}
if (!VAPID_PUBLIC || !VAPID_PRIVATE) {
    console.error('❌ Missing VAPID keys in .env');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

// --- Main ---
async function main() {
    const args = process.argv.slice(2);
    const title = args[0] || '🔔 Test Notification';
    const body = args[1] || 'Đây là thông báo thử từ Renewal Reminder! 🎉';

    console.log('🔔 Test Push Notification');
    console.log('========================\n');

    // 1. Fetch subscriptions
    const { data: subs, error } = await supabase
        .from('push_subscriptions')
        .select('endpoint, keys_p256dh, keys_auth');

    if (error) {
        console.error('❌ Supabase error:', error.message);
        process.exit(1);
    }

    if (!subs || subs.length === 0) {
        console.log('⚠️  Không tìm thấy subscription nào.');
        console.log('   → Mở http://localhost:5175/settings và bật thông báo trước.\n');
        process.exit(0);
    }

    console.log(`📋 Tìm thấy ${subs.length} subscription(s)\n`);

    // 2. Build payload
    const payload = JSON.stringify({
        title,
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: 'test-notification',
        data: { url: '/settings' },
    });

    // 3. Send to each subscription
    let success = 0;
    let failed = 0;

    for (const sub of subs) {
        try {
            await webpush.sendNotification(
                {
                    endpoint: sub.endpoint,
                    keys: { p256dh: sub.keys_p256dh, auth: sub.keys_auth },
                },
                payload
            );
            console.log(`   ✅ Sent to: ${sub.endpoint.slice(0, 60)}...`);
            success++;
        } catch (err) {
            console.log(`   ❌ Failed: ${err.statusCode || err.message}`);
            failed++;

            if (err.statusCode === 410 || err.statusCode === 404) {
                console.log('      → Subscription expired, removing...');
                await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
            }
        }
    }

    console.log(`\n📊 Result: ${success} sent, ${failed} failed`);
    console.log('✨ Done! Check your browser for the notification.\n');
}

main().catch(err => {
    console.error('❌ Fatal:', err);
    process.exit(1);
});
