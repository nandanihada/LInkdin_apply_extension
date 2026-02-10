from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection
from app.api.routes import jobs, connections, resumes, templates, applications, automation

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

app = FastAPI(
    title="LinkedIn Referral Automation API",
    description="Backend API for LinkedIn job referral automation",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(jobs.router, prefix="/api/jobs", tags=["jobs"])
app.include_router(connections.router, prefix="/api/connections", tags=["connections"])
app.include_router(resumes.router, prefix="/api/resumes", tags=["resumes"])
app.include_router(templates.router, prefix="/api/templates", tags=["templates"])
app.include_router(applications.router, prefix="/api/applications", tags=["applications"])
app.include_router(automation.router, prefix="/api/automation", tags=["automation"])

@app.get("/")
async def root():
    return {"message": "LinkedIn Referral Automation API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

