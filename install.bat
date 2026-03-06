@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 🔔 Renewal Reminder — Installer

echo.
echo   ╔══════════════════════════════════════════════╗
echo   ║   🔔 Renewal Reminder — One-Click Installer  ║
echo   ╚══════════════════════════════════════════════╝
echo.

:: ─── Check Node.js ────────────────────────────────
echo [1/3] Checking Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found! Download from: https://nodejs.org/
    echo    Requires Node.js 18 or higher.
    pause
    exit /b 1
)
for /f "tokens=1 delims=v" %%a in ('node -v') do set NODE_VER=%%a
echo ✅ Node.js found: %NODE_VER%

:: ─── Install Dependencies ─────────────────────────
echo.
echo [2/3] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ npm install failed!
    pause
    exit /b 1
)
echo ✅ Dependencies installed

:: ─── Run Setup Wizard ─────────────────────────────
echo.
echo [3/3] Starting Setup Wizard...
echo ─────────────────────────────────────────────────
echo.
call node scripts/setup.js

echo.
echo ═══════════════════════════════════════════════════
echo   ✅ Installation complete!
echo.
echo   Start development server:
echo      npm run dev
echo.
echo   Open in browser:
echo      http://localhost:5173
echo ═══════════════════════════════════════════════════
echo.
pause
