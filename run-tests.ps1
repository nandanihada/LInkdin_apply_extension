# LinkedIn Referral MVP - Test Runner Script
# Run this script to test all components

Write-Host "🧪 LinkedIn Referral MVP - Test Suite" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if a service is running
function Test-Service {
    param($Url, $Name)
    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 2
        Write-Host "✅ $Name is running" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "❌ $Name is NOT running" -ForegroundColor Red
        return $false
    }
}

# 1. Check Prerequisites
Write-Host "📋 Checking Prerequisites..." -ForegroundColor Yellow
Write-Host ""

# Check MongoDB
Write-Host "Checking MongoDB..." -ForegroundColor Gray
try {
    $mongoVersion = mongod --version 2>&1 | Select-String -Pattern "db version"
    if ($mongoVersion) {
        Write-Host "✅ MongoDB is installed: $mongoVersion" -ForegroundColor Green
    }
}
catch {
    Write-Host "❌ MongoDB is not installed or not in PATH" -ForegroundColor Red
}

# Check Python
Write-Host "Checking Python..." -ForegroundColor Gray
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python is installed: $pythonVersion" -ForegroundColor Green
}
catch {
    Write-Host "❌ Python is not installed or not in PATH" -ForegroundColor Red
}

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Gray
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js is installed: $nodeVersion" -ForegroundColor Green
}
catch {
    Write-Host "❌ Node.js is not installed or not in PATH" -ForegroundColor Red
}

Write-Host ""

# 2. Check Running Services
Write-Host "🔍 Checking Running Services..." -ForegroundColor Yellow
Write-Host ""

$backendRunning = Test-Service -Url "http://localhost:8000/health" -Name "Backend API"
$frontendRunning = Test-Service -Url "http://localhost:3000" -Name "Frontend"

Write-Host ""

# 3. Run Tests
Write-Host "🧪 Running Tests..." -ForegroundColor Yellow
Write-Host ""

# Backend Tests
Write-Host "Testing Backend..." -ForegroundColor Cyan
Write-Host "==================" -ForegroundColor Cyan

if (Test-Path ".\backend\tests") {
    Push-Location backend
    Write-Host "Running pytest..." -ForegroundColor Gray
    
    # Check if pytest is installed
    $pytestInstalled = python -m pytest --version 2>&1
    if ($pytestInstalled -match "pytest") {
        python -m pytest tests/ -v
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Backend tests passed!" -ForegroundColor Green
        } else {
            Write-Host "❌ Backend tests failed!" -ForegroundColor Red
        }
    } else {
        Write-Host "⚠️  pytest not installed. Install with: pip install pytest pytest-asyncio" -ForegroundColor Yellow
    }
    
    Pop-Location
} else {
    Write-Host "⚠️  No backend tests found. Create tests in backend/tests/" -ForegroundColor Yellow
}

Write-Host ""

# Frontend Tests
Write-Host "Testing Frontend..." -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan

if (Test-Path ".\frontend\package.json") {
    Push-Location frontend
    Write-Host "Running npm test..." -ForegroundColor Gray
    
    # Check if test script exists
    $packageJson = Get-Content package.json | ConvertFrom-Json
    if ($packageJson.scripts.test) {
        npm test -- --passWithNoTests
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Frontend tests passed!" -ForegroundColor Green
        } else {
            Write-Host "❌ Frontend tests failed!" -ForegroundColor Red
        }
    } else {
        Write-Host "⚠️  No test script found in package.json" -ForegroundColor Yellow
        Write-Host "   Add testing dependencies: npm install --save-dev jest @testing-library/react" -ForegroundColor Yellow
    }
    
    Pop-Location
} else {
    Write-Host "❌ Frontend package.json not found" -ForegroundColor Red
}

Write-Host ""

# 4. Manual Testing Checklist
Write-Host "📝 Manual Testing Checklist" -ForegroundColor Yellow
Write-Host "============================" -ForegroundColor Yellow
Write-Host ""

