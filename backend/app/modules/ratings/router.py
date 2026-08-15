from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.models import User
from app.common.responses import APIResponse
from app.modules.ratings.schemas import RatingCreate, RatingResponse
from app.modules.ratings.services import RatingService

router = APIRouter(prefix="/ratings", tags=["Ratings"])

@router.post("/", status_code=status.HTTP_201_CREATED)
def submit_rating(
    req: RatingCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    rating = RatingService.create_rating(db, current_user.id, req)
    return APIResponse.success(
        message="Rating submitted successfully.",
        data={"rating_id": rating.id},
        status_code=status.HTTP_201_CREATED
    )

@router.get("/user/{user_id}", response_model=List[RatingResponse])
def get_user_reviews(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    reviews = RatingService.get_user_ratings(db, user_id)
    return reviews
