/**
 * Renewal Detail Page — Shows single renewal details + history
 * Route: #/renewal/:id
 */
import { createHistoryView } from '../views/historyView.js';
import { fetchRenewalById } from '../fetchers/renewalsFetcher.js';
import { fetchHistory } from '../fetchers/historyFetcher.js';
import { navigate } from '../lib/router.js';

export function createRenewalDetailPage({ id }) {
    let state = {
        renewal: null,
        history: [],
        loading: true,
    };

    const historyView = createHistoryView({
        onBack: () => navigate('#/'),
    });

    // Load data
    Promise.all([
        fetchRenewalById(id),
        fetchHistory(id),
    ]).then(([renewal, history]) => {
        state = { ...state, renewal, history, loading: false };
        historyView.update(state);
    }).catch(err => {
        console.error('Failed to load renewal detail:', err);
        state = { ...state, loading: false };
        historyView.update(state);
    });

    // Initial render
    historyView.update(state);

    return { root: historyView.root };
}
