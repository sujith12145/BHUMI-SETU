@echo off
setlocal
title BhumiSetu - Local demo
cd /d "%~dp0" || exit /b 1
set "WSL=%SystemRoot%\System32\wsl.exe"
echo.
echo   BhumiSetu   /   RTIH demo
echo.
echo   Starting the register and checking document screening...
echo   The first start after a reboot may take a few minutes.
"%WSL%" -d Ubuntu --exec bash scripts/docker-local.sh demo >nul
if errorlevel 1 goto failed

echo   Checking secure sign-in...
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -Command "try { $s=Invoke-RestMethod -Uri 'https://localhost:8443/api/auth/session' -TimeoutSec 12 -MaximumRedirection 0 -ErrorAction Stop; if ($s.setup -isnot [bool]) { exit 1 }; if ($s.setup) { exit 2 } } catch { exit 1 }"
if errorlevel 2 goto setup
if errorlevel 1 goto trust

echo.
echo   Ready    https://localhost:8443/
if /i "%~1"=="--check" exit /b 0
echo   Keep this window open or minimized during the demo.
start "" "https://localhost:8443/"
"%WSL%" -d Ubuntu --exec bash scripts/docker-local.sh wait >nul
if errorlevel 1 goto failed
exit /b 0

:setup
echo   Complete first-time setup privately using scripts\windows\Setup-Docker-Administrator.cmd.
goto failed
:trust
echo   Windows could not verify the sign-in page. Check the clock and HTTPS trust.
echo   See scripts\windows\Trust-Docker-Localhost.cmd. Never bypass a browser warning.
:failed
echo.
echo   Unable to open the demo. See docs\CONTAINER.md for help.
if /i not "%~1"=="--check" pause
exit /b 1
