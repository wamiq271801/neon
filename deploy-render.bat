
@echo off
echo ============================================
echo NeonSpark AI - Render Deployment Helper
echo ============================================
echo.

echo This script helps you prepare for Render deployment.
echo.

:: Check if git is available
where git >nul 2>&1
if %errorLevel% neq 0 (
    echo Git not found. Please install Git to continue.
    echo Download from: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo Step 1: Preparing project for deployment...
echo.

:: Check if this is a git repository
if not exist ".git" (
    echo Initializing Git repository...
    git init
    echo.
)

:: Create .gitignore if it doesn't exist
if not exist ".gitignore" (
    echo Creating .gitignore...
    echo node_modules/ > .gitignore
    echo .env >> .gitignore
    echo backend/.env >> .gitignore
    echo backend/venv/ >> .gitignore
    echo backend/__pycache__/ >> .gitignore
    echo backend/*.pyc >> .gitignore
    echo dist/ >> .gitignore
    echo .DS_Store >> .gitignore
    echo Thumbs.db >> .gitignore
)

:: Check if render.yaml exists
if not exist "backend\render.yaml" (
    echo Creating Render configuration...
    echo services: > "backend\render.yaml"
    echo   - type: web >> "backend\render.yaml"
    echo     name: neonspark-ai-backend >> "backend\render.yaml"
    echo     env: python >> "backend\render.yaml"
    echo     plan: starter >> "backend\render.yaml"
    echo     buildCommand: pip install -r requirements.txt >> "backend\render.yaml"
    echo     startCommand: python main.py >> "backend\render.yaml"
    echo     envVars: >> "backend\render.yaml"
    echo       - key: FIREBASE_PRIVATE_KEY_ID >> "backend\render.yaml"
    echo         sync: false >> "backend\render.yaml"
    echo       - key: FIREBASE_PRIVATE_KEY >> "backend\render.yaml"
    echo         sync: false >> "backend\render.yaml"
    echo       - key: FIREBASE_CLIENT_EMAIL >> "backend\render.yaml"
    echo         sync: false >> "backend\render.yaml"
    echo       - key: FIREBASE_CLIENT_ID >> "backend\render.yaml"
    echo         sync: false >> "backend\render.yaml"
    echo       - key: GEMINI_API_KEY >> "backend\render.yaml"
    echo         value: AIzaSyDOmcMlknchV9LMAL9HeB6cXsn80jOb7F0 >> "backend\render.yaml"
)

echo Step 2: Staging files for commit...
git add .

echo Step 3: Creating commit...
git status
echo.
set /p COMMIT_MESSAGE="Enter commit message (or press Enter for default): "
if "%COMMIT_MESSAGE%"=="" set COMMIT_MESSAGE=Prepare for Render deployment

git commit -m "%COMMIT_MESSAGE%"

echo.
echo ============================================
echo Deployment Preparation Complete!
echo ============================================
echo.
echo Next steps for Render deployment:
echo.
echo 1. Push to GitHub:
echo    git remote add origin https://github.com/yourusername/yourrepo.git
echo    git push -u origin main
echo.
echo 2. Go to Render Dashboard (https://render.com)
echo.
echo 3. Create New Web Service:
echo    - Connect your GitHub repository
echo    - Name: neonspark-ai-backend
echo    - Environment: Python 3
echo    - Root Directory: backend
echo    - Build Command: pip install -r requirements.txt
echo    - Start Command: python main.py
echo.
echo 4. Add Environment Variables in Render:
echo    - FIREBASE_PRIVATE_KEY_ID
echo    - FIREBASE_PRIVATE_KEY
echo    - FIREBASE_CLIENT_EMAIL
echo    - FIREBASE_CLIENT_ID
echo    - GEMINI_API_KEY
echo.
echo 5. Deploy and get your backend URL
echo.
echo 6. Update frontend API configuration with your Render URL
echo.
echo For detailed instructions, see INSTALLATION_GUIDE.md
echo.
pause
