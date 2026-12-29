@echo off
setlocal
cd /d "%~dp0..\.." || exit /b 1
if not exist "node_modules\.bin\vite.cmd" (
  echo Install dependencies with npm ci from the project folder first.
  pause
  exit /b 1
)
echo Starting BhumiSetu. Keep this window open while using the register.
if not exist "dist\index.html" call npm run build
if not exist "dist\index.html" exit /b 1
node backend/server.mjs --interactive
if errorlevel 1 pause
