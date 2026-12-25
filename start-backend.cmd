@echo off
cd /d %~dp0backend
set PYTHONPATH=%~dp0backend
py -3 -m uvicorn app.main:app --reload --port 8000
