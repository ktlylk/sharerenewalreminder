#!/usr/bin/env node
/**
 * 🌱 Seed Script — Tạo data mẫu ngẫu nhiên cho Renewal Reminder
 *
 * Cách dùng:
 *   node scripts/seed.js           → Tạo 10 renewals + history
 *   node scripts/seed.js 20        → Tạo 20 renewals
 *   node scripts/seed.js --clear   → Xóa hết data cũ trước khi seed
 *   node scripts/seed.js 15 --clear
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load .env from project root
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '..', '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('❌ Missing SUPABASE_URL or SUPABASE_KEY in .env');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ============================================
// Random data pools
// ============================================

const NAMES = {
    domain: [
        'shopee-store.vn', 'tiki-mall.com', 'lazada-shop.vn', 'sendo-deals.vn',
        'abc-corp.com', 'startup-xyz.io', 'travel-vn.com', 'food-delivery.vn',
        'tech-solution.dev', 'media-agency.vn', 'beauty-shop.com', 'sport-club.vn',
        'edu-center.vn', 'health-care.com', 'real-estate.vn', 'auto-parts.com',
        'fashion-store.vn', 'game-studio.io', 'fintech-app.vn', 'logistics.vn',
    ],
    hosting: [
        'Cloud VPS Pro', 'Shared Hosting Basic', 'Dedicated Server', 'WordPress Hosting',
        'VPS SSD 4GB', 'Cloud Server Premium', 'Reseller Hosting', 'Managed Hosting',
        'NVMe VPS Ultra', 'Hosting Starter Pack', 'Business Cloud', 'Enterprise Server',
    ],
    ssl: [
        'SSL Wildcard *.abc.com', 'SSL EV Certificate', 'SSL DV Standard',
        'Multi-domain SSL', 'SSL Organization Validated', 'Code Signing Certificate',
        'SSL Let\'s Encrypt Pro', 'SSL RapidSSL', 'SSL GeoTrust', 'SSL Comodo PositiveSSL',
    ],
    email: [
        'Google Workspace Business', 'Microsoft 365 Basic', 'Zoho Mail Premium',
        'Email Server Dedicated', 'ProtonMail Business', 'Yandex 360 Business',
        'Fastmail Team', 'Titan Email Pro', 'Zimbra Mail Suite', 'Roundcube Enterprise',
    ],
    other: [
        'CDN Cloudflare Pro', 'API Gateway AWS', 'Firebase Blaze Plan', 'Monitoring Datadog',
        'CI/CD GitHub Actions', 'DNS Premium', 'WAF Protection',
        'Load Balancer', 'Redis Cache', 'Elasticsearch Service',
    ],
    storage: [
        'Google Drive Business', 'Dropbox Business', 'OneDrive for Business',
        'AWS S3 Bucket', 'Backblaze B2 Cloud', 'Wasabi Hot Storage',
        'iDrive Cloud Backup', 'pCloud Business', 'Synology C2 Storage',
        'Mega Business', 'Box Enterprise', 'Tresorit Business',
    ],
};

const CUSTOMERS = [
    'Công ty Shopee VN', 'ABC Corp', 'Startup XYZ', 'Du lịch Nha Trang',
    'Công ty TNHH Tech', 'Cửa hàng Minh Phát', 'Agency Creative', 'Bệnh viện Hoàn Mỹ',
    'Trường ĐH Bách Khoa', 'Công ty Logistics VN', 'Shop Thời Trang', 'Studio Game Việt',
    'Fintech Solutions', 'Media Group', 'Real Estate Corp',
];

const PROVIDERS = {
    domain: ['Tên Miền Việt Nam', 'Nhân Hòa', 'GoDaddy', 'Namecheap', 'PA Vietnam', 'VNNIC', 'Mắt Bão'],
    hosting: ['AZDIGI', 'HostGator', 'DigitalOcean', 'Vultr', 'Linode', 'AWS', 'Google Cloud', 'Tinohost'],
    ssl: ['DigiCert', 'Comodo', 'GlobalSign', 'Let\'s Encrypt', 'GeoTrust', 'RapidSSL', 'Sectigo'],
    email: ['Google Workspace', 'Microsoft 365', 'Zoho', 'ProtonMail', 'Yandex', 'Fastmail'],
    storage: ['Google Cloud', 'AWS', 'Dropbox', 'Microsoft', 'Backblaze', 'Wasabi', 'Synology'],
    other: ['Cloudflare', 'AWS', 'Google Cloud', 'Firebase', 'Datadog', 'GitHub', 'DigitalOcean'],
};

const NOTES_POOL = [
    'Gia hạn hàng năm', 'Gói doanh nghiệp', 'Đang sử dụng cho production',
    'Cần upgrade RAM tháng sau', 'Khách hàng VIP', 'Hợp đồng 2 năm',
    'Giảm giá 20% lần đầu', 'Bao gồm support 24/7', 'Auto-renew đã tắt',
    'Cần backup trước khi hết hạn', 'Đã thanh toán qua chuyển khoản',
    'Liên hệ sales để gia hạn', 'Chuyển sang gói cao hơn nếu cần',
    'Domain WHOIS privacy enabled', 'SSL auto-renew enabled',
    null, null, null, // Some items have no notes
];

const SERVICE_TYPES = ['domain', 'hosting', 'ssl', 'email', 'storage', 'other'];
const PERIODS = [1, 3, 6, 12, 12, 12, 24, 24, 36]; // weighted toward 12 months

// ============================================
// Helper functions
// ============================================

function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(daysFromNow_min, daysFromNow_max) {
    const days = randomInt(daysFromNow_min, daysFromNow_max);
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0]; // YYYY-MM-DD
}

function randomCost(type) {
    const ranges = {
        domain: [150_000, 800_000],
        hosting: [500_000, 5_000_000],
        ssl: [200_000, 3_000_000],
        email: [1_000_000, 6_000_000],
        storage: [500_000, 4_000_000],
        other: [300_000, 8_000_000],
    };
    const [min, max] = ranges[type];
    // Round to nearest 50,000
    return Math.round(randomInt(min, max) / 50_000) * 50_000;
}

/**
 * Status slots — guarantee all 7 urgency levels are covered.
 * First 7 items each get a specific status, rest are random.
 *
 * Levels from reminder.js:
 *   overdue (< 0), 1day (≤ 1), 3days (≤ 3), 1week (≤ 7),
 *   2weeks (≤ 14), 1month (≤ 30), safe (> 30)
 */
