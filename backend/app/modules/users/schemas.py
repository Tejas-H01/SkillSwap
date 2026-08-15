from pydantic import BaseModel, Field
from typing import List, Optional

class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    location: Optional[str] = Field(None, max_length=100)
    bio: Optional[str] = Field(None, max_length=500)
    availability: Optional[str] = Field(None, max_length=200)
    is_public: Optional[bool] = True
    skills_offered: List[str] = []
    skills_wanted: List[str] = []

class UserProfileResponse(BaseModel):
    id: int
    username: str
    email: str
    name: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    availability: Optional[str] = None
    is_public: bool
    is_admin: bool
    is_banned: bool
    skills_offered: List[str] = []
    skills_wanted: List[str] = []
    average_rating: float = 0.0
    ratings_count: int = 0
