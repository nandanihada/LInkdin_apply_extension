# LinkedIn Referral Automation MVP

A comprehensive platform to automate your job search and referral requests on LinkedIn.

## 🚀 Features

- **Dashboard**: Overview of your job search statistics
- **Jobs Management**: Track job opportunities with filters and search
- **Connections**: Import and manage LinkedIn connections
- **Resumes**: Upload multiple resume versions for different roles
- **Message Templates**: Generate personalized referral request messages
- **Application Tracker**: Kanban-style board to track application progress

## 📋 Prerequisites

- **Python 3.8+**
- **Node.js 18+**
- **MongoDB** (local or cloud)

## 🛠️ Setup Instructions

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env

# Edit .env and add your MongoDB connection string
# MONGODB_URL=mongodb://localhost:27017
# DATABASE_NAME=linkedin_referral_mvp

# Run the backend
uvicorn app.main:app --reload --port 8000
```

The backend API will be available at `http://localhost:8000`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

### 3. MongoDB Setup

**Option A: Local MongoDB**
- Install MongoDB from https://www.mongodb.com/try/download/community
- Start MongoDB service
- Use connection string: `mongodb://localhost:27017`

**Option B: MongoDB Atlas (Cloud)**
- Create free account at https://www.mongodb.com/cloud/atlas
- Create a cluster
- Get connection string and update `.env` file

## 📖 How to Use

### 1. Import LinkedIn Connections
- Export your LinkedIn connections as CSV:
  - Go to LinkedIn → Settings → Data Privacy → Get a copy of your data
  - Select "Connections" only
  - Download the CSV file
- In the app, go to **Connections** → **Import CSV**
- Upload the downloaded file

### 2. Add Jobs
- Go to **Jobs** → **Add Job**
- Enter job details (title, company, location, URL)
- The job will be saved and tracked

### 3. Find Referrers
- Go to **Connections**
- Search for connections at your target company
- Note their warmth score (1-5) to prioritize outreach

### 4. Generate Messages
- Go to **Templates**
- Select a template (Cold Connection, Warm Referral, etc.)
- Fill in the required details
- Click **Generate Message**
- Copy and paste in LinkedIn

### 5. Track Applications
- Go to **Tracker**
- Move jobs between stages using the dropdown
- Monitor your progress visually

## 🎨 Tech Stack

**Backend:**
- FastAPI (Python web framework)
- MongoDB (Database)
- Motor (Async MongoDB driver)
- Pydantic (Data validation)

**Frontend:**
- Next.js 15 (React framework)
- TypeScript
- Tailwind CSS
- Axios (API calls)
- Lucide React (Icons)

## 📁 Project Structure

```
linkedin-referral-mvp/
├── backend/
│   ├── app/
│   │   ├── api/routes/      # API endpoints
│   │   ├── core/            # Config & database
│   │   ├── models/          # Data models
│   │   └── main.py          # FastAPI app
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages
│   │   ├── components/      # React components
│   │   └── lib/             # Utilities
│   ├── package.json
│   └── next.config.js
└── README.md
```

## 🔒 Security Notes

- Never commit `.env` files
- Keep your MongoDB credentials secure
- This is a local-first application
- Do not deploy publicly without proper authentication

## 🚧 Future Enhancements

- Browser extension for LinkedIn automation
- AI-powered job matching
- Email notifications for follow-ups
- Analytics dashboard
- Multi-user support with authentication

## 📝 License

MIT License - feel free to use and modify!

## 🤝 Contributing

This is a personal project, but suggestions are welcome!

---

**Built with ❤️ to help you land your dream job!**
