from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models.job import JobCreate, JobUpdate, JobInDB
from app.core.database import get_database
from bson import ObjectId
from datetime import datetime

router = APIRouter()

@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_job(job: JobCreate):
    """Create a new job listing"""
    db = await get_database()
    job_dict = job.model_dump()
    job_dict["created_at"] = datetime.utcnow()
    job_dict["updated_at"] = datetime.utcnow()
    
    result = await db.jobs.insert_one(job_dict)
    created_job = await db.jobs.find_one({"_id": result.inserted_id})
    created_job["_id"] = str(created_job["_id"])
    
    return created_job

@router.get("/", response_model=List[dict])
async def get_jobs(
    status: str = None,
    company: str = None,
    limit: int = 50,
    skip: int = 0
):
    """Get all jobs with optional filters"""
    db = await get_database()
    query = {}
    
    if status:
        query["status"] = status
    if company:
        query["company"] = {"$regex": company, "$options": "i"}
    
    cursor = db.jobs.find(query).sort("posted_date", -1).skip(skip).limit(limit)
    jobs = await cursor.to_list(length=limit)
    
    for job in jobs:
        job["_id"] = str(job["_id"])
    
    return jobs

@router.get("/{job_id}", response_model=dict)
async def get_job(job_id: str):
    """Get a specific job by ID"""
    db = await get_database()
    
    if not ObjectId.is_valid(job_id):
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    job = await db.jobs.find_one({"_id": ObjectId(job_id)})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job["_id"] = str(job["_id"])
    return job

@router.put("/{job_id}", response_model=dict)
async def update_job(job_id: str, job_update: JobUpdate):
    """Update a job"""
    db = await get_database()
    
    if not ObjectId.is_valid(job_id):
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    update_data = {k: v for k, v in job_update.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.jobs.update_one(
        {"_id": ObjectId(job_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")
    
    updated_job = await db.jobs.find_one({"_id": ObjectId(job_id)})
    updated_job["_id"] = str(updated_job["_id"])
    
    return updated_job

@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(job_id: str):
    """Delete a job"""
    db = await get_database()
    
    if not ObjectId.is_valid(job_id):
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    result = await db.jobs.delete_one({"_id": ObjectId(job_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return None

@router.get("/stats/dashboard")
async def get_job_stats():
    """Get job statistics for dashboard"""
    db = await get_database()
    
    total_jobs = await db.jobs.count_documents({})
    applied = await db.jobs.count_documents({"status": "applied"})
    referred = await db.jobs.count_documents({"status": "referred"})
    interviewing = await db.jobs.count_documents({"status": "interviewing"})
    
    # Jobs posted in last 24 hours
    from datetime import timedelta
    yesterday = datetime.utcnow() - timedelta(days=1)
    recent_jobs = await db.jobs.count_documents({"posted_date": {"$gte": yesterday}})
    
    return {
        "total_jobs": total_jobs,
        "applied": applied,
        "referred": referred,
        "interviewing": interviewing,
        "recent_jobs": recent_jobs
    }
