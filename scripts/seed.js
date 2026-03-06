#!/usr/bin/env node
/**
 * 🌱 Seed Script — Realistic data for Renewal Reminder
 *
 * Features:
 *   - 12+ years of cost history (>10 rows in "Lịch sử chi phí theo năm")
 *   - Consistent renewal chains (purchase → renew → renew → ... → current expiry)
 *   - Random created_at / updated_at (past dates, not NOW())
 *   - Audit log entries for each create/renew action
 *
 * Usage:
 *   node scripts/seed.js           → 20 renewals (default)
 *   node scripts/seed.js 30        → 30 renewals
 *   node scripts/seed.js --clear   → Clear all data first
 */
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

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
// Data pools
// ============================================

const NAMES = {
    domain: [
        'shopee-store.vn', 'tiki-mall.com', 'lazada-shop.vn', 'sendo-deals.vn',
        'abc-corp.com', 'startup-xyz.io', 'travel-vn.com', 'food-delivery.vn',
        'tech-solution.dev', 'media-agency.vn', 'beauty-shop.com', 'sport-club.vn',
        'edu-center.vn', 'health-care.com', 'real-estate.vn', 'auto-parts.com',
        'fashion-store.vn', 'game-studio.io', 'fintech-app.vn', 'logistics.vn',
        'techcorp.vn', 'vinaphone-office.vn', 'pizza-express.vn', 'coffee-house.vn',
    ],
    hosting: [
        'Cloud VPS Pro', 'Shared Hosting Basic', 'Dedicated Server', 'WordPress Hosting',
        'VPS SSD 4GB', 'Cloud Server Premium', 'Reseller Hosting', 'Managed Hosting',
        'NVMe VPS Ultra', 'Hosting Starter Pack', 'Business Cloud', 'Enterprise Server',
    ],
    ssl: [
        'SSL Wildcard *.abc.com', 'SSL EV Certificate', 'SSL DV Standard',
        'Multi-domain SSL', 'SSL Organization Validated', 'Code Signing Certificate',
        'SSL RapidSSL', 'SSL GeoTrust', 'SSL Comodo PositiveSSL', 'SSL DigiCert Pro',
    ],
    email: [
        'Google Workspace Business', 'Microsoft 365 Basic', 'Zoho Mail Premium',
        'Email Server Dedicated', 'ProtonMail Business', 'Yandex 360 Business',
        'Fastmail Team', 'Titan Email Pro', 'Zimbra Mail Suite', 'Roundcube Enterprise',
    ],
    storage: [
        'Google Drive Business', 'Dropbox Business', 'OneDrive for Business',
        'AWS S3 Bucket', 'Backblaze B2 Cloud', 'Wasabi Hot Storage',
        'iDrive Cloud Backup', 'pCloud Business', 'Synology C2 Storage',
        'Mega Business', 'Box Enterprise', 'Tresorit Business',
    ],
    other: [
        'CDN Cloudflare Pro', 'API Gateway AWS', 'Firebase Blaze Plan', 'Monitoring Datadog',
        'CI/CD GitHub Actions', 'DNS Premium', 'WAF Protection',
        'Load Balancer', 'Redis Cache', 'Elasticsearch Service',
    ],
};

const CUSTOMERS = [
    'Công ty Shopee VN', 'ABC Corp', 'Startup XYZ', 'Du lịch Nha Trang',
    'Công ty TNHH Tech', 'Cửa hàng Minh Phát', 'Agency Creative', 'Bệnh viện Hoàn Mỹ',
    'Trường ĐH Bách Khoa', 'Công ty Logistics VN', 'Shop Thời Trang', 'Studio Game Việt',
    'Fintech Solutions', 'Media Group', 'Real Estate Corp', 'Tech Company',
    'Nhà hàng Phở 24', 'Công ty Xây dựng An Phát', 'Tập đoàn FPT', 'Công ty Vinamilk',
];

