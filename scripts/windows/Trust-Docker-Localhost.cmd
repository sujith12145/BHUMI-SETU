@echo off
setlocal
cd /d "%~dp0..\.." || exit /b 1
set "NODE_OPTIONS="
set "NODE_DEBUG="
set "NODE_TLS_REJECT_UNAUTHORIZED="
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -STA -File "%~dp0..\pilot-trust.ps1" -Action Prompt
pause
