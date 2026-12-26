@echo off
cd /d "%~dp0"
start "" /min cmd /c "timeout /t 1 >nul & start http://localhost:8140"
node server.js
pause
