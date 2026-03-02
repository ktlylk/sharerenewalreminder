/**
 * Analytics Page — Cost analytics and statistics
 * Route: #/analytics
 * Supports time filter: all / this_year / 12_months
 */
import { createAnalyticsView } from '../views/analyticsView.js';
import { fetchCostByCustomer, fetchCostByType, fetchCostByYear, fetchCostByProvider, fetchMonthlyTrend, fetchYTDComparison } from '../fetchers/analyticsFetcher.js';
import { fetchRenewals } from '../fetchers/renewalsFetcher.js';
import { getReminderLevel } from '../reminder.js';

export function createAnalyticsPage() {
    // Raw data (unfiltered)
    let rawData = {
        costByCustomer: [],
        costByType: [],
        costByYear: [],
        costByProvider: [],
        monthlyTrend: [],
        ytdComparison: { currentMonth: 0, data: [] },
        renewals: [],
    };

    let timeFilter = 'all';
    let customFrom = '';
    let customTo = '';

    const view = createAnalyticsView();
    view.update({ loading: true, timeFilter });

    // Time filter handler — passed via state to view
    const onTimeFilterChange = (value) => {
        timeFilter = value;
        recompute();
    };

    const onCustomDateChange = (from, to) => {
        customFrom = from;
        customTo = to;
        recompute();
    };

    function filterByTime(renewals) {
        if (timeFilter === 'all') return renewals;
        const now = new Date();
        let cutoff, upperBound;
        switch (timeFilter) {
            case '1_month':
                cutoff = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                upperBound = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
                break;
            case '3_months':
                cutoff = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
                upperBound = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
                break;
            case '6_months':
                cutoff = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
                upperBound = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
                break;
            case '12_months':
                cutoff = new Date(now.getFullYear(), now.getMonth() - 12, now.getDate());
                upperBound = new Date(now.getFullYear(), now.getMonth() + 12, now.getDate());
                break;
            case 'this_year':
                cutoff = new Date(now.getFullYear(), 0, 1);
                upperBound = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
                break;
            case 'custom': {
                let items = renewals;
                if (customFrom) items = items.filter(r => new Date(r.expiry_date) >= new Date(customFrom));
                if (customTo) {
                    const to = new Date(customTo);
                    to.setHours(23, 59, 59, 999);
                    items = items.filter(r => new Date(r.expiry_date) <= to);
                }
                return items;
            }
        }
        if (cutoff) return renewals.filter(r => {
            const exp = new Date(r.expiry_date);
            return exp >= cutoff && exp <= upperBound;
        });
        return renewals;
    }

    function aggregateField(items, field) {
        const grouped = {};
        for (const item of items) {
            const key = item[field] || 'Không xác định';
            if (!grouped[key]) grouped[key] = { [field]: key, totalItems: 0, totalCost: 0 };
            grouped[key].totalItems++;
            grouped[key].totalCost += item.cost || 0;
        }
        return Object.values(grouped).sort((a, b) => b.totalCost - a.totalCost);
    }

    function recompute() {
        const filteredRenewals = filterByTime(rawData.renewals);

        // Re-aggregate from filtered renewals
        const costByCustomer = aggregateField(filteredRenewals, 'customer');
        const costByType = aggregateField(filteredRenewals, 'type');
        const costByProvider = aggregateField(filteredRenewals, 'provider');

        const now = new Date();

        // Monthly cost: SUM(cost / renewal_period) for non-overdue
        const monthlyCost = filteredRenewals
            .filter(r => getReminderLevel(r.expiry_date).level !== 'overdue')
            .reduce((sum, r) => {
                const cost = r.cost || 0;
                const period = r.renewal_period || 12;
                return sum + Math.round(cost / period);
            }, 0);

        // Total cost
        const totalCost = filteredRenewals.reduce((sum, r) => sum + (r.cost || 0), 0);

        // Upcoming 30 days
        const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const upcomingRenewals = filteredRenewals.filter(r => {
            const exp = new Date(r.expiry_date);
            return exp >= now && exp <= in30Days;
        });
        const upcomingCost = upcomingRenewals.reduce((sum, r) => sum + (r.cost || 0), 0);
        const upcomingCount = upcomingRenewals.length;

        view.update({
            loading: false,
            costByCustomer,
            costByType,
            costByYear: rawData.costByYear, // Year data comes from history, not filtered by expiry
            costByProvider,
            monthlyTrend: rawData.monthlyTrend, // History data not filtered
            ytdComparison: rawData.ytdComparison,
            renewals: filteredRenewals,
            monthlyCost,
            yearlyCost: monthlyCost * 12,
            totalCost,
            upcomingCost,
            upcomingCount,
            timeFilter,
            onTimeFilterChange,
            onCustomDateChange,
        });
    }

    // Fetch all data in parallel
    Promise.all([
        fetchCostByCustomer(),
        fetchCostByType(),
        fetchCostByYear(),
        fetchCostByProvider(),
        fetchMonthlyTrend(),
        fetchYTDComparison(),
        fetchRenewals(),
    ]).then(([costByCustomer, costByType, costByYear, costByProvider, monthlyTrend, ytdComparison, renewals]) => {
        rawData = { costByCustomer, costByType, costByYear, costByProvider, monthlyTrend, ytdComparison, renewals };
        recompute();
    }).catch(err => {
        console.error('Analytics fetch error:', err);
        view.update({ loading: false, timeFilter, onTimeFilterChange });
    });

    return {
        root: view.root,
        cleanup: view.cleanup,
    };
}
