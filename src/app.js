/**
 * App Shell — Central app orchestrator
 * Creates app layout (nav + main content), initializes router
 */
import { addRoute, initRouter, navigate, getCurrentRoute } from './lib/router.js';
import { createNavView } from './views/navView.js';
import { createDashboardPage } from './pages/dashboardPage.js';
import { createRenewalFormPage } from './pages/renewalFormPage.js';
import { createRenewalDetailPage } from './pages/renewalDetailPage.js';
import { createAnalyticsPage } from './pages/analyticsPage.js';
import { createSettingsPage } from './pages/settingsPage.js';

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

    // Bottom navigation
    const nav = createNavView({
        onNavigate: (hash) => navigate(hash)
    });

    appEl.appendChild(main);
    appEl.appendChild(nav.root);

    // Register routes
    addRoute('#/', () => createDashboardPage());
    addRoute('#/renewal/new', () => createRenewalFormPage({ mode: 'create' }));
    addRoute('#/renewal/:id/edit', (params) => createRenewalFormPage({ mode: 'edit', id: params.id }));
    addRoute('#/renewal/:id', (params) => createRenewalDetailPage({ id: params.id }));
    addRoute('#/analytics', () => createAnalyticsPage());
    addRoute('#/settings', () => createSettingsPage());

    // Initialize router
    initRouter(main);

    // Update nav active state on hash change
    const updateNav = () => {
        nav.update({ currentRoute: getCurrentRoute() });
    };
    window.addEventListener('hashchange', updateNav);
    updateNav();
}
