@echo off
setlocal
cd /d "%~dp0"
echo Starting BhumiSetu HTTPS rehearsal in Ubuntu. This register is separate from Windows setup.
call npm.cmd run docker:up
if errorlevel 1 goto stopped
echo Keep this window open to keep Ubuntu active. Run npm run docker:stop to stop the container.
wsl.exe -d Ubuntu --exec bash scripts/docker-local.sh wait
:stopped
pause
