@echo off
setlocal enabledelayedexpansion
title CCA Dev Server Launcher
set "ROOT=%~dp0"
set "LOG=%ROOT%run-all.log"
cd /d "%ROOT%"

REM NODE_OPTIONS is set per-process below to avoid inflating db:setup and npm overhead

echo CCA run-all.bat started > "%LOG%"
echo Date: %DATE% %TIME% >> "%LOG%"
echo. >> "%LOG%"

REM ================================================
REM PRE-FLIGHT DIAGNOSTIC
REM ================================================
echo.
echo ================================================
echo   CCA Pre-flight Diagnostic
echo ================================================
echo.

set "WARN_COUNT=0"

REM ---- Check 1: Node.js processes ----
echo [Check 1/4] Node.js processes...
tasklist /fi "imagename eq node.exe" /nh 2>nul | findstr /i "node.exe" >nul 2>&1
if !errorlevel! EQU 0 (
    echo   [WARN] node.exe is already running
    echo   [WARN] Previous server may not have been stopped cleanly
    echo   [WARN] Will be killed automatically in Step 1
    echo [WARNING] node.exe already running >> "%LOG%"
    set /a WARN_COUNT+=1
) else (
    echo   [OK] No running Node.js processes
)
echo.

REM ---- Check 2: Port conflicts ----
echo [Check 2/4] Port 3000 / 3001 conflict...
set "PORT_CONFLICT=0"
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3000 "') do (
    echo   [WARN] Port 3000 already in use (PID: %%a)
    set "PORT_CONFLICT=1"
)
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3001 "') do (
    echo   [WARN] Port 3001 already in use (PID: %%a)
    set "PORT_CONFLICT=1"
)
if "!PORT_CONFLICT!" == "1" (
    echo   [WARN] Will be released automatically in Step 1
    set /a WARN_COUNT+=1
) else (
    echo   [OK] Ports 3000 and 3001 are free
)
echo.

REM ---- Check 3: Free memory (via PowerShell) ----
echo [Check 3/4] Available memory...
set "FREE_MEM=0"
set "TOTAL_MEM=1"
for /f %%a in ('powershell -NoProfile -Command "(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory" 2^>nul') do set "FREE_MEM=%%a"
for /f %%a in ('powershell -NoProfile -Command "(Get-CimInstance Win32_OperatingSystem).TotalVisibleMemorySize" 2^>nul') do set "TOTAL_MEM=%%a"

if "!FREE_MEM!" == "" set "FREE_MEM=0"
if "!TOTAL_MEM!" == "" set "TOTAL_MEM=1"
if !TOTAL_MEM! EQU 0 set "TOTAL_MEM=1"

set /a FREE_MB=!FREE_MEM! / 1024
set /a TOTAL_MB=!TOTAL_MEM! / 1024
set /a FREE_PCT=!FREE_MEM! * 100 / !TOTAL_MEM!

echo   Total : !TOTAL_MB! MB
echo   Free  : !FREE_MB! MB (!FREE_PCT!%%)

if !FREE_MB! LSS 1500 (
    echo   [DANGER] Free memory too low: !FREE_MB! MB
    echo   [DANGER] Minimum 1,500 MB required
    echo   [DANGER] Close other programs first
    echo [CRITICAL] Free memory: !FREE_MB! MB >> "%LOG%"
    set /a WARN_COUNT+=10
) else if !FREE_MB! LSS 2500 (
    echo   [WARN] Memory is somewhat low: !FREE_MB! MB
    echo   [WARN] System may slow down during compilation
    set /a WARN_COUNT+=1
) else (
    echo   [OK] Sufficient memory
)
echo.

REM ---- Check 4: CPU load (via PowerShell) ----
echo [Check 4/4] CPU load...
set "CPU_LOAD=0"
for /f %%a in ('powershell -NoProfile -Command "Get-CimInstance Win32_Processor | Select-Object -First 1 -ExpandProperty LoadPercentage" 2^>nul') do set "CPU_LOAD=%%a"
if "!CPU_LOAD!"=="" set "CPU_LOAD=0"

echo   CPU usage: !CPU_LOAD!%%

if !CPU_LOAD! GTR 70 (
    echo   [DANGER] CPU already overloaded: !CPU_LOAD!%%
    echo   [DANGER] Starting servers now may freeze the computer
    echo   [DANGER] Close heavy programs in Task Manager and try again
    echo [CRITICAL] CPU load: !CPU_LOAD!%% >> "%LOG%"
    set /a WARN_COUNT+=10
) else if !CPU_LOAD! GTR 40 (
    echo   [WARN] CPU usage is elevated: !CPU_LOAD!%%
    echo   [WARN] May slow down during TypeScript compilation
    set /a WARN_COUNT+=1
) else (
    echo   [OK] CPU has sufficient headroom
)
echo.

REM ---- Diagnostic result ----
echo ================================================
if !WARN_COUNT! GEQ 10 goto :DIAG_DANGEROUS
if !WARN_COUNT! GTR 0 goto :DIAG_WARNING
goto :DIAG_OK

