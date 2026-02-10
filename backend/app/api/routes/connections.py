from fastapi import APIRouter, HTTPException, status, UploadFile, File
from typing import List
from app.models.connection import ConnectionCreate, ConnectionUpdate, ConnectionInDB
from app.core.database import get_database
from bson import ObjectId
from datetime import datetime
import csv
import io

router = APIRouter()

@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_connection(connection: ConnectionCreate):
    """Create a new connection"""
    db = await get_database()
    connection_dict = connection.model_dump()
    connection_dict["created_at"] = datetime.utcnow()
    connection_dict["updated_at"] = datetime.utcnow()
    
    result = await db.connections.insert_one(connection_dict)
    created_connection = await db.connections.find_one({"_id": result.inserted_id})
    created_connection["_id"] = str(created_connection["_id"])
    
    return created_connection

@router.get("/", response_model=List[dict])
async def get_connections(
    company: str = None,
    warmth_score: int = None,
    limit: int = 100,
    skip: int = 0
):
    """Get all connections with optional filters"""
    db = await get_database()
    query = {}
    
    if company:
        query["company"] = {"$regex": company, "$options": "i"}
    if warmth_score:
        query["warmth_score"] = {"$gte": warmth_score}
    
    cursor = db.connections.find(query).sort("warmth_score", -1).skip(skip).limit(limit)
    connections = await cursor.to_list(length=limit)
    
    for connection in connections:
        connection["_id"] = str(connection["_id"])
    
    return connections

@router.get("/search/{company_name}", response_model=List[dict])
async def search_connections_by_company(company_name: str):
    """Search connections by company name"""
    db = await get_database()
    
    cursor = db.connections.find({
        "company": {"$regex": company_name, "$options": "i"}
    }).sort("warmth_score", -1)
    
    connections = await cursor.to_list(length=100)
    
    for connection in connections:
        connection["_id"] = str(connection["_id"])
    
    return connections

@router.get("/{connection_id}", response_model=dict)
async def get_connection(connection_id: str):
    """Get a specific connection by ID"""
    db = await get_database()
    
    if not ObjectId.is_valid(connection_id):
        raise HTTPException(status_code=400, detail="Invalid connection ID")
    
    connection = await db.connections.find_one({"_id": ObjectId(connection_id)})
    
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    connection["_id"] = str(connection["_id"])
    return connection

@router.put("/{connection_id}", response_model=dict)
async def update_connection(connection_id: str, connection_update: ConnectionUpdate):
    """Update a connection"""
    db = await get_database()
    
    if not ObjectId.is_valid(connection_id):
        raise HTTPException(status_code=400, detail="Invalid connection ID")
    
    update_data = {k: v for k, v in connection_update.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.connections.update_one(
        {"_id": ObjectId(connection_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    updated_connection = await db.connections.find_one({"_id": ObjectId(connection_id)})
    updated_connection["_id"] = str(updated_connection["_id"])
    
    return updated_connection

@router.delete("/{connection_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_connection(connection_id: str):
    """Delete a connection"""
    db = await get_database()
    
    if not ObjectId.is_valid(connection_id):
        raise HTTPException(status_code=400, detail="Invalid connection ID")
    
    result = await db.connections.delete_one({"_id": ObjectId(connection_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    return None

@router.post("/import-csv", response_model=dict)
async def import_connections_csv(file: UploadFile = File(...)):
    """Import connections from LinkedIn CSV export"""
    db = await get_database()
    
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="File must be a CSV")
    
    contents = await file.read()
    csv_data = io.StringIO(contents.decode('utf-8'))
    reader = csv.DictReader(csv_data)
    
    imported_count = 0
    for row in reader:
        connection_data = {
            "name": row.get("First Name", "") + " " + row.get("Last Name", ""),
            "company": row.get("Company", "Unknown"),
            "role": row.get("Position", "Unknown"),
            "linkedin_url": row.get("URL", ""),
            "email": row.get("Email Address", ""),
            "warmth_score": 3,  # Default
            "connection_degree": 1,
            "mutual_connections": 0,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        await db.connections.insert_one(connection_data)
        imported_count += 1
    
    return {"message": f"Successfully imported {imported_count} connections"}
