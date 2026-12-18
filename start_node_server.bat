@echo off
title AlumnusHub Node.js Express Server
cls
cd /d "%~dp0"

echo ====================================================================
echo              ALUMNUSHUB - NODE.JS EXPRESS REST BACKEND
echo ====================================================================
echo.
echo Starting backend server...
start "" http://localhost:3000
node backend/server.js
pause