:DIAG_DANGEROUS
echo   [RESULT] DANGEROUS - System may freeze if you proceed
echo ================================================
echo.
set /p "ANSWER=  Press Y to continue anyway, any other key to abort: "
if /i "!ANSWER!"=="Y" goto :DIAG_DONE
echo.
echo Aborted. Fix the issues above and try again.
pause
exit /b 1

:DIAG_WARNING
echo   [RESULT] WARNING - Some issues found but safe to proceed
echo ================================================
echo.
echo   Press any key to continue (Ctrl+C to abort)...
pause >nul
goto :DIAG_DONE

:DIAG_OK
echo   [RESULT] OK - All checks passed. Safe to start.
echo ================================================
echo.
timeout /t 2 /nobreak >nul

:DIAG_DONE

echo. >> "%LOG%"
echo ================================================ >> "%LOG%"
echo   CCA Dev Server Starting... >> "%LOG%"
echo   Frontend : http://localhost:3000 >> "%LOG%"
echo   API      : http://localhost:3001 >> "%LOG%"
echo ================================================ >> "%LOG%"
echo.

echo ================================================
echo   CCA Dev Server Starting...
echo   Frontend : http://localhost:3000
echo   API      : http://localhost:3001
echo   Emergency kill: run kill-all.bat
echo ================================================
echo.

REM ------------------------------------------------
REM Step 1. Kill Node.js + release ports
REM ------------------------------------------------
echo [1/5] Stopping existing processes...
echo [1/5] Stopping existing processes... >> "%LOG%"

taskkill /F /IM node.exe >nul 2>&1

for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3000 "') do (
    echo   Killing PID %%a on port 3000... >> "%LOG%"
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3001 "') do (
    echo   Killing PID %%a on port 3001... >> "%LOG%"
    taskkill /F /PID %%a >nul 2>&1
)
echo [1/5] Done.
echo [1/5] Done. >> "%LOG%"
echo.
echo [Step 1/5 complete] Press any key to continue to Step 2 (PostgreSQL)...
pause >nul

REM ------------------------------------------------
REM Step 2. Start PostgreSQL
REM ------------------------------------------------
echo [2/5] Starting PostgreSQL service...
echo [2/5] Starting PostgreSQL... >> "%LOG%"
set "PG_SERVICE="
for %%S in (postgresql-x64-17 postgresql-x64-16 postgresql-x64-15 postgresql-x64-14 postgresql-x64-13 postgresql PostgreSQL) do (
    if "!PG_SERVICE!" == "" (
        sc query "%%S" >nul 2>&1
        if !errorlevel! equ 0 set "PG_SERVICE=%%S"
    )
)
if not "!PG_SERVICE!" == "" (
    sc start "!PG_SERVICE!" >nul 2>&1
    echo   Started: !PG_SERVICE!
    echo   Started: !PG_SERVICE! >> "%LOG%"
) else (
    echo   [WARN] PostgreSQL service not found
    echo   [WARN] PostgreSQL service not found >> "%LOG%"
)
echo.
echo [Step 2/5 complete] Press any key to continue to Step 3 (DB setup)...
pause >nul

REM ------------------------------------------------
REM Step 3. DB setup
REM ------------------------------------------------
echo [3/5] Running db:setup...
echo [3/5] Running db:setup... >> "%LOG%"
call npm run db:setup >> "%LOG%" 2>&1
echo   db:setup exit code: %errorlevel%
echo   db:setup exit code: %errorlevel% >> "%LOG%"
echo.
echo [Step 3/5 complete] Press any key to continue to Step 4 (API server)...
pause >nul

REM ------------------------------------------------
REM Step 4. API server
REM ------------------------------------------------
echo [4/5] Starting API server...
echo [4/5] Starting API server... >> "%LOG%"
start "CCA API Server" cmd /k "cd /d "%ROOT%" && set NODE_OPTIONS=--max-old-space-size=512 && npm run api:dev"

echo Waiting 20 seconds for API TypeScript compilation...
echo (Prevents CPU overload from simultaneous compilation)
timeout /t 20 /nobreak
echo.
echo [Step 4/5 complete] Check the API window.
echo If it shows "API server running on http://localhost:3001", press any key.
echo If there are errors, press Ctrl+C to abort.
pause >nul

REM ------------------------------------------------
REM Step 5. Frontend
REM ------------------------------------------------
echo [5/5] Starting Frontend...
echo [5/5] Starting Frontend... >> "%LOG%"
start "CCA Frontend" cmd /k "cd /d "%ROOT%" && set NODE_OPTIONS=--max-old-space-size=768 && npm run web:dev"
echo.

echo All steps complete. >> "%LOG%"
echo ================================================
echo   Open browser: http://localhost:3000
echo   API health  : http://localhost:3001/health
echo   Log file    : %LOG%
echo   KILL ALL    : run kill-all.bat
echo ================================================
echo.
pause
endlocal
