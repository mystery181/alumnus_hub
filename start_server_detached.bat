@echo off
title AlumnusHub - Detached Server
cd /d "%~dp0"
rem Launch Node.js server in a detached/background process
start "" /B node backend\server.js
echo Server started in background. You may close this window.
