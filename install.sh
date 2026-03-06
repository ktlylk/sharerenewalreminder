#!/bin/bash

# Ensure correct working directory
cd "$(dirname "$0")"

echo ""
echo "  ╔══════════════════════════════════════════════╗"
echo "  ║   🔔 Renewal Reminder — One-Click Installer  ║"
echo "  ╚══════════════════════════════════════════════╝"
echo ""

# ─── Check Node.js ────────────────────────────────
echo "[1/3] Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found! Download from: https://nodejs.org/"
    echo "   Requires Node.js 18 or higher."
    exit 1
fi
NODE_VER=$(node -v)
echo "✅ Node.js found: $NODE_VER"

# ─── Install Dependencies ─────────────────────────
echo ""
echo "[2/3] Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ npm install failed!"
    exit 1
fi
echo "✅ Dependencies installed"

# ─── Create .env ──────────────────────────────────
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
    cp .env.example .env
    echo "✅ .env created from .env.example"
fi

# ─── Run Setup Wizard (Web UI) ────────────────────
echo ""
echo "[3/3] Opening Setup Wizard in browser..."
echo "─────────────────────────────────────────────────"
echo ""
echo "   Browser will open automatically."
echo "   If not, go to: http://localhost:3456"
echo ""
node scripts/setup-server.js

echo ""
echo "═══════════════════════════════════════════════════"
echo "  ✅ Setup complete!"
echo ""
echo "  Start development server:"
echo "     npm run dev"
echo ""
echo "  Open in browser:"
echo "     http://localhost:5173"
echo "═══════════════════════════════════════════════════"
echo ""
