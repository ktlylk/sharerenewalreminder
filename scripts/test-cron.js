#!/usr/bin/env node
/**
 * 🔔 Test Cron Job — Simulate the daily notification check locally
 *
 * Queries real renewals from Supabase, finds items ≤30 days,
 * and sends Web Push + Telegram notifications.
 *
 * Usage:
 *   node scripts/test-cron.js              → dry-run (chỉ xem, không gửi)
 *   node scripts/test-cron.js --send       → gửi thật Web Push + Telegram
 *   node scripts/test-cron.js --push       → chỉ gửi Web Push
 *   node scripts/test-cron.js --telegram   → chỉ gửi Telegram
 */
import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '..', '.env') });

// --- Config ---
const supabase = createClient(
    process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY
);

const VAPID_PUBLIC = process.env.VITE_VAPID_PUBLIC_KEY;
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY;

if (VAPID_PUBLIC && VAPID_PRIVATE) {
    webpush.setVapidDetails(
        process.env.VAPID_SUBJECT || 'mailto:admin@allship.vn',
        VAPID_PUBLIC,
        VAPID_PRIVATE
    );
}

// --- Level config ---
const LEVELS = [
    { level: 'overdue',  maxDays: -1,  emoji: '⚠️', label: 'QUÁ HẠN' },
    { level: '1day',     maxDays: 1,   emoji: '🔥', label: 'CÒN 1 NGÀY' },
    { level: '3days',    maxDays: 3,   emoji: '⏰', label: 'CÒN 3 NGÀY' },
    { level: '1week',    maxDays: 7,   emoji: '📢', label: 'CÒN 1 TUẦN' },
    { level: '2weeks',   maxDays: 14,  emoji: '📋', label: 'CÒN 2 TUẦN' },
    { level: '1month',   maxDays: 30,  emoji: '📅', label: 'CÒN 1 THÁNG' },
];

function getLevel(days) {
    if (days < 0) return LEVELS[0];
    for (const l of LEVELS) {
        if (l.level !== 'overdue' && days <= l.maxDays) return l;
    }
    return null;
}

