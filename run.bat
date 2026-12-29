@echo off
title Nova
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js is not installed. Get it from https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [!] Packages not installed yet - running install first...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo [X] npm install failed.
    pause
    exit /b 1
  )
)

if not exist ".env" (
  copy /y ".env.example" ".env" >nul
  echo [!] No .env found - created one from .env.example.
  echo     Set DISCORD_TOKEN in .env, then run this again.
  echo     Starting the dashboard only for now...
  echo.
  node src/index.js --dashboard-only
  pause
  exit /b 0
)

echo Starting Nova (bot + dashboard + console)...
echo Dashboard: http://localhost:3000   Press Ctrl+C to stop.
echo.
node src/index.js
pause
