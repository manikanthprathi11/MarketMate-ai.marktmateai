@echo off
title MarketMate AI - Local Launcher
echo ===================================================
echo   MarketMate AI - Smart Marketing Assistant
echo ===================================================
echo.

if not exist "node_modules" (
  echo [1/3] Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo Failed to install dependencies. Please ensure Node.js 18+ is installed.
    pause
    exit /b 1
  )
) else (
  echo [1/3] Dependencies already installed.
)

if not exist "dist\index.html" (
  echo [2/3] Building production frontend bundle...
  call npm run build
  if errorlevel 1 (
    echo Frontend build failed.
    pause
    exit /b 1
  )
) else (
  echo [2/3] Production bundle found in dist/.
)

echo [3/3] Starting MarketMate AI server on http://localhost:5000 ...
start "" http://localhost:5000
set NODE_ENV=production
set PORT=5000
node server.js
pause
