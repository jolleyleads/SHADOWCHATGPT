@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Please install Node.js from https://nodejs.org/en/download and try again.
  pause
  exit /b 1
)
start "" http://127.0.0.1:3000
node server.js --local
pause
