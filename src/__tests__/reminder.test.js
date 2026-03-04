/**
 * Unit Tests: Reminder level calculator
 * Tests for getReminderLevel, getUrgencyOrder, groupByUrgency
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getReminderLevel, getUrgencyOrder, groupByUrgency } from '../reminder.js';

describe('getReminderLevel', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-03-04T00:00:00'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('returns overdue for past dates', () => {
        const result = getReminderLevel('2026-03-01');
        expect(result.level).toBe('overdue');
        expect(result.days).toBe(-3);
        expect(result.label).toBe('Quá hạn');
        expect(result.badgeVariant).toBe('danger');
    });

    it('returns 1day for tomorrow', () => {
        const result = getReminderLevel('2026-03-05');
        expect(result.level).toBe('1day');
        expect(result.days).toBe(1);
    });

    it('returns 3days for 2-3 days out', () => {
        const result = getReminderLevel('2026-03-07');
        expect(result.level).toBe('3days');
        expect(result.days).toBe(3);
    });

    it('returns 1week for 4-7 days out', () => {
        const result = getReminderLevel('2026-03-11');
        expect(result.level).toBe('1week');
        expect(result.days).toBe(7);
    });

    it('returns 2weeks for 8-14 days out', () => {
        const result = getReminderLevel('2026-03-18');
        expect(result.level).toBe('2weeks');
        expect(result.days).toBe(14);
    });

    it('returns 1month for 15-30 days out', () => {
        const result = getReminderLevel('2026-04-03');
        expect(result.level).toBe('1month');
        expect(result.days).toBe(30);
    });

    it('returns safe for >30 days', () => {
        const result = getReminderLevel('2026-06-01');
        expect(result.level).toBe('safe');
        expect(result.label).toBe('An toàn');
        expect(result.badgeVariant).toBe('neutral');
    });

    it('returns overdue level=0 for today', () => {
        // Today = 0 days, which is <= -1? No. 0 is not < 0, so not overdue.
        // 0 <= 1, so it matches 1day.
        const result = getReminderLevel('2026-03-04');
        expect(result.level).toBe('1day');
        expect(result.days).toBe(0);
    });
});

describe('getUrgencyOrder', () => {
    it('overdue has lowest order (most urgent)', () => {
        expect(getUrgencyOrder('overdue')).toBe(0);
    });

    it('safe has highest order (least urgent)', () => {
        expect(getUrgencyOrder('safe')).toBe(6);
    });

    it('returns correct order for middle levels', () => {
        expect(getUrgencyOrder('1day')).toBe(1);
        expect(getUrgencyOrder('3days')).toBe(2);
        expect(getUrgencyOrder('1week')).toBe(3);
        expect(getUrgencyOrder('2weeks')).toBe(4);
        expect(getUrgencyOrder('1month')).toBe(5);
    });

    it('returns length for unknown level', () => {
        expect(getUrgencyOrder('unknown')).toBe(7);
    });
});

describe('groupByUrgency', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-03-04T00:00:00'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('groups renewals by urgency level', () => {
        const renewals = [
            { id: '1', name: 'Domain A', expiry_date: '2026-03-01' }, // overdue
            { id: '2', name: 'SSL B', expiry_date: '2026-03-05' },   // 1day
            { id: '3', name: 'Hosting C', expiry_date: '2026-06-01' }, // safe
        ];

        const groups = groupByUrgency(renewals);
        expect(groups).toHaveLength(3);
        expect(groups[0].level).toBe('overdue');
        expect(groups[0].items).toHaveLength(1);
        expect(groups[1].level).toBe('1day');
        expect(groups[2].level).toBe('safe');
    });

    it('returns empty array for no renewals', () => {
        const groups = groupByUrgency([]);
        expect(groups).toHaveLength(0);
    });

    it('groups are ordered by urgency', () => {
        const renewals = [
            { id: '1', name: 'Safe', expiry_date: '2026-06-01' },     // safe
            { id: '2', name: 'Overdue', expiry_date: '2026-02-01' },  // overdue
        ];

        const groups = groupByUrgency(renewals);
        expect(groups[0].level).toBe('overdue');
        expect(groups[1].level).toBe('safe');
    });
});
