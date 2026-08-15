from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime

class SwapRequestCreate(BaseModel):
    receiver_id: int
    sender_offered_skill: str = Field(..., min_length=1, max_length=100)
    sender_wanted_skill: str = Field(..., min_length=1, max_length=100)
    optional_message: Optional[str] = Field(None, max_length=500)

class SwapRequestUpdate(BaseModel):
    status: str = Field(..., pattern="^(accepted|rejected)$")

class MeetingLinkUpdate(BaseModel):
    meeting_link: str = Field(..., min_length=1, max_length=500)

    @field_validator("meeting_link")
    @classmethod
    def validate_url(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Meeting link must not be empty.")
        if not (v.startswith("http://") or v.startswith("https://")):
            raise ValueError("Meeting link must be a valid HTTP or HTTPS URL.")
        return v

class SwapRequestResponse(BaseModel):
    id: int
    sender_id: int
    sender_username: str
    receiver_id: int
    receiver_username: str
    sender_offered_skill: str
    sender_wanted_skill: str
    optional_message: Optional[str] = None
    status: str
    meeting_link: Optional[str] = None
    session_concluded: bool = False
    session_concluded_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    has_rated: bool = False  # has current user rated this swap?

    class Config:
        from_attributes = True

class MessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)

class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    sender_id: int
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationResponse(BaseModel):
    id: int
    swap_id: int
    created_at: datetime
    updated_at: datetime
    messages: List[MessageResponse] = []

    class Config:
        from_attributes = True
