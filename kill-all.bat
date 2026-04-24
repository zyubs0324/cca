@echo off
title CCA Emergency Kill
echo ================================================
echo  EMERGENCY: Killing all CCA server processes
echo ================================================
echo.

echo [1/3] Killing all node.exe processes...
taskkill /F /IM node.exe >nul 2>&1
echo Done.

echo [2/3] Releasing ports 3000 and 3001...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3000 "') do (
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3001 "') do (
    taskkill /F /PID %%a >nul 2>&1
)
echo Done.

echo [3/3] Clearing NODE_OPTIONS...
set NODE_OPTIONS=
echo Done.

echo.
echo ================================================
echo  All CCA processes killed. Safe to close windows.
echo ================================================
pause
