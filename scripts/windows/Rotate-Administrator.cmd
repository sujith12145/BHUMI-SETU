@echo off
setlocal
cd /d "%~dp0..\.." || exit /b 1
set "NODE_OPTIONS="
set "NODE_DEBUG="
if not exist "node_modules\qrcode\package.json" (
  echo Install dependencies with npm ci from the project folder first.
  pause
  exit /b 1
)
node --no-warnings backend/rotate-local.mjs
if errorlevel 1 pause
