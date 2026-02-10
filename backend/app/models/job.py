from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema):
        field_schema.update(type="string")

class JobBase(BaseModel):
    title: str
    company: str
    location: str
    job_type: str  # Remote, Hybrid, Onsite
    url: str
    description: Optional[str] = None
    requirements: Optional[List[str]] = []
    posted_date: datetime
    match_score: Optional[int] = 0  # 0-100
    status: str = "saved"  # saved, applied, referred, interviewing, rejected, offer
    
class JobCreate(JobBase):
    pass

class JobUpdate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    job_type: Optional[str] = None
    url: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[List[str]] = None
    match_score: Optional[int] = None
    status: Optional[str] = None

class JobInDB(JobBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
