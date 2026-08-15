from pydantic import BaseModel
from typing import Optional

class AdminBanRequest(BaseModel):
    is_banned: bool

class AdminUserResponse(BaseModel):
    id: int
    username: str
    email: str
    is_verified: bool
    is_admin: bool
    is_banned: bool
    name: Optional[str] = None
    location: Optional[str] = None

    class Config:
        from_attributes = True

class AdminSkillResponse(BaseModel):
    id: int
    user_id: int
    username: str
    skill_name: str
    skill_type: str

    class Config:
        from_attributes = True
