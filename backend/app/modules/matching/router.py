from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.models import User
from app.modules.matching.schemas import MatchResponse
from app.modules.matching.services import MatchingService

router = APIRouter(prefix="/matches", tags=["Matching"])

@router.get("/", response_model=List[MatchResponse])
def get_my_matches(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    matches = MatchingService.get_matches(db, current_user.id)
    return matches