const STATUS_SLOTS = [
    { label: 'overdue', minDays: -30, maxDays: -1 },
    { label: '1day', minDays: 0, maxDays: 1 },
    { label: '3days', minDays: 2, maxDays: 3 },
    { label: '1week', minDays: 4, maxDays: 7 },
    { label: '2weeks', minDays: 8, maxDays: 14 },
    { label: '1month', minDays: 15, maxDays: 30 },
    { label: 'safe', minDays: 31, maxDays: 365 },
];

function generateRenewal(slotIndex) {
    const type = pick(SERVICE_TYPES);
    const period = pick(PERIODS);

    // Use slot if provided (first 7 items), random otherwise
    let expiryDays;
    if (slotIndex !== undefined && slotIndex < STATUS_SLOTS.length) {
        const slot = STATUS_SLOTS[slotIndex];
        expiryDays = randomInt(slot.minDays, slot.maxDays);
    } else {
        expiryDays = randomInt(-15, 365);
    }

    const expiry_date = randomDate(expiryDays, expiryDays);
    const expiryDate = new Date(expiry_date);
    const cost = randomCost(type);

    /**
     * RULE: purchase_date = original first-time purchase.
     * Item age (in months) determines max possible renewals.
     *
     * For items with history: purchase_date goes back further
     * (original buy = expiry - period * (1 + renewCount))
     *
     * For items without history: purchase_date = expiry - period
     * (just bought once, never renewed)
     */

    // Decide how many renewals this item CAN have based on age
    // Items < 2 periods old → never renewed (too new)
    // Items 2-4 periods old → 1 renewal
    // Items 4-8 periods old → 1-2 renewals
    // Items 8+ periods old → 1-3 renewals
    const maxAgeMonths = period * randomInt(1, 8); // total age in months
    const maxPossibleRenewals = Math.max(0, Math.floor(maxAgeMonths / period) - 1);

    // Actual renewal count (capped, weighted toward lower values)
    let renewCount = 0;
    if (maxPossibleRenewals >= 1) {
        const cap = Math.min(maxPossibleRenewals, 3);
        // Weight toward fewer renewals: 60% chance of 1, 30% of 2, 10% of 3
        const roll = Math.random();
        if (cap >= 3 && roll > 0.9) renewCount = 3;
        else if (cap >= 2 && roll > 0.6) renewCount = 2;
        else renewCount = 1;
    }

    // Original purchase date = expiry - period * (1 + renewCount)
    const purchaseDate = new Date(expiryDate);
    purchaseDate.setMonth(purchaseDate.getMonth() - period * (1 + renewCount));

    return {
        name: pick(NAMES[type]),
        type,
        customer: pick(CUSTOMERS),
        provider: pick(PROVIDERS[type]),
        expiry_date,
        cost,
        renewal_period: period,
        purchase_date: purchaseDate.toISOString().split('T')[0],
        notes: pick(NOTES_POOL),
        is_active: true,
        _renewCount: renewCount, // internal: how many history records to create
    };
}

