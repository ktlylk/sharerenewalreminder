/**
 * Analytics Detail Page — Customer/Provider drilldown
 * Route: #/analytics/customer/:name  or  #/analytics/provider/:name
 */
import { createAnalyticsDetailView } from '../views/analyticsDetailView.js';
import { fetchRenewals } from '../fetchers/renewalsFetcher.js';

export function createAnalyticsDetailPage({ type, name }) {
    const decodedName = decodeURIComponent(name);

    const view = createAnalyticsDetailView();
    view.update({ loading: true, type, name: decodedName, services: [] });

    // Fetch and filter
    fetchRenewals().then(renewals => {
        const filterField = type === 'customer' ? 'customer' : 'provider';
        const services = renewals.filter(r => r[filterField] === decodedName);

        // Sort: expired first, then by expiry_date ASC
        services.sort((a, b) => new Date(a.expiry_date) - new Date(b.expiry_date));

        view.update({ loading: false, type, name: decodedName, services });
    }).catch(err => {
        console.error('Failed to load services:', err);
        view.update({ loading: false, type, name: decodedName, services: [] });
    });

    return { root: view.root };
}
