@echo off
title Nova - install
cd /d "%~dp0"

echo.
echo === Nova installer ===
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js is not installed.
  echo     Download the LTS version from https://nodejs.org and run this again.
  echo.
  pause
  exit /b 1
)

for /f "delims=" %%v in ('node -v') do echo [OK] Node %%v

echo.
echo Installing packages with npm (this can take a minute)...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo.
  echo [X] npm install failed. Scroll up for the error.
  pause
  exit /b 1
)

if not exist ".env" (
  copy /y ".env.example" ".env" >nul
  echo.
  echo [!] Created .env from .env.example.
  echo     Open .env and set DISCORD_TOKEN and OWNER_IDS before running the bot.
)

echo.
echo [OK] Install complete. Double-click run.bat to start Nova.
echo.
pause