/**
 * Generate renewal history records with realistic rules:
 *
 * RULES:
 * 1. History records go backward from current expiry_date
 * 2. Each record: old_expiry → new_expiry, separated by exactly `period` months
 * 3. renewed_date = 1-14 days BEFORE old_expiry (you renew before it expires)
 * 4. Cost variation: ±10% of base cost (not random huge swings)
 * 5. All dates must be in the PAST (no future history)
 * 6. renewed_date must be AFTER purchase_date
 */
function generateHistory(renewalId, currentExpiry, baseCost, period, renewCount, purchaseDate) {
    const records = [];
    const now = new Date();
    let expiry = new Date(currentExpiry);
    const purchase = new Date(purchaseDate);

    for (let i = 0; i < renewCount; i++) {
        const newExpiry = new Date(expiry);
        const oldExpiry = new Date(newExpiry);
        oldExpiry.setMonth(oldExpiry.getMonth() - period);

        // renewed_date = a few days before old_expiry
        const renewedDate = new Date(oldExpiry);
        renewedDate.setDate(renewedDate.getDate() - randomInt(1, 14));

        // RULE: renewed_date must be after purchase_date
        if (renewedDate <= purchase) break;

        // RULE: renewed_date must be in the past
        if (renewedDate > now) break;

        // RULE: cost varies ±10% from base (realistic price fluctuation)
        const costVariation = Math.round(baseCost * (randomInt(-10, 10) / 100));
        const historyCost = Math.round((baseCost + costVariation) / 50_000) * 50_000;

        records.push({
            renewal_id: renewalId,
            renewed_date: renewedDate.toISOString().split('T')[0],
            old_expiry: oldExpiry.toISOString().split('T')[0],
            new_expiry: newExpiry.toISOString().split('T')[0],
            cost: Math.max(50_000, historyCost), // never below 50k
            period_months: period,
            notes: pick([
                'Gia hạn đúng hạn',
                'Gia hạn trước hạn',
                'Upgrade gói mới',
                'Giảm giá renewal 10%',
                'Gia hạn qua chuyển khoản',
                null,
            ]),
        });

        expiry = oldExpiry; // Go further back in time
    }

    return records;
}

// ============================================
// Main
// ============================================

