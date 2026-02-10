from fastapi import APIRouter, HTTPException, status, UploadFile, File
from typing import List
from app.models.resume import ResumeCreate, ResumeUpdate, ResumeInDB
from app.core.database import get_database
from bson import ObjectId
from datetime import datetime
import os
import shutil

router = APIRouter()

UPLOAD_DIR = "uploads/resumes"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=dict, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    name: str = None,
    target_role: str = None,
    keywords: str = ""
):
    """Upload a resume file"""
    db = await get_database()
    
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    # Save file
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Create resume record
    resume_data = {
        "name": name or file.filename,
        "target_role": target_role or "General",
        "file_path": file_path,
        "keywords": [k.strip() for k in keywords.split(",") if k.strip()],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.resumes.insert_one(resume_data)
    created_resume = await db.resumes.find_one({"_id": result.inserted_id})
    created_resume["_id"] = str(created_resume["_id"])
    
    return created_resume

@router.get("/", response_model=List[dict])
async def get_resumes():
    """Get all resumes"""
    db = await get_database()
    
    cursor = db.resumes.find({}).sort("created_at", -1)
    resumes = await cursor.to_list(length=100)
    
    for resume in resumes:
        resume["_id"] = str(resume["_id"])
    
    return resumes

@router.get("/{resume_id}", response_model=dict)
async def get_resume(resume_id: str):
    """Get a specific resume by ID"""
    db = await get_database()
    
    if not ObjectId.is_valid(resume_id):
        raise HTTPException(status_code=400, detail="Invalid resume ID")
    
    resume = await db.resumes.find_one({"_id": ObjectId(resume_id)})
    
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    resume["_id"] = str(resume["_id"])
    return resume

@router.put("/{resume_id}", response_model=dict)
async def update_resume(resume_id: str, resume_update: ResumeUpdate):
    """Update a resume"""
    db = await get_database()
    
    if not ObjectId.is_valid(resume_id):
        raise HTTPException(status_code=400, detail="Invalid resume ID")
    
    update_data = {k: v for k, v in resume_update.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.resumes.update_one(
        {"_id": ObjectId(resume_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    updated_resume = await db.resumes.find_one({"_id": ObjectId(resume_id)})
    updated_resume["_id"] = str(updated_resume["_id"])
    
    return updated_resume

@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_resume(resume_id: str):
    """Delete a resume"""
    db = await get_database()
    
    if not ObjectId.is_valid(resume_id):
        raise HTTPException(status_code=400, detail="Invalid resume ID")
    
    # Get resume to delete file
    resume = await db.resumes.find_one({"_id": ObjectId(resume_id)})
    
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # Delete file if exists
    if os.path.exists(resume["file_path"]):
        os.remove(resume["file_path"])
    
    # Delete from database
    await db.resumes.delete_one({"_id": ObjectId(resume_id)})
    
    return None

@router.get("/suggest/{job_id}")
async def suggest_resume_for_job(job_id: str):
    """Suggest best resume for a job based on keywords"""
    db = await get_database()
    
    if not ObjectId.is_valid(job_id):
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    job = await db.jobs.find_one({"_id": ObjectId(job_id)})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Get all resumes
    cursor = db.resumes.find({})
    resumes = await cursor.to_list(length=100)
    
    # Simple keyword matching
    job_title = job.get("title", "").lower()
    job_requirements = " ".join(job.get("requirements", [])).lower()
    
    best_resume = None
    best_score = 0
    
    for resume in resumes:
        score = 0
        target_role = resume.get("target_role", "").lower()
        keywords = [k.lower() for k in resume.get("keywords", [])]
        
        # Check if target role matches job title
        if target_role in job_title or job_title in target_role:
            score += 10
        
        # Check keyword matches
        for keyword in keywords:
            if keyword in job_title or keyword in job_requirements:
                score += 1
        
        if score > best_score:
            best_score = score
            best_resume = resume
    
    if best_resume:
        best_resume["_id"] = str(best_resume["_id"])
        best_resume["match_score"] = best_score
        return best_resume
    
    return {"message": "No suitable resume found"}
