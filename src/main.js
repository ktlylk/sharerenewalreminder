import './styles.css';
import './shoelace.js';
import { initTheme } from './lib/theme.js';
import { createApp } from './app.js';

function loadApp() {
    // Initialize theme from localStorage (default: dark)
    initTheme();

    const app = document.getElementById('app');
    createApp(app);

    // Register Service Worker for push notifications
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then((reg) => console.log('[SW] Registered:', reg.scope))
            .catch((err) => console.warn('[SW] Registration failed:', err));
    }
}

document.addEventListener('DOMContentLoaded', loadApp);