async function main() {
    const args = process.argv.slice(2);
    const shouldClear = args.includes('--clear');
    const countArg = args.find(a => !a.startsWith('--'));
    const count = parseInt(countArg) || 10;

    console.log('🌱 Renewal Reminder — Seed Script');
    console.log(`   Items to create: ${count}`);
    console.log(`   Clear existing: ${shouldClear ? 'YES ⚠️' : 'NO'}`);
    console.log('');

    // Step 1: Clear existing data if requested
    if (shouldClear) {
        console.log('🗑️  Clearing existing data...');
        const { error: histErr } = await supabase.from('renewal_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (histErr) console.warn('   Warning clearing history:', histErr.message);
        const { error: renErr } = await supabase.from('renewals').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (renErr) console.warn('   Warning clearing renewals:', renErr.message);
        console.log('   ✅ Cleared!\n');
    }

    // Step 2: Generate renewals
    console.log(`📝 Generating ${count} renewals...`);
    const renewals = [];
    const usedNames = new Set();

    for (let i = 0; i < count; i++) {
        let renewal;
        do {
            renewal = generateRenewal(i);
        } while (usedNames.has(renewal.name)); // Ensure unique names
        usedNames.add(renewal.name);
        renewals.push(renewal);
    }

    // Strip internal fields before inserting
    const toInsert = renewals.map(({ _renewCount, ...rest }) => rest);

    const { data: inserted, error: insertErr } = await supabase
        .from('renewals')
        .insert(toInsert)
        .select('id, name, type, cost, expiry_date, renewal_period, purchase_date');

    if (insertErr) {
        console.error('❌ Insert failed:', insertErr.message);
        process.exit(1);
    }

    console.log(`   ✅ Created ${inserted.length} renewals\n`);

    // Step 3: Generate history only for items with _renewCount > 0
    const itemsWithHistory = inserted
        .map((item, idx) => ({ ...item, _renewCount: renewals[idx]._renewCount }))
        .filter(item => item._renewCount > 0);

    console.log(`📜 Generating history for ${itemsWithHistory.length} items...`);

    let totalHistory = 0;
    for (const item of itemsWithHistory) {
        const records = generateHistory(
            item.id,
            item.expiry_date,
            item.cost,
            item.renewal_period,
            item._renewCount,
            item.purchase_date
        );
        if (records.length === 0) continue;
        const { error: histErr } = await supabase.from('renewal_history').insert(records);
        if (histErr) {
            console.warn(`   ⚠️ History for ${item.name}:`, histErr.message);
        } else {
            totalHistory += records.length;
            console.log(`     ${item.name}: ${records.length} renewal(s)`);
        }
    }
    console.log(`   ✅ Created ${totalHistory} history records\n`);

    // Step 4: Summary
    console.log('═══════════════════════════════════════');
    console.log('📊 Summary');
    console.log('═══════════════════════════════════════');

    const typeCounts = {};
    const customerCounts = {};
    let totalCost = 0;

    for (const r of renewals) {
        typeCounts[r.type] = (typeCounts[r.type] || 0) + 1;
        customerCounts[r.customer] = (customerCounts[r.customer] || 0) + 1;
        totalCost += r.cost;
    }

    console.log(`\n   Renewals: ${inserted.length}`);
    console.log(`   History records: ${totalHistory}`);
    console.log(`   Total cost: ${totalCost.toLocaleString('vi-VN')} ₫\n`);

    console.log('   By type:');
    for (const [type, cnt] of Object.entries(typeCounts).sort((a, b) => b[1] - a[1])) {
        console.log(`     ${type.padEnd(10)} ${cnt}`);
    }

    console.log('\n   By customer:');
    for (const [cust, cnt] of Object.entries(customerCounts).sort((a, b) => b[1] - a[1]).slice(0, 5)) {
        console.log(`     ${cust.padEnd(25)} ${cnt}`);
    }

    console.log('\n✨ Done! Refresh browser to see new data.');
}

main().catch(err => {
    console.error('❌ Fatal error:', err);
    process.exit(1);
});