const PROVIDERS = {
    domain: ['Tên Miền Việt Nam', 'Nhân Hòa', 'GoDaddy', 'Namecheap', 'PA Vietnam', 'VNNIC', 'Mắt Bão'],
    hosting: ['AZDIGI', 'HostGator', 'DigitalOcean', 'Vultr', 'Linode', 'AWS', 'Google Cloud', 'Tinohost'],
    ssl: ['DigiCert', 'Comodo', 'GlobalSign', 'GeoTrust', 'RapidSSL', 'Sectigo'],
    email: ['Google Workspace', 'Microsoft 365', 'Zoho', 'ProtonMail', 'Yandex', 'Fastmail'],
    storage: ['Google Cloud', 'AWS', 'Dropbox', 'Microsoft', 'Backblaze', 'Wasabi', 'Synology'],
    other: ['Cloudflare', 'AWS', 'Google Cloud', 'Firebase', 'Datadog', 'GitHub', 'DigitalOcean'],
};

const NOTES_POOL = [
    'Gia hạn hàng năm', 'Gói doanh nghiệp', 'Đang sử dụng cho production',
    'Khách hàng VIP', 'Hợp đồng dài hạn', 'Giảm giá renewal 15%',
    'Bao gồm support 24/7', 'Auto-renew đã tắt', 'Thanh toán qua chuyển khoản',
    'Liên hệ sales để gia hạn', 'Domain WHOIS privacy enabled',
    'Cần backup trước khi hết hạn', 'Upgrade gói mới',
    'Ghi chú dài để test: Đây là ghi chú rất dài để kiểm tra tính năng truncate, khi nội dung vượt quá 200px sẽ hiển thị dấu ba chấm (...) và hover vào sẽ hiện đầy đủ nội dung.',
    'Khách hàng yêu cầu gia hạn sớm 2 tuần, đã liên hệ bộ phận kỹ thuật để backup dữ liệu trước khi gia hạn. Thanh toán bằng chuyển khoản ngân hàng Vietcombank, mã GD: VCB20250301-12345.',
    null, null, null,
];

const REGISTRATION_EMAILS = {
    domain: [
        'admin@techcorp.vn', 'it@abc-corp.com', 'domains@startup-xyz.io',
        'webmaster@shopee-store.vn', 'tech@tiki-mall.com', 'info@lazada-shop.vn',
        'contact@sendo-deals.vn', 'hostmaster@media-agency.vn',
        'nguyen.van.a@gmail.com', 'tran.minh@outlook.com', 'le.hoang@yahoo.com',
    ],
    hosting: [
        'admin@techcorp.vn', 'devops@abc-corp.com', 'server@startup-xyz.io',
        'hosting@tech-solution.dev', 'cloud@fintech-app.vn', 'ops@logistics.vn',
        'sysadmin@game-studio.io', 'infra@media-agency.vn',
        'pham.duc@gmail.com', 'do.thanh@hotmail.com',
    ],
    ssl: [
        'ssl@techcorp.vn', 'security@abc-corp.com', 'it-security@startup-xyz.io',
        'admin@tech-solution.dev', 'certs@fintech-app.vn',
        'hoang.anh@gmail.com', 'vu.minh@outlook.com',
    ],
    email: [
        'admin@techcorp.vn', 'it@abc-corp.com', 'workspace@startup-xyz.io',
        'office@media-agency.vn', 'admin@edu-center.vn',
        'nguyen.thanh@gmail.com', 'tran.huong@yahoo.com',
    ],
    storage: [
        'storage@techcorp.vn', 'backup@abc-corp.com', 'cloud@startup-xyz.io',
        'data@tech-solution.dev', 'nas@logistics.vn',
        'le.van.b@gmail.com', 'pham.hoa@outlook.com',
    ],
    other: [
        'admin@techcorp.vn', 'devops@abc-corp.com', 'infra@startup-xyz.io',
        'ops@tech-solution.dev', 'platform@fintech-app.vn',
        'do.quang@gmail.com', 'vu.thi.c@outlook.com',
        null, null,
    ],
};

