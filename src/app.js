/**
 * App Shell — Central app orchestrator
 * Creates app layout (nav + topbar + main content), initializes router
 */
import { addRoute, initRouter, navigate, getCurrentRoute } from './lib/router.js';
import { createNavView } from './views/navView.js';
import { createTopbarView } from './views/topbarView.js';
import { createDashboardPage } from './pages/dashboardPage.js';
import { createRenewalFormPage } from './pages/renewalFormPage.js';
import { createRenewalDetailPage } from './pages/renewalDetailPage.js';
import { createAnalyticsPage } from './pages/analyticsPage.js';
import { createAnalyticsDetailPage } from './pages/analyticsDetailPage.js';
import { createSettingsPage } from './pages/settingsPage.js';
import { createTrashPage } from './pages/trashPage.js';
import { toggleTheme } from './lib/theme.js';
import { supabase } from './api.js';

/**
 * Initialize the app shell and routing
 * @param {HTMLElement} appEl - The #app container
 */
export function createApp(appEl) {
    // Create app shell structure
    appEl.innerHTML = '';
    appEl.classList.add('app-shell');

    // Main content area
    const main = document.createElement('main');
    main.className = 'app-main';
    main.id = 'main-content';

    // Bottom / sidebar navigation
    const nav = createNavView({
        onNavigate: (path) => navigate(path)
    });

    // Top bar (global: theme toggle + add button)
    const topbar = createTopbarView({
        onThemeToggle: () => {
            toggleTheme();
        },
        onAddClick: () => {
            navigate('/renewal/new');
        },
    });

    // Content wrapper (topbar + main)
    const contentArea = document.createElement('div');
    contentArea.className = 'app-content';
    contentArea.appendChild(topbar.root);
    contentArea.appendChild(main);

    appEl.appendChild(nav.root);
    appEl.appendChild(contentArea);

    // Register routes
    addRoute('/', () => createDashboardPage());
    addRoute('/renewal/new', () => createRenewalFormPage({ mode: 'create' }));
    addRoute('/renewal/:id/edit', (params) => createRenewalFormPage({ mode: 'edit', id: params.id }));
    addRoute('/renewal/:id', (params) => createRenewalDetailPage({ id: params.id }));
    addRoute('/analytics', () => createAnalyticsPage());
    addRoute('/analytics/customer/:name', (params) => createAnalyticsDetailPage({ type: 'customer', name: params.name }));
    addRoute('/analytics/provider/:name', (params) => createAnalyticsDetailPage({ type: 'provider', name: params.name }));
    addRoute('/trash', () => createTrashPage());
    addRoute('/settings', () => createSettingsPage());

    // Initialize router
    initRouter(main);

    // Update nav active state + topbar title on route change
    const updateNav = () => {
        const route = getCurrentRoute();
        nav.update({ currentRoute: route });
        topbar.updateTitle(route);
    };
    window.addEventListener('popstate', updateNav);
    updateNav();

    // Fetch alert count for nav badge
    fetchAlertCount().then(count => {
        nav.update({ currentRoute: getCurrentRoute(), alertCount: count });
    });

    // Sync topbar theme icon when theme changes from Settings page
    window.addEventListener('theme-changed', () => {
        topbar.updateThemeIcon();
    });
}

/**
 * Fetch count of renewals expiring within 30 days
 * @returns {Promise<number>}
 */
async function fetchAlertCount() {
    try {
        const cutoff = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const { count, error } = await supabase
            .from('renewals')
            .select('id', { count: 'exact', head: true })
            .eq('is_active', true)
            .is('deleted_at', null)
            .lte('expiry_date', cutoff);

        if (error) throw error;
        return count || 0;
    } catch {
        return 0;
    }
}
