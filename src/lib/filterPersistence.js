/**
 * Filter Persistence — save/load dashboard filter state to sessionStorage
 */

const STORAGE_KEY = 'rr_dashboard_state';

/**
 * Load persisted filter/sort state from sessionStorage
 * @returns {Object} saved state or empty object
 */
export function loadPersistedState() {
    try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return {};
}

/**
 * Persist filter/sort state to sessionStorage
 * @param {Object} state - dashboard state with filter/sort fields
 */
export function persistState(state) {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            typeFilter: state.typeFilter,
            statusFilter: state.statusFilter,
            sortBy: state.sortBy,
            timeFilter: state.timeFilter,
        }));
    } catch { /* ignore */ }
}
