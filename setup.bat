
@echo off
echo ============================================
echo NeonSpark AI - Automated Setup System
echo ============================================
echo.

:: Check if running as administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo This script requires administrator privileges.
    echo Please run as administrator.
    pause
    exit /b 1
)

:: Set variables
set PYTHON_MIN_VERSION=3.9
set NODE_MIN_VERSION=18
set PROJECT_DIR=%~dp0
set BACKEND_DIR=%PROJECT_DIR%backend
set VENV_DIR=%BACKEND_DIR%\venv

echo Starting automated setup...
echo Project directory: %PROJECT_DIR%
echo.

:: Function to check if command exists
where python >nul 2>&1
if %errorLevel% neq 0 (
    echo Python not found. Please install Python 3.9+ from https://python.org/
    echo Make sure to check "Add Python to PATH" during installation.
    pause
    exit /b 1
)

where node >nul 2>&1
if %errorLevel% neq 0 (
    echo Node.js not found. Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>&1
if %errorLevel% neq 0 (
    echo npm not found. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

:: Check Python version
echo Checking Python version...
for /f "tokens=2" %%i in ('python --version 2^>^&1') do set PYTHON_VERSION=%%i
echo Python version: %PYTHON_VERSION%

:: Check Node.js version
echo Checking Node.js version...
for /f "tokens=1" %%i in ('node --version 2^>^&1') do set NODE_VERSION=%%i
echo Node.js version: %NODE_VERSION%
echo.

:: Setup Frontend
echo ============================================
echo Setting up Frontend...
echo ============================================

echo Installing frontend dependencies...
call npm install
if %errorLevel% neq 0 (
    echo Failed to install frontend dependencies.
    echo Trying with legacy peer deps...
    call npm install --legacy-peer-deps
    if %errorLevel% neq 0 (
        echo Failed to install frontend dependencies with legacy peer deps.
        echo Manual installation may be required.
        pause
        exit /b 1
    )
)

echo Frontend dependencies installed successfully!
echo.

:: Setup Backend
echo ============================================
echo Setting up Backend...
echo ============================================

:: Navigate to backend directory
cd /d "%BACKEND_DIR%"
if %errorLevel% neq 0 (
    echo Backend directory not found: %BACKEND_DIR%
    pause
    exit /b 1
)

:: Check if virtual environment exists
if exist "%VENV_DIR%" (
    echo Virtual environment already exists.
    echo Removing old virtual environment...
    rmdir /s /q "%VENV_DIR%"
)

:: Create virtual environment
echo Creating Python virtual environment...
python -m venv venv
if %errorLevel% neq 0 (
    echo Failed to create virtual environment.
    echo Please ensure Python is properly installed.
    pause
    exit /b 1
)

:: Activate virtual environment
echo Activating virtual environment...
call "%VENV_DIR%\Scripts\activate.bat"
if %errorLevel% neq 0 (
    echo Failed to activate virtual environment.
    pause
    exit /b 1
)

:: Upgrade pip
echo Upgrading pip...
python -m pip install --upgrade pip

:: Install backend dependencies with fallbacks
echo Installing backend dependencies...
python -m pip install -r requirements.txt
if %errorLevel% neq 0 (
    echo Some packages failed to install. Trying with fallback versions...
    
    :: Try installing core dependencies first
    echo Installing core FastAPI dependencies...
    python -m pip install fastapi==0.104.1 uvicorn[standard]==0.24.0
    
    echo Installing Firebase dependencies...
    python -m pip install firebase-admin==6.2.0
    
    echo Installing AI dependencies...
    python -m pip install google-generativeai==0.3.2
    
    echo Installing other dependencies...
    python -m pip install aiohttp requests Pillow pandas openpyxl python-dotenv
    
    if %errorLevel% neq 0 (
        echo Critical dependencies failed to install.
        echo Please check your Python installation and internet connection.
        pause
        exit /b 1
    )
)

echo Backend dependencies installed successfully!
echo.

:: Setup environment files
echo ============================================
echo Setting up Environment Files...
echo ============================================

:: Copy environment examples
if not exist "%BACKEND_DIR%\.env" (
    if exist "%BACKEND_DIR%\.env.example" (
        copy "%BACKEND_DIR%\.env.example" "%BACKEND_DIR%\.env"
        echo Backend .env file created from example.
    ) else (
        echo Creating backend .env file...
        echo # Firebase Service Account Keys > "%BACKEND_DIR%\.env"
        echo FIREBASE_PRIVATE_KEY_ID=your_private_key_id >> "%BACKEND_DIR%\.env"
        echo FIREBASE_PRIVATE_KEY=your_private_key >> "%BACKEND_DIR%\.env"
        echo FIREBASE_CLIENT_EMAIL=your_client_email >> "%BACKEND_DIR%\.env"
        echo FIREBASE_CLIENT_ID=your_client_id >> "%BACKEND_DIR%\.env"
        echo. >> "%BACKEND_DIR%\.env"
        echo # Gemini API Key >> "%BACKEND_DIR%\.env"
        echo GEMINI_API_KEY=AIzaSyDOmcMlknchV9LMAL9HeB6cXsn80jOb7F0 >> "%BACKEND_DIR%\.env"
    )
)

cd /d "%PROJECT_DIR%"
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env"
        echo Frontend .env file created from example.
    ) else (
        echo Creating frontend .env file...
        echo # Frontend Configuration > ".env"
        echo VITE_BACKEND_URL=http://localhost:8000 >> ".env"
        echo VITE_FRONTEND_URL=http://localhost:8080 >> ".env"
        echo VITE_DEV_MODE=true >> ".env"
        echo VITE_DEBUG=true >> ".env"
    )
)

