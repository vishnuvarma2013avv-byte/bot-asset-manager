@echo off
title Nova - all commands
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js is not installed. Get it from https://nodejs.org
  pause
  exit /b 1
)
if not exist "node_modules" call npm install --no-audit --no-fund

node src/scripts/list-commands.js
echo.
pause
