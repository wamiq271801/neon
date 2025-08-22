
@echo off
echo ============================================
echo NeonSpark AI - System Compatibility Check
echo ============================================
echo.

set ISSUES_FOUND=0

echo Checking system requirements...
echo.

:: Check Python
echo [1/6] Checking Python installation...
where python >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ Python not found
    echo    Please install Python 3.9+ from https://python.org/
    set /a ISSUES_FOUND+=1
) else (
    for /f "tokens=2" %%i in ('python --version 2^>^&1') do set PYTHON_VERSION=%%i
    echo ✅ Python found: %PYTHON_VERSION%
)

:: Check pip
echo [2/6] Checking pip...
where pip >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ pip not found
    set /a ISSUES_FOUND+=1
) else (
    for /f "tokens=2" %%i in ('pip --version 2^>^&1') do set PIP_VERSION=%%i
    echo ✅ pip found: %PIP_VERSION%
)

:: Check Node.js
echo [3/6] Checking Node.js installation...
where node >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ Node.js not found
    echo    Please install Node.js 18+ from https://nodejs.org/
    set /a ISSUES_FOUND+=1
) else (
    for /f "tokens=1" %%i in ('node --version 2^>^&1') do set NODE_VERSION=%%i
    echo ✅ Node.js found: %NODE_VERSION%
)

:: Check npm
echo [4/6] Checking npm...
where npm >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ npm not found
    set /a ISSUES_FOUND+=1
) else (
    for /f "tokens=1" %%i in ('npm --version 2^>^&1') do set NPM_VERSION=%%i
    echo ✅ npm found: %NPM_VERSION%
)

:: Check ports
echo [5/6] Checking port availability...
netstat -an | findstr :8000 >nul
if %errorLevel% equ 0 (
    echo ⚠️  Port 8000 is in use (this might be okay if backend is running)
) else (
    echo ✅ Port 8000 available
)

netstat -an | findstr :8080 >nul
if %errorLevel% equ 0 (
    echo ⚠️  Port 8080 is in use (this might be okay if frontend is running)
) else (
    echo ✅ Port 8080 available
)

:: Check project structure
echo [6/6] Checking project structure...
if not exist "package.json" (
    echo ❌ package.json not found (are you in the project directory?)
    set /a ISSUES_FOUND+=1
) else (
    echo ✅ package.json found
)

if not exist "backend\main.py" (
    echo ❌ backend\main.py not found
    set /a ISSUES_FOUND+=1
) else (
    echo ✅ backend\main.py found
)

if not exist "backend\requirements.txt" (
    echo ❌ backend\requirements.txt not found
    set /a ISSUES_FOUND+=1
) else (
    echo ✅ backend\requirements.txt found
)

echo.
echo ============================================
echo System Check Results
echo ============================================
echo.

if %ISSUES_FOUND% equ 0 (
    echo ✅ All checks passed! Your system is ready.
    echo.
    echo You can now:
    echo 1. Run setup.bat to install dependencies
    echo 2. Run start-dev.bat to start development servers
    echo 3. Deploy backend to Render for production
) else (
    echo ❌ Found %ISSUES_FOUND% issue(s) that need to be resolved.
    echo.
    echo Please fix the issues above and run this check again.
)

echo.
echo Additional Information:
echo - Frontend will run on: http://localhost:8080
echo - Backend will run on: http://localhost:8000
echo - For Render deployment, see INSTALLATION_GUIDE.md
echo.
pause
