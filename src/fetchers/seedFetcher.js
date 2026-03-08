/**
 * Seed Fetcher — Check empty database & insert sample data
 * Uses frontend Supabase client (api.js)
 * Simplified version of scripts/seed.js for browser use
 */
import { supabase } from '../api.js';

// ─── Data Pools (subset of scripts/seed.js) ──────────

const NAMES = {
    domain: ['shopee-store.vn', 'tiki-mall.com', 'lazada-shop.vn', 'abc-corp.com', 'startup-xyz.io', 'travel-vn.com', 'food-delivery.vn', 'tech-solution.dev', 'media-agency.vn', 'beauty-shop.com'],
    hosting: ['Cloud VPS Pro', 'Shared Hosting Basic', 'Dedicated Server', 'WordPress Hosting', 'VPS SSD 4GB', 'Cloud Server Premium', 'NVMe VPS Ultra', 'Hosting Starter Pack'],
    ssl: ['SSL Wildcard *.abc.com', 'SSL EV Certificate', 'SSL DV Standard', 'Multi-domain SSL', 'SSL Comodo PositiveSSL', 'SSL DigiCert Pro'],
    email: ['Google Workspace Business', 'Microsoft 365 Basic', 'Zoho Mail Premium', 'ProtonMail Business', 'Titan Email Pro'],
    storage: ['Google Drive Business', 'Dropbox Business', 'OneDrive for Business', 'AWS S3 Bucket', 'Backblaze B2 Cloud'],
    other: ['CDN Cloudflare Pro', 'API Gateway AWS', 'Firebase Blaze Plan', 'Monitoring Datadog', 'CI/CD GitHub Actions'],
};

const CUSTOMERS = [
    'Công ty Shopee VN', 'ABC Corp', 'Startup XYZ', 'Du lịch Nha Trang',
    'Công ty TNHH Tech', 'Agency Creative', 'Bệnh viện Hoàn Mỹ',
    'Trường ĐH Bách Khoa', 'Fintech Solutions', 'Media Group',
];

const PROVIDERS = {
    domain: ['Tên Miền Việt Nam', 'Nhân Hòa', 'GoDaddy', 'Namecheap', 'PA Vietnam'],
    hosting: ['AZDIGI', 'HostGator', 'DigitalOcean', 'Vultr', 'Linode', 'Tinohost'],
    ssl: ['DigiCert', 'Comodo', 'GlobalSign', 'GeoTrust', 'Sectigo'],
    email: ['Google Workspace', 'Microsoft 365', 'Zoho', 'ProtonMail'],
    storage: ['Google Cloud', 'AWS', 'Dropbox', 'Microsoft', 'Backblaze'],
    other: ['Cloudflare', 'AWS', 'Google Cloud', 'Firebase', 'GitHub'],
};

const NOTES_POOL = [
    'Gia hạn hàng năm', 'Gói doanh nghiệp', 'Đang sử dụng cho production',
    'Khách hàng VIP', 'Hợp đồng dài hạn', 'Giảm giá renewal 15%',
    'Bao gồm support 24/7', 'Auto-renew đã tắt', null, null,
];

const SERVICE_TYPES = ['domain', 'hosting', 'ssl', 'email', 'storage', 'other'];
const PERIODS = [6, 6, 12, 12, 12, 12, 24];

// ─── Helpers ─────────────────────────────────────────

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function toISO(date) { return date.toISOString().split('T')[0]; }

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
    const [min, max] = ranges[type] || [200_000, 3_000_000];
    return Math.round(randomInt(min, max) / 50_000) * 50_000;
}

function varyCost(base) {
    const variation = base * (randomInt(-15, 15) / 100);
    return Math.max(50_000, Math.round((base + variation) / 50_000) * 50_000);
}

// Status distribution for realistic expiry spread
const STATUS_SLOTS = [
    { minDays: -60, maxDays: -1 },   // overdue
    { minDays: 0, maxDays: 1 },      // 1day
    { minDays: 2, maxDays: 3 },      // 3days
    { minDays: 4, maxDays: 7 },      // 1week
    { minDays: 8, maxDays: 14 },     // 2weeks
    { minDays: 15, maxDays: 30 },    // 1month
    { minDays: 31, maxDays: 365 },   // safe
];

// ─── Core ────────────────────────────────────────────