:: Create deployment configuration for Render
echo Creating Render deployment configuration...
if not exist "%BACKEND_DIR%\render.yaml" (
    echo services: > "%BACKEND_DIR%\render.yaml"
    echo   - type: web >> "%BACKEND_DIR%\render.yaml"
    echo     name: neonspark-ai-backend >> "%BACKEND_DIR%\render.yaml"
    echo     env: python >> "%BACKEND_DIR%\render.yaml"
    echo     plan: starter >> "%BACKEND_DIR%\render.yaml"
    echo     buildCommand: pip install -r requirements.txt >> "%BACKEND_DIR%\render.yaml"
    echo     startCommand: python main.py >> "%BACKEND_DIR%\render.yaml"
    echo     envVars: >> "%BACKEND_DIR%\render.yaml"
    echo       - key: FIREBASE_PRIVATE_KEY_ID >> "%BACKEND_DIR%\render.yaml"
    echo         sync: false >> "%BACKEND_DIR%\render.yaml"
    echo       - key: FIREBASE_PRIVATE_KEY >> "%BACKEND_DIR%\render.yaml"
    echo         sync: false >> "%BACKEND_DIR%\render.yaml"
    echo       - key: FIREBASE_CLIENT_EMAIL >> "%BACKEND_DIR%\render.yaml"
    echo         sync: false >> "%BACKEND_DIR%\render.yaml"
    echo       - key: FIREBASE_CLIENT_ID >> "%BACKEND_DIR%\render.yaml"
    echo         sync: false >> "%BACKEND_DIR%\render.yaml"
    echo       - key: GEMINI_API_KEY >> "%BACKEND_DIR%\render.yaml"
    echo         value: AIzaSyDOmcMlknchV9LMAL9HeB6cXsn80jOb7F0 >> "%BACKEND_DIR%\render.yaml"
)

echo.
echo ============================================
echo Setup Complete!
echo ============================================
echo.
echo IMPORTANT: Please update the environment files with your actual credentials:
echo - %BACKEND_DIR%\.env (Firebase credentials)
echo - %PROJECT_DIR%\.env (Frontend configuration)
echo.
echo For Render deployment:
echo 1. Push your code to GitHub
echo 2. Create a new Web Service on Render
echo 3. Connect your GitHub repository
echo 4. Set the Root Directory to 'backend'
echo 5. Add your environment variables in Render dashboard
echo.
echo Next steps:
echo 1. Update environment files with your credentials
echo 2. Run 'start-dev.bat' to start development servers
echo 3. Or deploy to Render for production
echo.
echo Press any key to exit...
pause >nul
