#!/usr/bin/env node

/**
 * Renewal Reminder — Interactive Setup Wizard
 * Guides new users through project configuration.
 *
 * Usage: npm run setup
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// ─── Helpers ─────────────────────────────────────────────

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

const ask = (question) =>
    new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));

const log = {
    info: (msg) => console.log(`\x1b[36mℹ\x1b[0m  ${msg}`),
    success: (msg) => console.log(`\x1b[32m✅\x1b[0m ${msg}`),
    warn: (msg) => console.log(`\x1b[33m⚠️\x1b[0m  ${msg}`),
    error: (msg) => console.log(`\x1b[31m❌\x1b[0m ${msg}`),
    step: (n, total, msg) => console.log(`\n\x1b[35m[${n}/${total}]\x1b[0m ${msg}`),
    divider: () => console.log('\x1b[90m' + '─'.repeat(50) + '\x1b[0m'),
};

// ─── Step 1: Check Prerequisites ────────────────────────

function checkPrerequisites() {
    log.step(1, 5, '🔍 Checking prerequisites...');

    // Check Node.js version
    const nodeVersion = process.version;
    const major = parseInt(nodeVersion.slice(1).split('.')[0]);
    if (major < 18) {
        log.error(`Node.js >= 18 required. You have ${nodeVersion}`);
        log.info('Download: https://nodejs.org/');
        process.exit(1);
    }
    log.success(`Node.js ${nodeVersion}`);

    // Check npm
    try {
        const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
        log.success(`npm ${npmVersion}`);
    } catch {
        log.error('npm not found. Install Node.js from https://nodejs.org/');
        process.exit(1);
    }

    // Check if node_modules exists
    if (!fs.existsSync(path.join(ROOT, 'node_modules'))) {
        log.info('Installing dependencies...');
        execSync('npm install', { cwd: ROOT, stdio: 'inherit' });
        log.success('Dependencies installed');
    } else {
        log.success('Dependencies already installed');
    }
}

// ─── Step 2: Setup Environment ──────────────────────────

function updateEnvValue(envContent, key, value) {
    const regex = new RegExp(`${key}=.*`);
    if (envContent.includes(`${key}=`)) {
        return envContent.replace(regex, `${key}=${value}`);
    }
    return envContent + `\n${key}=${value}`;
}

async function setupEnvironment() {
    log.step(2, 5, '📝 Setting up environment variables...');

    const envPath = path.join(ROOT, '.env');
    const examplePath = path.join(ROOT, '.env.example');

    if (fs.existsSync(envPath)) {
        const answer = await ask('   .env already exists. Overwrite? (y/N): ');
        if (answer.toLowerCase() !== 'y') {
            log.info('Keeping existing .env');
            return;
        }
    }

    if (!fs.existsSync(examplePath)) {
        log.error('.env.example not found!');
        return;
    }

    fs.copyFileSync(examplePath, envPath);
    log.success('.env created from .env.example');

    log.divider();
    log.info('Configure your environment variables (press Enter to skip):');
    console.log('');

    // ── Supabase (Required) ──
    console.log('   📌 Supabase (BẮT BUỘC) — https://supabase.com');
    console.log('      → New Project → Settings → API → copy URL + keys');
    console.log('');

    let envContent = fs.readFileSync(envPath, 'utf8');

    const supabaseUrl = await ask('   SUPABASE_URL (https://xxx.supabase.co): ');
    if (supabaseUrl) {
        envContent = updateEnvValue(envContent, 'VITE_SUPABASE_URL', supabaseUrl);
        envContent = updateEnvValue(envContent, 'SUPABASE_URL', supabaseUrl);
        log.success('Supabase URL saved');
    }

    const anonKey = await ask('   SUPABASE_ANON_KEY: ');
    if (anonKey) {
        envContent = updateEnvValue(envContent, 'VITE_SUPABASE_ANON_KEY', anonKey);
        log.success('Anon key saved');
    }

    const serviceKey = await ask('   SUPABASE_SERVICE_KEY: ');
    if (serviceKey) {
        envContent = updateEnvValue(envContent, 'SUPABASE_SERVICE_KEY', serviceKey);
        log.success('Service key saved');
    }

    console.log('');

    // ── Telegram (Optional) ──
    console.log('   📌 Telegram Bot (tùy chọn) — https://t.me/BotFather');
    console.log('      → /newbot → copy token');
    console.log('');

    const telegramToken = await ask('   TELEGRAM_BOT_TOKEN (Enter to skip): ');
    if (telegramToken) {
        envContent = updateEnvValue(envContent, 'TELEGRAM_BOT_TOKEN', telegramToken);
        const chatId = await ask('   TELEGRAM_CHAT_ID: ');
        if (chatId) {
            envContent = updateEnvValue(envContent, 'TELEGRAM_CHAT_ID', chatId);
        }
        log.success('Telegram config saved');
    }

    console.log('');

    // ── SMTP (Optional) ──
    console.log('   📌 Gmail SMTP (tùy chọn) — cho Email cảnh báo thiết bị lạ');
    console.log('');

    const smtpUser = await ask('   SMTP_USER (Gmail address, Enter to skip): ');
    if (smtpUser) {
        envContent = updateEnvValue(envContent, 'SMTP_USER', smtpUser);
        const smtpPass = await ask('   SMTP_PASS (App Password 16 ký tự): ');
        if (smtpPass) {
            envContent = updateEnvValue(envContent, 'SMTP_PASS', smtpPass);
        }
        log.success('SMTP config saved');
    }

    // Save all changes
    fs.writeFileSync(envPath, envContent);
    console.log('');
    log.success('Environment variables saved to .env');
}

// ─── Step 3: Generate VAPID Keys ────────────────────────

async function generateVapidKeys() {
    log.step(3, 5, '🔑 VAPID Keys for Web Push...');

    try {
        const webpush = await import('web-push');
        const vapidKeys = webpush.default.generateVAPIDKeys();

        log.success('VAPID keys generated successfully!');
        console.log('');
        console.log('   Add these to your .env file:');
        console.log('');
        console.log(`   VITE_VAPID_PUBLIC_KEY=${vapidKeys.publicKey}`);
        console.log(`   VAPID_PRIVATE_KEY=${vapidKeys.privateKey}`);
        console.log('');

        // Try to auto-fill in .env
        const envPath = path.join(ROOT, '.env');
        if (fs.existsSync(envPath)) {
            let envContent = fs.readFileSync(envPath, 'utf8');
            envContent = envContent.replace(
                /VITE_VAPID_PUBLIC_KEY=.*/,
                `VITE_VAPID_PUBLIC_KEY=${vapidKeys.publicKey}`
            );
            envContent = envContent.replace(
                /VAPID_PRIVATE_KEY=.*/,
                `VAPID_PRIVATE_KEY=${vapidKeys.privateKey}`
            );
            fs.writeFileSync(envPath, envContent);
            log.success('VAPID keys auto-filled in .env');
        }
    } catch {
        log.warn('web-push not installed. Install it first:');
        console.log('   npm install web-push');
        console.log('   npx web-push generate-vapid-keys');
    }
}

