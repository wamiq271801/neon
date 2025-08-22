
# NeonSpark AI - Complete Installation & Deployment Guide

## Table of Contents
1. [Quick Start (Automatic)](#quick-start-automatic)
2. [Manual Installation](#manual-installation)
3. [Render Backend Deployment](#render-backend-deployment)
4. [Local Development](#local-development)
5. [Production Deployment](#production-deployment)
6. [Troubleshooting](#troubleshooting)

---

## Quick Start (Automatic)

### Prerequisites
- Windows 10/11
- Internet connection

### Automated Installation
1. Download all project files
2. Run `setup.bat` as Administrator
3. Run `start-dev.bat` to start development servers
4. Access application at `http://localhost:8080`

---

## Manual Installation

### System Requirements
- **Node.js**: 18.x or higher
- **Python**: 3.9 - 3.11 (for backend)
- **Git**: Latest version
- **Code Editor**: VS Code recommended

### Step 1: Install Node.js
```bash
# Download from https://nodejs.org/
# Verify installation
node --version
npm --version
```

### Step 2: Install Python
```bash
# Download from https://python.org/
# Verify installation
python --version
pip --version
```

### Step 3: Clone/Download Project
```bash
# If using git
git clone <your-repo-url>
cd <project-directory>

# Or download and extract ZIP file
```

### Step 4: Frontend Setup
```bash
# Install frontend dependencies
npm install

# Start development server
npm run dev
```

### Step 5: Backend Setup (Local)
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
copy .env.example .env
# Edit .env with your Firebase credentials

# Run backend server
python main.py
```

---

## Render Backend Deployment

### Option 1: Automatic Render Deployment

#### Prerequisites
- Render account (https://render.com)
- GitHub repository with your code

#### Steps
1. **Push code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Create Render Web Service**
   - Go to Render Dashboard
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository and branch

3. **Configure Render Settings**
   ```
   Name: neonspark-ai-backend
   Environment: Python 3
   Region: Choose closest to your users
   Branch: main
   Root Directory: backend
   Build Command: pip install -r requirements.txt
   Start Command: python main.py
   ```

4. **Set Environment Variables in Render**
   ```
   FIREBASE_PRIVATE_KEY_ID=your_private_key_id
   FIREBASE_PRIVATE_KEY=your_private_key
   FIREBASE_CLIENT_EMAIL=your_client_email
   FIREBASE_CLIENT_ID=your_client_id
   GEMINI_API_KEY=AIzaSyDOmcMlknchV9LMAL9HeB6cXsn80jOb7F0
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note your backend URL (e.g., https://neonspark-ai-backend.onrender.com)

### Option 2: Manual Render Deployment

#### Create render.yaml (in backend directory)
```yaml
services:
  - type: web
    name: neonspark-ai-backend
    env: python
    plan: starter
    buildCommand: pip install -r requirements.txt
    startCommand: python main.py
    envVars:
      - key: FIREBASE_PRIVATE_KEY_ID
        value: your_private_key_id
      - key: FIREBASE_PRIVATE_KEY
        value: your_private_key
      - key: FIREBASE_CLIENT_EMAIL
        value: your_client_email
      - key: FIREBASE_CLIENT_ID
        value: your_client_id
      - key: GEMINI_API_KEY
        value: AIzaSyDOmcMlknchV9LMAL9HeB6cXsn80jOb7F0
```

### Update Frontend for Production
After deploying backend to Render, update your frontend:

1. **Update API Configuration**
   ```typescript
   // In src/config/api.ts
   export const API_CONFIG = {
     BACKEND_URL: 'https://your-render-app.onrender.com', // Your Render URL
     FRONTEND_URL: import.meta.env.VITE_FRONTEND_URL || 'http://localhost:8080',
     // ... rest of config
   };
   ```

2. **Deploy Frontend**
   - Use Render Static Site
   - Or deploy to Vercel/Netlify
   - Update CORS settings in backend if needed

---

## Local Development

### Development Workflow

#### Option 1: Automatic (Windows)
```bash
# Start everything
start-dev.bat

# Stop everything
stop-servers.bat

# Check system
check-system.bat
```

#### Option 2: Manual
```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend
cd backend
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux
python main.py
```

### Environment Configuration

#### Frontend (.env)
```env
VITE_BACKEND_URL=http://localhost:8000
VITE_FRONTEND_URL=http://localhost:8080
VITE_DEV_MODE=true
VITE_DEBUG=true
```

#### Backend (.env)
```env
FIREBASE_PRIVATE_KEY_ID=your_private_key_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_CLIENT_ID=your_client_id
GEMINI_API_KEY=AIzaSyDOmcMlknchV9LMAL9HeB6cXsn80jOb7F0
```

---

## Production Deployment

### Frontend Deployment Options

#### Option 1: Render Static Site
1. Connect GitHub repository
2. Build Command: `npm run build`
3. Publish Directory: `dist`
4. Environment Variables: Set VITE_BACKEND_URL to your Render backend URL

#### Option 2: Vercel
```bash
npm install -g vercel
vercel --prod
```

#### Option 3: Netlify
```bash
npm run build
# Upload dist folder to Netlify
```

### Backend Production Setup

#### Render Production Optimizations
```python
# In main.py, add for production
import os
from fastapi import FastAPI

app = FastAPI()

# Production settings
if os.getenv("RENDER"):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["https://your-frontend-domain.com"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
```

---

## Troubleshooting

### Common Issues

#### Backend Won't Start
```bash
# Check Python version
python --version

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Check port availability
netstat -an | findstr :8000
```

#### Frontend Build Errors
```bash
# Clear cache
npm cache clean --force

# Delete node_modules and reinstall
rmdir /s node_modules
npm install

# Check Node.js version
node --version
```

#### CORS Errors
```python
# Update backend CORS settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "https://your-frontend-domain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### Render Deployment Issues
1. **Build Failures**
   - Check Python version compatibility
   - Verify requirements.txt format
   - Check build logs in Render dashboard

2. **Runtime Errors**
   - Verify environment variables
   - Check application logs
   - Ensure all dependencies are listed

3. **CORS Issues**
   - Update allowed origins in main.py
   - Add your frontend domain to CORS settings

### Getting Help
- Check Render documentation: https://render.com/docs
- Firebase setup: https://firebase.google.com/docs
- Create GitHub issues for project-specific problems

### Version Compatibility

#### Tested Combinations
- Node.js 18.x + Python 3.10
- Node.js 20.x + Python 3.11
- All major browsers (Chrome, Firefox, Safari, Edge)

#### Fallback Versions
If you encounter compatibility issues:
- Node.js: Use LTS version (18.x)
- Python: Use 3.10 if 3.11 causes issues
- Check package.json for specific dependency versions

---

## Support

For technical support:
1. Check this guide first
2. Review error messages carefully
3. Check browser console for frontend issues
4. Check server logs for backend issues
5. Create detailed issue reports with:
   - Operating system
   - Node.js/Python versions
   - Error messages
   - Steps to reproduce

---

**Developed by NeonSpark Intelligence**