Write-Host "Backend API Tests:" -ForegroundColor Cyan
Write-Host "  [ ] Visit http://localhost:8000/docs" -ForegroundColor White
Write-Host "  [ ] Test POST /api/jobs" -ForegroundColor White
Write-Host "  [ ] Test GET /api/jobs" -ForegroundColor White
Write-Host "  [ ] Test POST /api/connections/import" -ForegroundColor White
Write-Host "  [ ] Test POST /api/templates/generate" -ForegroundColor White
Write-Host ""

Write-Host "Frontend Tests:" -ForegroundColor Cyan
Write-Host "  [ ] Visit http://localhost:3000" -ForegroundColor White
Write-Host "  [ ] Navigate to Jobs page" -ForegroundColor White
Write-Host "  [ ] Navigate to Connections page" -ForegroundColor White
Write-Host "  [ ] Navigate to Templates page" -ForegroundColor White
Write-Host "  [ ] Navigate to Tracker page" -ForegroundColor White
Write-Host ""

Write-Host "Chrome Extension Tests:" -ForegroundColor Cyan
Write-Host "  [ ] Go to chrome://extensions/" -ForegroundColor White
Write-Host "  [ ] Verify JobRef AI is enabled" -ForegroundColor White
Write-Host "  [ ] Visit a LinkedIn job page" -ForegroundColor White
Write-Host "  [ ] Check floating button appears" -ForegroundColor White
Write-Host "  [ ] Click button to save job" -ForegroundColor White
Write-Host "  [ ] Verify job appears in dashboard" -ForegroundColor White
Write-Host ""

# 5. Quick API Tests
Write-Host "🚀 Quick API Tests" -ForegroundColor Yellow
Write-Host "==================" -ForegroundColor Yellow
Write-Host ""

if ($backendRunning) {
    Write-Host "Testing API endpoints..." -ForegroundColor Gray
    
    # Test health endpoint
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:8000/health" -Method Get
        Write-Host "✅ Health check: $($health.status)" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Health check failed" -ForegroundColor Red
    }
    
    # Test jobs endpoint
    try {
        $jobs = Invoke-RestMethod -Uri "http://localhost:8000/api/jobs" -Method Get
        Write-Host "✅ Jobs endpoint: Retrieved $($jobs.Count) jobs" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Jobs endpoint failed" -ForegroundColor Red
    }
    
    # Test connections endpoint
    try {
        $connections = Invoke-RestMethod -Uri "http://localhost:8000/api/connections" -Method Get
        Write-Host "✅ Connections endpoint: Retrieved $($connections.Count) connections" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Connections endpoint failed" -ForegroundColor Red
    }
} else {
    Write-Host "⚠️  Backend is not running. Start it with:" -ForegroundColor Yellow
    Write-Host "   cd backend" -ForegroundColor Gray
    Write-Host "   .\\venv\\Scripts\\activate" -ForegroundColor Gray
    Write-Host "   uvicorn app.main:app --reload --port 8000" -ForegroundColor Gray
}

Write-Host ""

# 6. Summary
Write-Host "📊 Test Summary" -ForegroundColor Yellow
Write-Host "===============" -ForegroundColor Yellow
Write-Host ""

Write-Host "Services Status:" -ForegroundColor Cyan
if ($backendRunning) {
    Write-Host "  ✅ Backend API: Running" -ForegroundColor Green
} else {
    Write-Host "  ❌ Backend API: Not Running" -ForegroundColor Red
}

if ($frontendRunning) {
    Write-Host "  ✅ Frontend: Running" -ForegroundColor Green
} else {
    Write-Host "  ❌ Frontend: Not Running" -ForegroundColor Red
}

Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Review TESTING_GUIDE.md for detailed testing instructions" -ForegroundColor White
Write-Host "  2. Set up automated tests (pytest for backend, jest for frontend)" -ForegroundColor White
Write-Host "  3. Test the Chrome extension manually" -ForegroundColor White
Write-Host "  4. Run integration tests for complete workflows" -ForegroundColor White
Write-Host ""

Write-Host "✨ Testing complete! Check TESTING_GUIDE.md for more details." -ForegroundColor Green
