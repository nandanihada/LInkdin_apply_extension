from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId
from app.models.job import PyObjectId

class ConnectionBase(BaseModel):
    name: str
    company: str
    role: str
    linkedin_url: Optional[str] = None
    email: Optional[str] = None
    warmth_score: int = 3  # 1-5 (1=cold, 5=very warm)
    connection_degree: int = 1  # 1st, 2nd, 3rd degree
    mutual_connections: Optional[int] = 0
    notes: Optional[str] = None
    
class ConnectionCreate(ConnectionBase):
    pass

class ConnectionUpdate(BaseModel):
    name: Optional[str] = None
    company: Optional[str] = None
    role: Optional[str] = None
    linkedin_url: Optional[str] = None
    email: Optional[str] = None
    warmth_score: Optional[int] = None
    notes: Optional[str] = None

class ConnectionInDB(ConnectionBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
