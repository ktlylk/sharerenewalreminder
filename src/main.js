import './styles.css';
import './shoelace.js';
import { initTheme } from './lib/theme.js';
import { initAuth } from './lib/authState.js';
import { createApp } from './app.js';

function loadApp() {
    // Initialize theme from localStorage (default: dark)
    initTheme();

    // Initialize auth state before creating app shell
    initAuth();

    const app = document.getElementById('app');
    createApp(app);

    // Register Service Worker for push notifications
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then((reg) => console.log('[SW] Registered:', reg.scope))
            .catch((err) => console.warn('[SW] Registration failed:', err));

        // Listen for notification click messages from SW
        navigator.serviceWorker.addEventListener('message', (event) => {
            if (event.data?.type === 'NOTIFICATION_CLICK' && event.data?.url) {
                // Use History API to navigate within the SPA
                window.history.pushState(null, '', event.data.url);
                window.dispatchEvent(new PopStateEvent('popstate'));
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', loadApp);
