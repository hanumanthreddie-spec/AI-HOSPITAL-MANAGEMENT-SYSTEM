@echo off
title AI Hospital Management System (AI HMS)

echo ==========================================================
echo       AI Hospital Management System - AI HMS Launcher
echo ==========================================================
echo.

:: 1. Check Python
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python is not installed or not found in PATH.
    echo Please install Python 3.10+ from https://www.python.org/downloads/
    pause
    exit /b 1
)

:: 2. Check Node.js
node -v >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not found in PATH.
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

:: 3. Check and Install Backend Dependencies
echo [1/3] Checking Backend Dependencies...
cd /d "%~dp0backend"
if not exist ".env" (
    if exist ".env.example" (
        echo Creating backend\.env from .env.example...
        copy ".env.example" ".env" >nul
    )
)
python -c "import fastapi, uvicorn, sqlalchemy, psycopg2" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Installing missing backend packages...
    pip install -r requirements.txt
)

:: 4. Check and Install Frontend Dependencies
echo [2/3] Checking Frontend Dependencies...
cd /d "%~dp0frontend"
if not exist "node_modules\" (
    echo Installing frontend packages with npm...
    call npm install
)

:: 5. Launch Servers
echo [3/3] Launching Backend and Frontend Servers...
echo.
echo  * Backend API:  http://localhost:8000
echo  * Swagger Docs: http://localhost:8000/docs
echo  * Frontend Web: http://localhost:5173
echo.

start "AI HMS - Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && python -m uvicorn app.main:app --port 8000 --reload"
start "AI HMS - Frontend (React Vite)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

:: Brief 2-second pause then launch browser
ping -n 3 127.0.0.1 >nul
start http://localhost:5173

echo ==========================================================
echo  Servers launched successfully. You can close this window.
echo ==========================================================
exit