const RENEW_NOTES = [
    'Gia hạn đúng hạn', 'Gia hạn trước hạn 1 tuần', 'Upgrade gói mới',
    'Giảm giá renewal 10%', 'Gia hạn qua chuyển khoản', 'Gia hạn dùng hạn',
    'Thanh toán MoMo', 'Chuyển khoản ngân hàng', 'Thanh toán thẻ Visa',
    'Gia hạn kèm upgrade gói từ Basic lên Premium, bao gồm thêm 50GB storage và priority support 24/7. Đã thanh toán qua invoice #INV-2025-0042.',
    'Khách hàng VIP được giảm 20% cho lần gia hạn này. Hợp đồng mới có hiệu lực từ ngày gia hạn, bao gồm cam kết SLA uptime 99.95%.',
    null, null,
];

const SERVICE_TYPES = ['domain', 'hosting', 'ssl', 'email', 'storage', 'other'];

// Weighted periods: mostly 6 or 12 months
const PERIODS = [3, 6, 6, 6, 12, 12, 12, 12, 12, 24, 24, 36];

// ============================================
// Helpers
// ============================================

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function toISO(date) { return date.toISOString().split('T')[0]; }

function toTimestamp(date) {
    // Random hour/minute/second for realistic timestamps
    const h = randomInt(7, 22);
    const m = randomInt(0, 59);
    const s = randomInt(0, 59);
    const d = new Date(date);
    d.setHours(h, m, s, 0);
    return d.toISOString();
}

function addMonths(date, months) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
}

function randomCost(type) {
    const ranges = {
        domain: [150_000, 600_000],
        hosting: [500_000, 5_000_000],
        ssl: [200_000, 2_000_000],
        email: [1_000_000, 5_000_000],
        storage: [500_000, 3_500_000],
        other: [300_000, 6_000_000],
    };
    const [min, max] = ranges[type];
    return Math.round(randomInt(min, max) / 50_000) * 50_000;
}

/** Vary cost ±15% from base, rounded to 50k, min 50k */
function varyCost(base) {
    const variation = base * (randomInt(-15, 15) / 100);
    return Math.max(50_000, Math.round((base + variation) / 50_000) * 50_000);
}

/** Format cost for audit log display */
function formatCostForAudit(cost) {
    return cost.toLocaleString('vi-VN') + ' ₫';
}

// ============================================
// Status distribution for realistic expiry spread
// ============================================
const STATUS_SLOTS = [
    { label: 'overdue', minDays: -60, maxDays: -1 },
    { label: '1day', minDays: 0, maxDays: 1 },
    { label: '3days', minDays: 2, maxDays: 3 },
    { label: '1week', minDays: 4, maxDays: 7 },
    { label: '2weeks', minDays: 8, maxDays: 14 },
    { label: '1month', minDays: 15, maxDays: 30 },
    { label: 'safe', minDays: 31, maxDays: 365 },
];

/**
 * Heavy hitters — guaranteed items with >10 history records each.
 * Short periods + old purchase dates = lots of renewals.
 * This ensures the pagination on detail page tables can be tested.
 */
const HEAVY_HITTERS = [
    { name: 'techcorp.vn', type: 'domain', period: 6, originYear: 2012, customer: 'Tech Company', provider: 'Tên Miền Việt Nam' },
    { name: 'Cloud VPS Pro', type: 'hosting', period: 6, originYear: 2013, customer: 'Công ty TNHH Tech', provider: 'AZDIGI' },
    { name: 'Google Workspace Business', type: 'email', period: 6, originYear: 2014, customer: 'Media Group', provider: 'Google Workspace' },
    // 3-month period items → guaranteed renewal_history entries in Q1 2026
    { name: 'Redis Cache', type: 'other', period: 3, originYear: 2020, customer: 'Fintech Solutions', provider: 'AWS' },
    { name: 'SSL Comodo PositiveSSL', type: 'ssl', period: 3, originYear: 2021, customer: 'ABC Corp', provider: 'Comodo' },
];

// ============================================
// Core generation
// ============================================

/**
 * Generate a renewal with purchase date going back many years.
 * Key logic:
 *   - originYear: random from 2012..2024 (ensures >10 years of data)
 *   - purchase_date is in originYear
 *   - renewCount = number of period cycles from purchase to current expiry
 *   - Expiry date follows from purchase + (renewCount + 1) * period
 */
