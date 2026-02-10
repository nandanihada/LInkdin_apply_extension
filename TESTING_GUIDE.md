# Testing Guide - LinkedIn Referral MVP

This guide covers how to test all components of the LinkedIn Referral Automation system.

## 📋 Table of Contents

1. [Quick Start Testing](#quick-start-testing)
2. [Manual Testing](#manual-testing)
3. [Automated Testing Setup](#automated-testing-setup)
4. [Component-Specific Testing](#component-specific-testing)
5. [Integration Testing](#integration-testing)
6. [End-to-End Testing](#end-to-end-testing)
7. [Troubleshooting Tests](#troubleshooting-tests)

---

## 🚀 Quick Start Testing

### Prerequisites Check

Before testing, ensure all components are running:

```bash
# 1. Check MongoDB is running
# Windows: Check Services or run:
mongod --version

# 2. Check Backend is running
# Should return: {"status": "healthy"}
curl http://localhost:8000/health

# 3. Check Frontend is running
# Open in browser:
http://localhost:3000

# 4. Check Extension is loaded
# Go to chrome://extensions/ and verify "JobRef AI" is enabled
```

### Quick Smoke Test (5 minutes)

1. **Backend Health Check**
   ```bash
   curl http://localhost:8000/health
   curl http://localhost:8000/docs
   ```

2. **Frontend Load Test**
   - Open `http://localhost:3000`
   - Verify dashboard loads
   - Check all navigation links work

3. **Extension Test**
   - Go to any LinkedIn job page
   - Verify floating button appears
   - Click button to save job
   - Check job appears in dashboard

---

## 🧪 Manual Testing

### 1. Backend API Testing

#### Using Swagger UI (Easiest)

1. Open `http://localhost:8000/docs`
2. Test each endpoint:

**Jobs Endpoints:**
```
POST /api/jobs - Create a job
GET /api/jobs - List all jobs
GET /api/jobs/{id} - Get specific job
PUT /api/jobs/{id} - Update job
DELETE /api/jobs/{id} - Delete job
```

**Connections Endpoints:**
```
POST /api/connections/import - Import CSV
GET /api/connections - List connections
GET /api/connections/search?company=Google - Search by company
```

**Templates Endpoints:**
```
GET /api/templates - List templates
POST /api/templates/generate - Generate message
```

#### Using cURL

```bash
# Create a job
curl -X POST http://localhost:8000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Software Engineer",
    "company": "Google",
    "location": "Mountain View, CA",
    "url": "https://linkedin.com/jobs/view/123"
  }'

# Get all jobs
curl http://localhost:8000/api/jobs

# Search connections
curl "http://localhost:8000/api/connections/search?company=Google"

# Generate message
curl -X POST http://localhost:8000/api/templates/generate \
  -H "Content-Type: application/json" \
  -d '{
    "template_type": "cold_connection",
    "job_title": "Software Engineer",
    "company": "Google",
    "connection_name": "John Doe"
  }'
```

#### Using Postman

1. Import this collection:
   - Create new collection "LinkedIn Referral MVP"
   - Add requests for each endpoint
   - Set base URL: `http://localhost:8000`

### 2. Frontend Testing

#### Dashboard Page (`/`)
- [ ] Page loads without errors
- [ ] Statistics display correctly
- [ ] Charts render (if any)
- [ ] Navigation menu works

#### Jobs Page (`/jobs`)
- [ ] Jobs list displays
- [ ] Search functionality works
- [ ] Filter by company works
- [ ] Filter by status works
- [ ] Add new job button works
- [ ] Edit job works
- [ ] Delete job works
- [ ] Pagination works (if implemented)

#### Connections Page (`/connections`)
- [ ] Import CSV button works
- [ ] File upload accepts CSV
- [ ] Connections display after import
- [ ] Search by name works
- [ ] Search by company works
- [ ] Warmth score displays correctly

#### Templates Page (`/templates`)
- [ ] Template types display
- [ ] Form fields appear correctly
- [ ] Generate message button works
- [ ] Generated message displays
- [ ] Copy to clipboard works
- [ ] Different templates generate different messages

#### Tracker Page (`/tracker`)
- [ ] Kanban board displays
- [ ] Jobs appear in correct columns
- [ ] Drag and drop works (if implemented)
- [ ] Status dropdown works
- [ ] Jobs move between stages

### 3. Chrome Extension Testing

#### Installation Test
- [ ] Extension loads in Chrome
- [ ] Icon appears in toolbar
- [ ] No console errors in `chrome://extensions/`

#### Content Script Test (on LinkedIn job page)
- [ ] Floating button appears on job pages
- [ ] Button has correct styling
- [ ] Button doesn't appear on non-job pages
- [ ] Button position is correct (bottom right)

#### Popup Test
- [ ] Click extension icon on job page
- [ ] Popup opens with job details
- [ ] Job title extracted correctly
- [ ] Company name extracted correctly
- [ ] Location extracted correctly
- [ ] URL captured correctly
- [ ] Backend status indicator shows green (connected)

#### Functionality Test
- [ ] Click "Save Job" - success message appears
- [ ] Click "Find Referrers" - searches connections
- [ ] Click "Generate Message" - creates message
- [ ] Message copies to clipboard
- [ ] Click "Open Dashboard" - opens app

#### Context Menu Test
- [ ] Right-click on LinkedIn page
- [ ] "Save Job to JobRef AI" appears
- [ ] "Open JobRef AI Dashboard" appears
- [ ] Both menu items work

---

## 🔧 Automated Testing Setup

### Backend Testing (Python + pytest)

#### 1. Install Testing Dependencies

```bash
cd backend
pip install pytest pytest-asyncio httpx
```

#### 2. Create Test Structure

```bash
mkdir -p tests
touch tests/__init__.py
touch tests/test_jobs.py
touch tests/test_connections.py
touch tests/test_templates.py
```

#### 3. Example Test File

Create `backend/tests/test_jobs.py`:

```python
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_create_job():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post("/api/jobs", json={
            "title": "Test Engineer",
            "company": "Test Corp",
            "location": "Remote",
            "url": "https://example.com/job/123"
        })
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == "Test Engineer"
        assert data["company"] == "Test Corp"

@pytest.mark.asyncio
async def test_get_jobs():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/jobs")
        assert response.status_code == 200
        assert isinstance(response.json(), list)

@pytest.mark.asyncio
async def test_search_connections():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/connections/search?company=Google")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
```

#### 4. Run Backend Tests

```bash
cd backend
pytest tests/ -v
```

### Frontend Testing (Jest + React Testing Library)

#### 1. Install Testing Dependencies

```bash
cd frontend
npm install --save-dev jest @testing-library/react @testing-library/jest-dom @testing-library/user-event jest-environment-jsdom
```

#### 2. Configure Jest

Create `frontend/jest.config.js`:

```javascript
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
}

module.exports = createJestConfig(customJestConfig)
```

Create `frontend/jest.setup.js`:

```javascript
import '@testing-library/jest-dom'
```

#### 3. Update package.json

Add to `frontend/package.json`:

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

#### 4. Example Test File

Create `frontend/src/__tests__/JobCard.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import JobCard from '@/components/JobCard'

describe('JobCard', () => {
  const mockJob = {
    id: '1',
    title: 'Software Engineer',
    company: 'Google',
    location: 'Mountain View, CA',
    url: 'https://linkedin.com/jobs/view/123',
    status: 'saved'
  }

  it('renders job title', () => {
    render(<JobCard job={mockJob} />)
    expect(screen.getByText('Software Engineer')).toBeInTheDocument()
  })

  it('renders company name', () => {
    render(<JobCard job={mockJob} />)
    expect(screen.getByText('Google')).toBeInTheDocument()
  })

  it('renders location', () => {
    render(<JobCard job={mockJob} />)
    expect(screen.getByText('Mountain View, CA')).toBeInTheDocument()
  })
})
```

#### 5. Run Frontend Tests

```bash
cd frontend
npm test
```

### Extension Testing

#### Manual Testing Checklist

Create `extension/TESTING_CHECKLIST.md`:

```markdown
# Extension Testing Checklist

## Installation
- [ ] Loads without errors
- [ ] Icon displays correctly
- [ ] Permissions granted

## LinkedIn Job Page
- [ ] Detects job page URL pattern
- [ ] Floating button appears
- [ ] Button styling correct
- [ ] Extracts job title
- [ ] Extracts company name
- [ ] Extracts location
- [ ] Captures job URL

## Popup
- [ ] Opens on icon click
- [ ] Displays extracted data
- [ ] Backend status indicator works
- [ ] All buttons functional

## API Integration
- [ ] Saves job to backend
- [ ] Searches connections
- [ ] Generates messages
- [ ] Handles errors gracefully

## Edge Cases
- [ ] Works on different job page formats
- [ ] Handles missing data gracefully
- [ ] Works when backend is offline
- [ ] Doesn't interfere with LinkedIn functionality
```

---

## 🔗 Integration Testing

### Full Workflow Test

Test the complete user journey:

#### Test Case 1: Save Job via Extension

1. **Setup**: Backend and frontend running, extension loaded
2. **Action**: 
   - Navigate to LinkedIn job page
   - Click floating "Save Job" button
3. **Verify**:
   - Success message appears in extension
   - Job appears in backend (check `/api/jobs`)
   - Job appears in frontend dashboard
   - Job has correct data (title, company, location, URL)

#### Test Case 2: Import Connections and Find Referrer

1. **Setup**: Have a LinkedIn connections CSV file
2. **Action**:
   - Go to Connections page
   - Click "Import CSV"
   - Upload file
   - Search for company (e.g., "Google")
3. **Verify**:
   - Connections imported successfully
   - Search returns correct results
   - Warmth scores calculated
   - Data persists in MongoDB

#### Test Case 3: Generate and Use Message

1. **Setup**: Job saved, connections imported
2. **Action**:
   - Go to Templates page
   - Select template type
   - Fill in job details
   - Click "Generate Message"
3. **Verify**:
   - Message generated with correct details
   - Message personalized correctly
   - Copy to clipboard works
   - Can paste in LinkedIn

#### Test Case 4: Track Application Progress

1. **Setup**: Multiple jobs saved
2. **Action**:
   - Go to Tracker page
   - Change job status from "Saved" to "Applied"
   - Move another job to "Interview"
3. **Verify**:
   - Jobs appear in correct columns
   - Status updates persist
   - Dashboard statistics update

---

## 🌐 End-to-End Testing

### Using Playwright (Recommended)

#### 1. Install Playwright

```bash
cd frontend
npm install --save-dev @playwright/test
npx playwright install
```

#### 2. Create E2E Test

Create `frontend/e2e/job-workflow.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

test.describe('Job Management Workflow', () => {
  test('should save job and display in dashboard', async ({ page }) => {
    // Navigate to dashboard
    await page.goto('http://localhost:3000');
    
    // Click "Add Job" button
    await page.click('text=Add Job');
    
    // Fill job form
    await page.fill('input[name="title"]', 'Senior Developer');
    await page.fill('input[name="company"]', 'Meta');
    await page.fill('input[name="location"]', 'Menlo Park, CA');
    await page.fill('input[name="url"]', 'https://linkedin.com/jobs/view/456');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Verify job appears in list
    await expect(page.locator('text=Senior Developer')).toBeVisible();
    await expect(page.locator('text=Meta')).toBeVisible();
  });

  test('should search and filter jobs', async ({ page }) => {
    await page.goto('http://localhost:3000/jobs');
    
    // Search for company
    await page.fill('input[placeholder*="Search"]', 'Google');
    
    // Verify filtered results
    await expect(page.locator('text=Google')).toBeVisible();
  });
});
```

#### 3. Run E2E Tests

```bash
cd frontend
npx playwright test
```

---

## 🐛 Troubleshooting Tests

### Common Issues

#### Backend Tests Fail

**Issue**: `Connection refused` or `Database not found`

**Solution**:
```bash
# Ensure MongoDB is running
mongod --version

# Check backend is running
curl http://localhost:8000/health

# Use test database in tests
# In test file, set: DATABASE_NAME=linkedin_referral_test
```

#### Frontend Tests Fail

**Issue**: `Cannot find module` or `Unexpected token`

**Solution**:
```bash
# Clear cache
npm run test -- --clearCache

# Reinstall dependencies
rm -rf node_modules
npm install

# Check jest.config.js is correct
```

#### Extension Not Working

**Issue**: Floating button doesn't appear

**Solution**:
1. Check you're on a LinkedIn job page (URL contains `/jobs/view/`)
2. Refresh the page
3. Check console for errors (F12)
4. Reload extension in `chrome://extensions/`

#### API Connection Issues

**Issue**: Extension shows "Backend Offline"

**Solution**:
```bash
# Check backend is running
curl http://localhost:8000/health

# Check CORS settings in backend
# Ensure extension origin is allowed

# Check extension manifest.json has correct permissions
```

---

## 📊 Test Coverage Goals

### Backend
- [ ] All API endpoints have tests
- [ ] Database operations tested
- [ ] Error handling tested
- [ ] Edge cases covered
- **Target**: 80%+ coverage

### Frontend
- [ ] All components have tests
- [ ] User interactions tested
- [ ] API integration tested
- [ ] Routing tested
- **Target**: 70%+ coverage

### Extension
- [ ] Content script tested
- [ ] Background script tested
- [ ] Popup tested
- [ ] Message passing tested
- **Target**: Manual testing checklist 100% complete

---

## 🚀 Continuous Testing

### Pre-commit Testing

Create `backend/.pre-commit.sh`:

```bash
#!/bin/bash
echo "Running backend tests..."
cd backend
pytest tests/ -v
if [ $? -ne 0 ]; then
    echo "Backend tests failed!"
    exit 1
fi
echo "Backend tests passed!"
```

Create `frontend/.pre-commit.sh`:

```bash
#!/bin/bash
echo "Running frontend tests..."
cd frontend
npm test -- --passWithNoTests
if [ $? -ne 0 ]; then
    echo "Frontend tests failed!"
    exit 1
fi
echo "Frontend tests passed!"
```

### CI/CD Pipeline (GitHub Actions)

Create `.github/workflows/test.yml`:

```yaml
name: Test Suite

on: [push, pull_request]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-python@v2
        with:
          python-version: '3.9'
      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
          pip install pytest pytest-asyncio
      - name: Run tests
        run: |
          cd backend
          pytest tests/ -v

  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install dependencies
        run: |
          cd frontend
          npm install
      - name: Run tests
        run: |
          cd frontend
          npm test
```

---

## 📝 Testing Best Practices

1. **Test Early, Test Often**: Write tests as you develop features
2. **Test Realistic Scenarios**: Use real-world data and workflows
3. **Automate Where Possible**: Reduce manual testing burden
4. **Document Test Cases**: Keep this guide updated
5. **Monitor Test Coverage**: Aim for high coverage but focus on critical paths
6. **Test Edge Cases**: Empty states, errors, invalid inputs
7. **Test Performance**: Ensure app remains fast with lots of data

---

## ✅ Quick Test Commands

```bash
# Backend
cd backend && pytest tests/ -v

# Frontend
cd frontend && npm test

# E2E
cd frontend && npx playwright test

# All tests
./run-all-tests.sh  # Create this script

# Coverage
cd backend && pytest --cov=app tests/
cd frontend && npm test -- --coverage
```

---

**Happy Testing! 🎉**

For questions or issues, refer to the main README.md or create an issue.