// --- Main ---
async function main() {
    const args = process.argv.slice(2);
    const sendPush = args.includes('--send') || args.includes('--push');
    const sendTelegram = args.includes('--send') || args.includes('--telegram');
    const isDryRun = !sendPush && !sendTelegram;

    console.log('🔔 Test Cron — Notification Check');
    console.log('==================================');
    console.log(`   Mode: ${isDryRun ? '👀 DRY RUN (xem thôi, không gửi)' : '📤 SEND MODE'}\n`);

    // 1. Fetch renewals
    const cutoff = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const { data: renewals, error } = await supabase
        .from('renewals')
        .select('id, name, type, customer, provider, expiry_date, cost')
        .eq('is_active', true)
        .lte('expiry_date', cutoff)
        .order('expiry_date', { ascending: true });

    if (error) {
        console.error('❌ Supabase error:', error.message);
        process.exit(1);
    }

    if (!renewals || renewals.length === 0) {
        console.log('✅ Không có dịch vụ nào cần chú ý (tất cả > 30 ngày).\n');
        return;
    }

    // 2. Classify
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const alerts = [];
    for (const r of renewals) {
        const expiry = new Date(r.expiry_date);
        expiry.setHours(0, 0, 0, 0);
        const days = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
        const levelInfo = getLevel(days);
        if (levelInfo) {
            alerts.push({ ...r, days, ...levelInfo });
        }
    }

    if (alerts.length === 0) {
        console.log('✅ Không có dịch vụ nào cần thông báo.\n');
        return;
    }

    // 3. Display
    console.log(`📋 Tìm thấy ${alerts.length} dịch vụ cần thông báo:\n`);

    const groups = {};
    for (const a of alerts) {
        if (!groups[a.level]) groups[a.level] = [];
        groups[a.level].push(a);
    }

    let totalCost = 0;
    for (const levelInfo of LEVELS) {
        const items = groups[levelInfo.level];
        if (!items) continue;

        console.log(`${levelInfo.emoji} ${levelInfo.label} (${items.length}):`);
        for (const item of items) {
            const cost = item.cost ? `${item.cost.toLocaleString('vi-VN')}đ` : '';
            const daysText = item.days < 0 ? `quá ${Math.abs(item.days)} ngày` : `còn ${item.days} ngày`;
            console.log(`   • ${item.name} (${item.type}) — ${daysText} ${cost}`);
            if (item.customer) console.log(`     KH: ${item.customer}`);
            totalCost += item.cost || 0;
        }
        console.log('');
    }

    console.log(`💰 Tổng chi phí: ${totalCost.toLocaleString('vi-VN')}đ`);
    console.log('─────────────────────────────────\n');

    if (isDryRun) {
        console.log('ℹ️  Đây là dry-run. Để gửi thật, chạy:');
        console.log('   node scripts/test-cron.js --send       (cả Push + Telegram)');
        console.log('   node scripts/test-cron.js --push       (chỉ Push)');
        console.log('   node scripts/test-cron.js --telegram   (chỉ Telegram)\n');
        return;
    }

    // 4. Send Web Push
    if (sendPush) {
        console.log('📤 Gửi Web Push...');
        if (!VAPID_PUBLIC || !VAPID_PRIVATE) {
            console.log('   ⚠️ VAPID keys chưa cấu hình, bỏ qua.\n');
        } else {
            const { data: subs } = await supabase
                .from('push_subscriptions')
                .select('endpoint, keys_p256dh, keys_auth');

            if (!subs || subs.length === 0) {
                console.log('   ⚠️ Không có subscription nào.\n');
            } else {
                let sent = 0;
                for (const alert of alerts.slice(0, 5)) { // Max 5 to avoid spam
                    const payload = JSON.stringify({
                        title: `${alert.emoji} ${alert.label} — ${alert.name}`,
                        body: `${alert.type}: ${alert.name}${alert.customer ? ` (KH: ${alert.customer})` : ''}`,
                        icon: '/icons/icon-192.png',
                        tag: `renewal-${alert.id}`,
                        data: { url: '/' },
                    });

                    for (const sub of subs) {
                        try {
                            await webpush.sendNotification(
                                { endpoint: sub.endpoint, keys: { p256dh: sub.keys_p256dh, auth: sub.keys_auth } },
                                payload
                            );
                            sent++;
                        } catch (err) {
                            if (err.statusCode === 410 || err.statusCode === 404) {
                                await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
                            }
                        }
                    }
                }
                console.log(`   ✅ Sent ${sent} push notification(s)\n`);
            }
        }
    }

    // 5. Send Telegram
    if (sendTelegram) {
        console.log('📤 Gửi Telegram...');
        const { data: settingsRows } = await supabase
            .from('settings')
            .select('key, value')
            .eq('key', 'telegram')
            .single();

        const tgConfig = settingsRows?.value;

        if (!tgConfig?.enabled || !tgConfig?.bot_token || !tgConfig?.chat_id) {
            console.log('   ⚠️ Telegram chưa cấu hình. Bật trong Settings trước.\n');
        } else {
            // Build message
            const dateStr = today.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
            let msg = `🔔 *THÔNG BÁO GIA HẠN* — ${dateStr}\n\n`;

            for (const levelInfo of LEVELS) {
                const items = groups[levelInfo.level];
                if (!items) continue;
                msg += `${levelInfo.emoji} *${levelInfo.label}:*\n`;
                for (const item of items) {
                    msg += `• \`${item.name}\` (${item.type})`;
                    if (item.customer) msg += ` — KH: ${item.customer}`;
                    msg += '\n';
                }
                msg += '\n';
            }
            msg += `━━━━━━━━━\n📋 *Tổng:* ${alerts.length} mục | 💰 *Chi phí:* ${totalCost.toLocaleString('vi-VN')}đ`;

            const url = `https://api.telegram.org/bot${tgConfig.bot_token}/sendMessage`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: tgConfig.chat_id, text: msg, parse_mode: 'Markdown' }),
            });
            const result = await res.json();

            if (result.ok) {
                console.log('   ✅ Telegram sent!\n');
            } else {
                console.log(`   ❌ Telegram error: ${result.description}\n`);
            }
        }
    }

    console.log('✨ Done!\n');
}

main().catch(err => {
    console.error('❌ Fatal:', err);
    process.exit(1);
});
