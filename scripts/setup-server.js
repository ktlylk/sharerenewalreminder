#!/usr/bin/env node

/**
 * Renewal Reminder — Setup Wizard Server
 * Lightweight HTTP server for the web-based setup wizard.
 * Runs on http://localhost:3456 and auto-opens browser.
 *
 * Usage: node scripts/setup-server.js
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { execSync, exec, spawn } from 'child_process';

const require = createRequire(import.meta.url);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = 3456;

// ─── Helpers ─────────────────────────────────────────────

function updateEnvValue(content, key, value) {
    const regex = new RegExp(`${key}=.*`);
    if (content.includes(`${key}=`)) {
        return content.replace(regex, `${key}=${value}`);
    }
    return content + `\n${key}=${value}`;
}

function openBrowser(url) {
    const platform = process.platform;
    try {
        if (platform === 'win32') exec(`start "" "${url}"`);
        else if (platform === 'darwin') exec(`open "${url}"`);
        else exec(`xdg-open "${url}"`);
    } catch { /* silent */ }
}

function getMimeType(ext) {
    const types = {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.json': 'application/json',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
    };
    return types[ext] || 'text/plain';
}

// ─── API Handlers ────────────────────────────────────────

function handleGetEnv() {
    const envPath = path.join(ROOT, '.env');
    const examplePath = path.join(ROOT, '.env.example');

    // Create .env from example if not exists
    if (!fs.existsSync(envPath) && fs.existsSync(examplePath)) {
        fs.copyFileSync(examplePath, envPath);
    }

    const envContent = fs.existsSync(envPath)
        ? fs.readFileSync(envPath, 'utf8')
        : '';

    // Parse env values
    const values = {};
    envContent.split('\n').forEach(line => {
        const match = line.match(/^([A-Z_]+)=(.*)$/);
        if (match) values[match[1]] = match[2];
    });

    return { success: true, values };
}




function handleSaveEnv(body) {
    try {
        const data = JSON.parse(body);
        const envPath = path.join(ROOT, '.env');
        const examplePath = path.join(ROOT, '.env.example');

        // Start from existing .env or .env.example
        let content = '';
        if (fs.existsSync(envPath)) {
            content = fs.readFileSync(envPath, 'utf8');
        } else if (fs.existsSync(examplePath)) {
            content = fs.readFileSync(examplePath, 'utf8');
        }

        // Update each provided value
        for (const [key, value] of Object.entries(data)) {
            if (value !== undefined && value !== '') {
                content = updateEnvValue(content, key, value);
            }
        }

        fs.writeFileSync(envPath, content);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
}

function handleCheckPrereqs() {
    const nodeVersion = process.version;
    let npmVersion = '';
    try {
        npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
    } catch { /* */ }

    const hasNodeModules = fs.existsSync(path.join(ROOT, 'node_modules'));
    const hasEnv = fs.existsSync(path.join(ROOT, '.env'));
    const hasSchema = fs.existsSync(path.join(ROOT, 'supabase', 'schema.sql'));

    return {
        success: true,
        nodeVersion,
        npmVersion,
        hasNodeModules,
        hasEnv,
        hasSchema
    };
}

// ─── HTTP Server ─────────────────────────────────────────

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);

    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // API routes
    if (url.pathname === '/api/prereqs' && req.method === 'GET') {
        const result = handleCheckPrereqs();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
        return;
    }

    if (url.pathname === '/api/env' && req.method === 'GET') {
        const result = handleGetEnv();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
        return;
    }

    if (url.pathname === '/api/vapid' && req.method === 'GET') {
        try {
            const webpush = require('web-push');
            const keys = webpush.generateVAPIDKeys();

            // Auto-save to .env
            const envPath = path.join(ROOT, '.env');
            if (fs.existsSync(envPath)) {
                let content = fs.readFileSync(envPath, 'utf8');
                content = updateEnvValue(content, 'VITE_VAPID_PUBLIC_KEY', keys.publicKey);
                content = updateEnvValue(content, 'VAPID_PRIVATE_KEY', keys.privateKey);
                fs.writeFileSync(envPath, content);
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, publicKey: keys.publicKey, privateKey: keys.privateKey }));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: err.message }));
        }
        return;
    }

    if (url.pathname === '/api/save' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const result = handleSaveEnv(body);
            res.writeHead(result.success ? 200 : 500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
        });
        return;
    }

    if (url.pathname === '/api/shutdown' && req.method === 'POST') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
        setTimeout(() => {
            // Spawn npm run dev detached so it survives after this process exits
            const isWin = process.platform === 'win32';
            const devProcess = spawn(
                isWin ? 'cmd' : 'npm',
                isWin ? ['/c', 'start', 'cmd', '/k', 'npm run dev'] : ['run', 'dev'],
                {
                    cwd: ROOT,
                    detached: true,
                    stdio: 'ignore',
                    shell: !isWin,
                }
            );
            devProcess.unref();
            process.exit(0);
        }, 600);
        return;
    }

    // Serve static files from public/
    let filePath;
    if (url.pathname === '/' || url.pathname === '/setup') {
        filePath = path.join(ROOT, 'public', 'setup.html');
    } else {
        filePath = path.join(ROOT, 'public', url.pathname);
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath);
        const content = fs.readFileSync(filePath);
        res.writeHead(200, { 'Content-Type': getMimeType(ext) });
        res.end(content);
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log('');
    console.log('  ╔══════════════════════════════════════════════╗');
    console.log('  ║   🔔 Setup Wizard running!                   ║');
    console.log(`  ║   → http://localhost:${PORT}                    ║`);
    console.log('  ╚══════════════════════════════════════════════╝');
    console.log('');
    console.log('  Browser sẽ tự mở. Nếu không, truy cập link trên.');
    console.log('  Nhấn Ctrl+C để đóng server.');
    console.log('');

    openBrowser(`http://localhost:${PORT}`);
});
