@echo off
title AlumnusHub - Localhost Server & Launcher
cls
cd /d "%~dp0"

echo ====================================================================
echo        ALUMNUSHUB - CENTRALIZED ALUMNI ENGAGEMENT PORTAL
echo              University Alumni & Mentorship Network
echo ====================================================================
echo.
echo Checking environment...

:: Check if Node.js is installed
where node >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Node.js detected. Launching high-performance local server...
    echo.
    echo Opening browser at http://localhost:3000 ...
    start "" http://localhost:3000
    node backend/server.js
    pause
    exit /b
)

:: Check if Python is installed
where python >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Python detected. Launching local server on port 8000...
    echo.
    echo Opening browser at http://localhost:8000 ...
    start "" http://localhost:8000
    python -m http.server 8000
    pause
    exit /b
)

:: Fallback direct open
echo Opening index.html directly in your default browser...
start "" index.html
