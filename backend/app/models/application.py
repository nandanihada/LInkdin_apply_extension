from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.models.job import PyObjectId

class MessageLog(BaseModel):
    sent_to: str  # Connection name
    message_type: str  # connection_request, referral_request, follow_up, thank_you
    sent_at: datetime
    response_received: bool = False
    response_at: Optional[datetime] = None
    notes: Optional[str] = None

class ApplicationBase(BaseModel):
    job_id: str
    status: str = "saved"  # saved, applied, referred, interviewing, rejected, offer
    referrer_id: Optional[str] = None  # Connection ID
    resume_id: Optional[str] = None
    messages: List[MessageLog] = []
    follow_up_date: Optional[datetime] = None
    notes: Optional[str] = None
    
class ApplicationCreate(ApplicationBase):
    pass

class ApplicationUpdate(BaseModel):
    status: Optional[str] = None
    referrer_id: Optional[str] = None
    resume_id: Optional[str] = None
    follow_up_date: Optional[datetime] = None
    notes: Optional[str] = None

class ApplicationInDB(ApplicationBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