// ─── Step 4: Database Setup ─────────────────────────────

async function setupDatabase() {
    log.step(4, 5, '🗄️ Database setup...');

    console.log('');
    console.log('   Supabase Setup:');
    console.log('   1. Go to https://supabase.com → New Project');
    console.log('   2. Region:  🇸🇬 Singapore (recommended for Vietnam)');
    console.log('   3. Go to SQL Editor');
    console.log('   4. Copy & run content from: supabase/schema.sql');
    console.log('');
    console.log('   Or use alternative databases:');
    console.log('   → See docs/DEPLOY_ALTERNATIVES.md#8-database-alternatives');
    console.log('');

    log.info('Schema file: supabase/schema.sql');
}

// ─── Step 5: Summary ────────────────────────────────────

function showSummary() {
    log.step(5, 5, '🎉 Setup complete!');

    log.divider();
    console.log('');
    console.log('   📋 Checklist:');
    console.log('   □ Fill Supabase URL + anon key in .env');
    console.log('   □ Fill Supabase service key in .env');
    console.log('   □ Run schema.sql in Supabase SQL Editor');
    console.log('   □ VAPID keys ✓ (auto-generated)');
    console.log('   □ (Optional) Setup Telegram bot token');
    console.log('');
    console.log('   🚀 Start development:');
    console.log('');
    console.log('      npm run dev');
    console.log('');
    console.log('   📖 Documentation:');
    console.log('      README.md              — Quick start');
    console.log('      docs/DEPLOY_ALTERNATIVES.md  — Deploy options');
    console.log('      CONTRIBUTING.md        — How to contribute');
    console.log('');
    log.divider();
}

// ─── Main ───────────────────────────────────────────────

async function main() {
    console.log('');
    console.log('  ╔══════════════════════════════════════════╗');
    console.log('  ║   🔔 Renewal Reminder — Setup Wizard    ║');
    console.log('  ╚══════════════════════════════════════════╝');
    console.log('');

    try {
        checkPrerequisites();
        await setupEnvironment();
        await generateVapidKeys();
        await setupDatabase();
        showSummary();
    } catch (err) {
        log.error(`Setup failed: ${err.message}`);
    } finally {
        rl.close();
    }
}

main();
