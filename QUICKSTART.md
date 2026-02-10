# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Start MongoDB
```bash
# If using local MongoDB, make sure it's running
# Windows: MongoDB should auto-start as a service
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### 2. Start Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Start Frontend (New Terminal)
```bash
cd frontend
npm install
npm run dev
```

### 4. Open Browser
Go to: `http://localhost:3000`

---

## 📋 First Steps

1. **Import Connections**
   - Export from LinkedIn (Settings → Data Privacy → Get copy of data → Connections)
   - Upload CSV in Connections page

2. **Upload Resume**
   - Go to Resumes page
   - Upload your PDF resume
   - Tag it with target role

3. **Add Jobs**
   - Go to Jobs page
   - Add jobs you're interested in
   - Track them in the Tracker

4. **Generate Messages**
   - Go to Templates
   - Select template
   - Fill details
   - Copy and send on LinkedIn!

---

## 🎯 Your Workflow

```
Find Job → Add to System → Find Referrer → Generate Message → Send → Track Progress
```

Good luck! 🚀
