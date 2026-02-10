from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models.application import ApplicationCreate, ApplicationUpdate, ApplicationInDB, MessageLog
from app.core.database import get_database
from bson import ObjectId
from datetime import datetime

router = APIRouter()

@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_application(application: ApplicationCreate):
    """Create a new application"""
    db = await get_database()
    application_dict = application.model_dump()
    application_dict["created_at"] = datetime.utcnow()
    application_dict["updated_at"] = datetime.utcnow()
    
    result = await db.applications.insert_one(application_dict)
    created_application = await db.applications.find_one({"_id": result.inserted_id})
    created_application["_id"] = str(created_application["_id"])
    
    return created_application

@router.get("/", response_model=List[dict])
async def get_applications(
    status: str = None,
    limit: int = 100,
    skip: int = 0
):
    """Get all applications with optional filters"""
    db = await get_database()
    query = {}
    
    if status:
        query["status"] = status
    
    cursor = db.applications.find(query).sort("created_at", -1).skip(skip).limit(limit)
    applications = await cursor.to_list(length=limit)
    
    for application in applications:
        application["_id"] = str(application["_id"])
    
    return applications

@router.get("/{application_id}", response_model=dict)
async def get_application(application_id: str):
    """Get a specific application by ID"""
    db = await get_database()
    
    if not ObjectId.is_valid(application_id):
        raise HTTPException(status_code=400, detail="Invalid application ID")
    
    application = await db.applications.find_one({"_id": ObjectId(application_id)})
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    application["_id"] = str(application["_id"])
    return application

@router.get("/job/{job_id}", response_model=dict)
async def get_application_by_job(job_id: str):
    """Get application for a specific job"""
    db = await get_database()
    
    application = await db.applications.find_one({"job_id": job_id})
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found for this job")
    
    application["_id"] = str(application["_id"])
    return application

@router.put("/{application_id}", response_model=dict)
async def update_application(application_id: str, application_update: ApplicationUpdate):
    """Update an application"""
    db = await get_database()
    
    if not ObjectId.is_valid(application_id):
        raise HTTPException(status_code=400, detail="Invalid application ID")
    
    update_data = {k: v for k, v in application_update.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.applications.update_one(
        {"_id": ObjectId(application_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    
    updated_application = await db.applications.find_one({"_id": ObjectId(application_id)})
    updated_application["_id"] = str(updated_application["_id"])
    
    return updated_application

@router.post("/{application_id}/messages", response_model=dict)
async def add_message_log(application_id: str, message: MessageLog):
    """Add a message log to an application"""
    db = await get_database()
    
    if not ObjectId.is_valid(application_id):
        raise HTTPException(status_code=400, detail="Invalid application ID")
    
    result = await db.applications.update_one(
        {"_id": ObjectId(application_id)},
        {
            "$push": {"messages": message.model_dump()},
            "$set": {"updated_at": datetime.utcnow()}
        }
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    
    updated_application = await db.applications.find_one({"_id": ObjectId(application_id)})
    updated_application["_id"] = str(updated_application["_id"])
    
    return updated_application

@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_application(application_id: str):
    """Delete an application"""
    db = await get_database()
    
    if not ObjectId.is_valid(application_id):
        raise HTTPException(status_code=400, detail="Invalid application ID")
    
    result = await db.applications.delete_one({"_id": ObjectId(application_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    
    return None

@router.get("/stats/tracker")
async def get_application_stats():
    """Get application statistics for tracker"""
    db = await get_database()
    
    total = await db.applications.count_documents({})
    saved = await db.applications.count_documents({"status": "saved"})
    applied = await db.applications.count_documents({"status": "applied"})
    referred = await db.applications.count_documents({"status": "referred"})
    interviewing = await db.applications.count_documents({"status": "interviewing"})
    offers = await db.applications.count_documents({"status": "offer"})
    rejected = await db.applications.count_documents({"status": "rejected"})
    
    # Calculate response rate
    total_messages = 0
    responses_received = 0
    
    cursor = db.applications.find({})
    async for app in cursor:
        for msg in app.get("messages", []):
            total_messages += 1
            if msg.get("response_received"):
                responses_received += 1
    
    response_rate = (responses_received / total_messages * 100) if total_messages > 0 else 0
    
    return {
        "total": total,
        "saved": saved,
        "applied": applied,
        "referred": referred,
        "interviewing": interviewing,
        "offers": offers,
        "rejected": rejected,
        "response_rate": round(response_rate, 2)
    }