function generateRenewal(slotIndex, now, heavyHitter) {
    const type = heavyHitter?.type || pick(SERVICE_TYPES);
    const period = heavyHitter?.period || pick(PERIODS);

    let originYear;
    if (heavyHitter) {
        originYear = heavyHitter.originYear;
    } else {
        // Origin year: weighted distribution
        const roll = Math.random();
        if (roll < 0.25) originYear = randomInt(2012, 2015);
        else if (roll < 0.55) originYear = randomInt(2016, 2019);
        else if (roll < 0.80) originYear = randomInt(2020, 2022);
        else originYear = randomInt(2023, 2025);
    }

    const purchaseMonth = randomInt(1, 12);
    const purchaseDay = randomInt(1, 28);
    const purchaseDate = new Date(originYear, purchaseMonth - 1, purchaseDay);

    const monthsSincePurchase = (now.getFullYear() - purchaseDate.getFullYear()) * 12 +
        (now.getMonth() - purchaseDate.getMonth());
    const maxCycles = Math.max(1, Math.floor(monthsSincePurchase / period));
    // Heavy hitters: +1 extra cycle → pushes expiry into the future
    // → the last renewal_history record will have renewed_date in current year
    const renewCount = heavyHitter ? maxCycles : Math.max(0, maxCycles - 1);

    let expiryDate = addMonths(purchaseDate, (renewCount + 1) * period);

    // Apply status slot (only for non-heavy-hitter items)
    if (!heavyHitter && slotIndex !== undefined && slotIndex < STATUS_SLOTS.length) {
        const slot = STATUS_SLOTS[slotIndex];
        const targetDays = randomInt(slot.minDays, slot.maxDays);
        expiryDate = new Date(now);
        expiryDate.setDate(expiryDate.getDate() + targetDays);
    }

    const baseCost = randomCost(type);
    const createdAt = new Date(purchaseDate);
    createdAt.setDate(createdAt.getDate() + randomInt(0, 30));
    const updatedAt = new Date(now);
    updatedAt.setDate(updatedAt.getDate() - randomInt(0, 90));

    return {
        name: heavyHitter?.name || pick(NAMES[type]),
        type,
        customer: heavyHitter?.customer || pick(CUSTOMERS),
        provider: heavyHitter?.provider || pick(PROVIDERS[type]),
        expiry_date: toISO(expiryDate),
        cost: baseCost,
        renewal_period: period,
        purchase_date: toISO(purchaseDate),
        notes: pick(NOTES_POOL),
        registration_email: pick(REGISTRATION_EMAILS[type]),
        is_active: true,
        created_at: toTimestamp(createdAt),
        updated_at: toTimestamp(updatedAt),
        _renewCount: renewCount,
        _purchaseDate: purchaseDate,
        _baseCost: baseCost,
    };
}

/**
 * Generate renewal history chain going backward from current expiry.
 * Each record: old_expiry → new_expiry, spaced by period months.
 * renewed_date = random 1-14 days before old_expiry.
 * Cost varies ±15% per renewal (realistic price fluctuation).
 */
function generateHistory(renewalId, currentExpiry, baseCost, period, renewCount, purchaseDate) {
    const records = [];
    const now = new Date();
    let expiry = new Date(currentExpiry);
    const purchase = new Date(purchaseDate);

    for (let i = 0; i < renewCount; i++) {
        const newExpiry = new Date(expiry);
        const oldExpiry = addMonths(newExpiry, -period);

        // renewed_date = a few days before old_expiry
        const renewedDate = new Date(oldExpiry);
        renewedDate.setDate(renewedDate.getDate() - randomInt(1, 14));

        // Must be after purchase and in the past
        if (renewedDate <= purchase) break;
        if (renewedDate > now) break;

        const historyCost = varyCost(baseCost);

        // created_at for history record = close to renewed_date
        const histCreatedAt = new Date(renewedDate);
        histCreatedAt.setHours(randomInt(7, 22), randomInt(0, 59), randomInt(0, 59));

        records.push({
            renewal_id: renewalId,
            renewed_date: toISO(renewedDate),
            old_expiry: toISO(oldExpiry),
            new_expiry: toISO(newExpiry),
            cost: historyCost,
            period_months: period,
            notes: pick(RENEW_NOTES),
            created_at: histCreatedAt.toISOString(),
        });

        expiry = oldExpiry;
    }

    return records;
}

