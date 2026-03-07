/**
 * Reminder level calculator
 * Based on CORE_STATE_MACHINE thresholds
 */
import { daysRemaining } from './lib/formatDate.js';

/**
 * Reminder level definitions — ordered from most urgent to least
 * Each level maps to a color token defined in styles.css @theme
 */
const LEVELS = [
    { level: 'overdue',  maxDays: -1,  label: 'Quá hạn',     color: 'var(--color-overdue)',  badgeVariant: 'danger'  },
    { level: '1day',     maxDays: 1,   label: 'Còn 1 ngày',  color: 'var(--color-critical)', badgeVariant: 'danger'  },
    { level: '3days',    maxDays: 3,   label: 'Còn 3 ngày',  color: 'var(--color-high)',     badgeVariant: 'warning' },
    { level: '1week',    maxDays: 7,   label: 'Còn 1 tuần',  color: 'var(--color-warning)',  badgeVariant: 'warning' },
    { level: '2weeks',   maxDays: 14,  label: 'Còn 2 tuần',  color: 'var(--color-notice)',   badgeVariant: 'primary' },
    { level: '1month',   maxDays: 30,  label: 'Còn 1 tháng', color: 'var(--color-info)',     badgeVariant: 'success' },
    { level: 'safe',     maxDays: Infinity, label: 'An toàn', color: 'var(--color-safe)',     badgeVariant: 'success' },
];

/**
 * Get the reminder level for a renewal based on its expiry date
 * @param {string|Date} expiryDate
 * @returns {{ level: string, label: string, color: string, badgeVariant: string, days: number }}
 */
export function getReminderLevel(expiryDate) {
    const days = daysRemaining(expiryDate);

    for (const levelDef of LEVELS) {
        if (levelDef.level === 'overdue' && days < 0) {
            return { ...levelDef, days };
        }
        if (levelDef.level !== 'overdue' && days <= levelDef.maxDays) {
            return { ...levelDef, days };
        }
    }

    // Fallback to safe
    return { ...LEVELS[LEVELS.length - 1], days };
}

/**
 * Get urgency group for sorting/grouping
 * @param {string} level
 * @returns {number} Lower = more urgent
 */
export function getUrgencyOrder(level) {
    const idx = LEVELS.findIndex(l => l.level === level);
    return idx === -1 ? LEVELS.length : idx;
}

/**
 * Group renewals by urgency level
 * @param {Array} renewals - Array of renewal objects
 * @returns {Array<{ level: string, label: string, color: string, items: Array }>}
 */
export function groupByUrgency(renewals) {
    const groups = {};

    renewals.forEach(r => {
        const reminder = getReminderLevel(r.expiry_date);
        if (!groups[reminder.level]) {
            groups[reminder.level] = {
                level: reminder.level,
                label: reminder.label,
                color: reminder.color,
                badgeVariant: reminder.badgeVariant,
                items: []
            };
        }
        groups[reminder.level].items.push({ ...r, reminder });
    });

    // Sort groups by urgency order
    return LEVELS
        .map(l => groups[l.level])
        .filter(Boolean);
}

/**
 * Get status filter options
 * @returns {Array<{ value: string, label: string }>}
 */
export function getStatusFilters() {
    return [
        { value: 'all', label: 'Tất cả' },
        { value: 'overdue', label: 'Quá hạn' },
        { value: 'expiring', label: 'Sắp hết hạn' },
        { value: 'safe', label: 'An toàn' },
    ];
}
