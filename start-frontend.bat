
@echo off
title NeonSpark AI - Frontend Demo
echo ============================================
echo NeonSpark AI - Frontend Only Demo
echo ============================================
echo.

echo Starting frontend development server...
echo Demo will be available at: http://localhost:8080
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js and try again
    pause
    exit /b 1
)

:: Install dependencies if needed
if not exist "node_modules" (
    echo Installing frontend dependencies...
    npm install
)

echo.
echo ============================================
echo Frontend Demo Starting...
echo ============================================
echo.
echo Demo Mode: Frontend Only
echo URL: http://localhost:8080
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

echo.
echo Frontend server stopped.
pause
