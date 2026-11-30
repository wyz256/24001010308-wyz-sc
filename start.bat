@echo off
setlocal
title Xiaohongshu Community - Backend (Wang Yuzhi 24001010308)
cd /d "%~dp0backend"

if not exist "package.json" (
  echo [ERROR] backend folder or package.json not found: %CD%
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Please install Node.js 24 or later.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [INFO] Installing backend dependencies...
  call cnpm i
  if errorlevel 1 (
    echo [INFO] cnpm failed, trying npm...
    call npm i
  )
)

echo [INFO] Starting backend service: http://localhost:9308
echo [INFO] Keep this window open. Close it to stop the service.
start "" "http://localhost:9308/"
node app.js

echo.
echo [INFO] Service stopped.
pause
