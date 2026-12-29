@echo off
setlocal
cd /d "%~dp0..\.." || exit /b 1
echo BhumiSetu   -   Administrator activation
echo Keep this window private. Use only the code from your own BhumiSetu tab.
call "%~dp0Start-BhumiSetu.cmd"
