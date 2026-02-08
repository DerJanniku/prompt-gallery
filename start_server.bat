@echo off
title Prompt Gallery Server
echo Starting Prompt Gallery on localhost:8080...
echo.
cd /d "%~dp0"
call npm run dev
pause