/**
 * Generate audit_log entries for a renewal.
 * - 1 'create' entry at created_at
 * - 1 'renew' entry per history record
 * - Random 'update' entries (0-2) to simulate edits
 */
function generateAuditLog(renewalId, renewal, historyRecords) {
    const entries = [];

    // 1. Create entry
    entries.push({
        renewal_id: renewalId,
        action: 'create',
        changes: null,
        created_at: renewal.created_at,
    });

    // 2. Renew entries (from history)
    for (const h of historyRecords) {
        entries.push({
            renewal_id: renewalId,
            action: 'renew',
            changes: {
                expiry_date: { old: h.old_expiry, new: h.new_expiry },
                cost: { old: null, new: h.cost },
            },
            created_at: h.created_at,
        });
    }

    // 3. Random update entries (more edits for items with many renewals for pagination testing)
    const editCount = historyRecords.length > 10 ? randomInt(3, 6) : randomInt(0, 2);
    const now = new Date();
    const EDIT_FIELDS = [
        { field: 'cost', oldFn: () => formatCostForAudit(randomCost(renewal.type)), newFn: () => formatCostForAudit(randomCost(renewal.type)) },
        { field: 'notes', oldFn: () => pick(NOTES_POOL) || '(trống)', newFn: () => pick(NOTES_POOL) || 'Ghi chú mới' },
        { field: 'customer', oldFn: () => pick(CUSTOMERS), newFn: () => pick(CUSTOMERS) },
        { field: 'provider', oldFn: () => pick(PROVIDERS[renewal.type]), newFn: () => pick(PROVIDERS[renewal.type]) },
        { field: 'name', oldFn: () => pick(NAMES[renewal.type]), newFn: () => renewal.name },
        { field: 'registration_email', oldFn: () => pick(REGISTRATION_EMAILS[renewal.type]) || '(trống)', newFn: () => pick(REGISTRATION_EMAILS[renewal.type]) || 'new@example.com' },
    ];
    for (let i = 0; i < editCount; i++) {
        const editDate = new Date(now);
        editDate.setDate(editDate.getDate() - randomInt(1, 1000));
        const ef = pick(EDIT_FIELDS);
        entries.push({
            renewal_id: renewalId,
            action: 'update',
            changes: {
                [ef.field]: { old: ef.oldFn(), new: ef.newFn() },
            },
            created_at: toTimestamp(editDate),
        });
    }

    return entries;
}

// ============================================
// Main
// ============================================

