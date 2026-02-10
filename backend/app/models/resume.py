from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.models.job import PyObjectId

class ResumeBase(BaseModel):
    name: str
    target_role: str  # e.g., "Software Developer", "Data Analyst"
    file_path: str
    keywords: List[str] = []
    description: Optional[str] = None
    
class ResumeCreate(ResumeBase):
    pass

class ResumeUpdate(BaseModel):
    name: Optional[str] = None
    target_role: Optional[str] = None
    keywords: Optional[List[str]] = None
    description: Optional[str] = None

class ResumeInDB(ResumeBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