function generateRenewal(index, now) {
    const type = pick(SERVICE_TYPES);
    const period = pick(PERIODS);
    const originYear = randomInt(2016, 2024);
    const purchaseDate = new Date(originYear, randomInt(0, 11), randomInt(1, 28));

    const monthsSince = (now.getFullYear() - purchaseDate.getFullYear()) * 12 +
        (now.getMonth() - purchaseDate.getMonth());
    const maxCycles = Math.max(1, Math.floor(monthsSince / period));
    const renewCount = Math.max(0, maxCycles - 1);

    // Apply status slot for variety
    const slot = STATUS_SLOTS[index % STATUS_SLOTS.length];
    const targetDays = randomInt(slot.minDays, slot.maxDays);
    const expiryDate = new Date(now);
    expiryDate.setDate(expiryDate.getDate() + targetDays);

    const baseCost = randomCost(type);

    return {
        name: pick(NAMES[type]),
        type,
        customer: pick(CUSTOMERS),
        provider: pick(PROVIDERS[type]),
        expiry_date: toISO(expiryDate),
        cost: baseCost,
        renewal_period: period,
        purchase_date: toISO(purchaseDate),
        notes: pick(NOTES_POOL),
        is_active: true,
        _renewCount: renewCount,
        _baseCost: baseCost,
        _purchaseDate: purchaseDate,
    };
}

function generateHistory(renewalId, currentExpiry, baseCost, period, renewCount, purchaseDate) {
    const records = [];
    const now = new Date();
    let expiry = new Date(currentExpiry);
    const purchase = new Date(purchaseDate);

    for (let i = 0; i < renewCount && i < 8; i++) {
        const newExpiry = new Date(expiry);
        const oldExpiry = addMonths(newExpiry, -period);
        const renewedDate = new Date(oldExpiry);
        renewedDate.setDate(renewedDate.getDate() - randomInt(1, 14));

        if (renewedDate <= purchase || renewedDate > now) break;

        records.push({
            renewal_id: renewalId,
            renewed_date: toISO(renewedDate),
            old_expiry: toISO(oldExpiry),
            new_expiry: toISO(newExpiry),
            cost: varyCost(baseCost),
            period_months: period,
            notes: pick(NOTES_POOL),
        });

        expiry = oldExpiry;
    }
    return records;
}

// ─── Public API ──────────────────────────────────────

/**
 * Check if the renewals table is empty
 * @returns {Promise<boolean>}
 */
export async function checkIsEmptyDatabase() {
    try {
        const { count, error } = await supabase
            .from('renewals')
            .select('id', { count: 'exact', head: true });
        if (error) return false;
        return count === 0;
    } catch {
        return false;
    }
}

/**
 * Seed sample data: clear existing → insert 20 renewals + history
 * @param {(progress: {step: string, percent: number}) => void} onProgress
 * @returns {Promise<{success: boolean, count?: number, error?: string}>}
 */
export async function runSeedData(onProgress) {
    try {
        const now = new Date();

        // Step 1: Clear existing data
        onProgress?.({ step: 'Đang xoá dữ liệu cũ...', percent: 10 });
        const dummy = '00000000-0000-0000-0000-000000000000';
        await supabase.from('audit_log').delete().neq('id', dummy);
        await supabase.from('renewal_history').delete().neq('id', dummy);
        await supabase.from('notification_log').delete().neq('id', dummy);
        await supabase.from('renewals').delete().neq('id', dummy);

        // Step 2: Generate 20 renewals
        onProgress?.({ step: 'Đang tạo dữ liệu mẫu...', percent: 30 });
        const count = 20;
        const renewals = [];
        const usedNames = new Set();

        for (let i = 0; i < count; i++) {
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
        const toInsert = renewals.map(({ _renewCount, _baseCost, _purchaseDate, ...rest }) => rest);

        const { data: inserted, error: insertErr } = await supabase
            .from('renewals')
            .insert(toInsert)
            .select('id, expiry_date, renewal_period, purchase_date');

        if (insertErr) throw new Error(insertErr.message);

        // Step 3: Generate history
        onProgress?.({ step: 'Đang tạo lịch sử gia hạn...', percent: 60 });
        let totalHistory = 0;

        for (let idx = 0; idx < inserted.length; idx++) {
            const item = inserted[idx];
            const meta = renewals[idx];

            const records = generateHistory(
                item.id,
                item.expiry_date,
                meta._baseCost,
                meta.renewal_period,
                meta._renewCount,
                meta._purchaseDate,
            );

            if (records.length > 0) {
                await supabase.from('renewal_history').insert(records);
                totalHistory += records.length;
            }

            onProgress?.({
                step: `Đang tạo lịch sử gia hạn... (${idx + 1}/${inserted.length})`,
                percent: 60 + Math.round((idx / inserted.length) * 35),
            });
        }

        onProgress?.({ step: 'Hoàn tất!', percent: 100 });

        return { success: true, count: inserted.length, historyCount: totalHistory };
    } catch (err) {
        return { success: false, error: err.message };
    }
}