async function main() {
    const args = process.argv.slice(2);
    const shouldClear = args.includes('--clear');
    const countArg = args.find(a => !a.startsWith('--'));
    const count = parseInt(countArg) || 20;
    const now = new Date();

    console.log('🌱 Renewal Reminder — Seed Script v2');
    console.log(`   Items: ${count} | Clear: ${shouldClear ? 'YES ⚠️' : 'NO'}`);
    console.log('');

    // Step 1: Clear
    if (shouldClear) {
        console.log('🗑️  Clearing existing data...');
        await supabase.from('audit_log').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('renewal_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('notification_log').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('renewals').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        console.log('   ✅ Cleared!\n');
    }

    // Step 2: Generate renewals
    console.log(`📝 Generating ${count} renewals (including ${HEAVY_HITTERS.length} heavy hitters)...`);
    const renewals = [];
    const usedNames = new Set();

    // First: insert heavy hitters (guaranteed >10 history records each)
    for (const hh of HEAVY_HITTERS) {
        const renewal = generateRenewal(undefined, now, hh);
        usedNames.add(renewal.name);
        renewals.push(renewal);
    }

    // Then: fill rest with random items
    for (let i = renewals.length; i < count; i++) {
        let renewal;
        let attempts = 0;
        do {
            renewal = generateRenewal(i, now);
            attempts++;
        } while (usedNames.has(renewal.name) && attempts < 50);
        usedNames.add(renewal.name);
        renewals.push(renewal);
    }

    // Strip internal fields
    const toInsert = renewals.map(({ _renewCount, _purchaseDate, _baseCost, ...rest }) => rest);

    const { data: inserted, error: insertErr } = await supabase
        .from('renewals')
        .insert(toInsert)
        .select('id, name, type, cost, expiry_date, renewal_period, purchase_date, registration_email, created_at');

    if (insertErr) {
        console.error('❌ Insert failed:', insertErr.message);
        process.exit(1);
    }
    console.log(`   ✅ Created ${inserted.length} renewals\n`);

    // Step 3: Generate history
    console.log('📜 Generating renewal history...');
    let totalHistory = 0;
    const allAuditEntries = [];
    const yearCostMap = {};

    for (let idx = 0; idx < inserted.length; idx++) {
        const item = inserted[idx];
        const meta = renewals[idx];

        const records = generateHistory(
            item.id,
            item.expiry_date,
            meta._baseCost,
            meta.renewal_period,
            meta._renewCount,
            meta.purchase_date,
        );

        if (records.length > 0) {
            const { error: histErr } = await supabase.from('renewal_history').insert(records);
            if (histErr) {
                console.warn(`   ⚠️ History for ${item.name}:`, histErr.message);
            } else {
                totalHistory += records.length;
                console.log(`   ${item.name}: ${records.length} renewal(s)`);

                // Track cost by year
                for (const r of records) {
                    const year = new Date(r.renewed_date).getFullYear();
                    yearCostMap[year] = (yearCostMap[year] || 0) + r.cost;
                }
            }
        }

        // Generate audit entries
        const auditEntries = generateAuditLog(item.id, meta, records);
        allAuditEntries.push(...auditEntries);
    }

    console.log(`   ✅ Created ${totalHistory} history records\n`);

    // Step 4: Insert audit log
    console.log(`📋 Inserting ${allAuditEntries.length} audit log entries...`);
    if (allAuditEntries.length > 0) {
        // Insert in batches of 100
        for (let i = 0; i < allAuditEntries.length; i += 100) {
            const batch = allAuditEntries.slice(i, i + 100);
            const { error: auditErr } = await supabase.from('audit_log').insert(batch);
            if (auditErr) console.warn('   ⚠️ Audit batch:', auditErr.message);
        }
        console.log(`   ✅ Done!\n`);
    }

    // Step 5: Summary
    console.log('═══════════════════════════════════════');
    console.log('📊 Summary');
    console.log('═══════════════════════════════════════');

    const typeCounts = {};
    let totalCost = 0;
    for (const r of renewals) {
        typeCounts[r.type] = (typeCounts[r.type] || 0) + 1;
        totalCost += r.cost;
    }

    console.log(`\n   Renewals: ${inserted.length}`);
    console.log(`   History records: ${totalHistory}`);
    console.log(`   Audit entries: ${allAuditEntries.length}`);
    console.log(`   Total current cost: ${totalCost.toLocaleString('vi-VN')} ₫\n`);

    console.log('   By type:');
    for (const [type, cnt] of Object.entries(typeCounts).sort((a, b) => b[1] - a[1])) {
        console.log(`     ${type.padEnd(10)} ${cnt}`);
    }

    // Cost by year
    const years = Object.keys(yearCostMap).sort();
    console.log(`\n   Cost by year (${years.length} years):`);
    for (const year of years) {
        console.log(`     ${year}  ${yearCostMap[year].toLocaleString('vi-VN')} ₫`);
    }

    if (years.length <= 10) {
        console.warn(`\n   ⚠️  Only ${years.length} years of history. Consider running with more items (30+) for >10 years.`);
    }

    console.log('\n✨ Done! Refresh browser to see new data.');
}

main().catch(err => {
    console.error('❌ Fatal error:', err);
    process.exit(1);
});
