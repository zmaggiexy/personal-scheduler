@echo off
setlocal

start "backend" cmd /k "cd /d %~dp0backend && python -m uvicorn main:app --reload"
start "frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

endlocal