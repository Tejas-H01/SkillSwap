from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class RatingCreate(BaseModel):
    swap_id: int
    rating: int = Field(..., ge=1, le=5, description="Star rating from 1 to 5")
    comment: Optional[str] = Field(None, max_length=500)

class RatingResponse(BaseModel):
    id: int
    swap_id: int
    reviewer_id: int
    reviewer_username: str
    reviewee_id: int
    reviewee_username: str
    rating: int
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
