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

# ─── Run Setup Wizard ─────────────────────────────
echo ""
echo "[3/3] Starting Setup Wizard..."
echo "─────────────────────────────────────────────────"
echo ""
node scripts/setup.js

echo ""
echo "═══════════════════════════════════════════════════"
echo "  ✅ Installation complete!"
echo ""
echo "  Start development server:"
echo "     npm run dev"
echo ""
echo "  Open in browser:"
echo "     http://localhost:5173"
echo "═══════════════════════════════════════════════════"
echo ""
