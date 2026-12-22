@echo off
setlocal
cd /d "%~dp0"
set "PYTHONUTF8=1"
if not exist ".venv\Scripts\python.exe" (
  echo Missing .venv - see docs\studio.md
  pause
  exit /b 1
)
".venv\Scripts\python.exe" -B studio.py panel --open
if errorlevel 1 pause
