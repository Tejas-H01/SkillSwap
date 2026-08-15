from pydantic import BaseModel
from typing import List
from app.modules.users.schemas import UserProfileResponse

class MatchResponse(BaseModel):
    user: UserProfileResponse
    match_score: int
    skills_they_teach_me: List[str]
    skills_i_teach_them: List[str]
