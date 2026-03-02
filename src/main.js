import './styles.css';
import './shoelace.js';
import { initTheme } from './lib/theme.js';
import { createApp } from './app.js';

function loadApp() {
    // Initialize theme from localStorage (default: dark)
    initTheme();

    const app = document.getElementById('app');
    createApp(app);
}

document.addEventListener('DOMContentLoaded', loadApp);
