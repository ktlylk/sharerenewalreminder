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

:: ─── Create .env ──────────────────────────────────
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo ✅ .env created from .env.example
    )
)

:: ─── Run Setup Wizard (Web UI) ────────────────────
echo.
echo [3/3] Opening Setup Wizard in browser...
echo ─────────────────────────────────────────────────
echo.
echo    Browser will open automatically.
echo    If not, go to: http://localhost:3456
echo.
call node scripts/setup-server.js

echo.
echo ═══════════════════════════════════════════════════
echo   ✅ Setup complete!
echo.
echo   Start development server:
echo      npm run dev
echo.
echo   Open in browser:
echo      http://localhost:5173
echo ═══════════════════════════════════════════════════
echo.
pause
