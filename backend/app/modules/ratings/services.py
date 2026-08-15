from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models import Rating, SwapRequest, User
from app.modules.ratings.schemas import RatingCreate, RatingResponse

class RatingService:
    @staticmethod
    def create_rating(db: Session, reviewer_id: int, req: RatingCreate) -> Rating:
        swap = db.query(SwapRequest).filter(SwapRequest.id == req.swap_id).first()
        if not swap:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Swap request not found."
            )

        if swap.status != "accepted":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You can only rate accepted swaps."
            )
            
        if not swap.session_concluded:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You can only rate swaps where the session has concluded."
            )

        # Check if reviewer is part of the swap
        if reviewer_id not in (swap.sender_id, swap.receiver_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not authorized to rate this swap."
            )

        # Identify reviewee
        reviewee_id = swap.receiver_id if reviewer_id == swap.sender_id else swap.sender_id

        # Check if already rated
        existing_rating = db.query(Rating).filter(
            Rating.swap_id == req.swap_id,
            Rating.reviewer_id == reviewer_id
        ).first()
        if existing_rating:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You have already submitted a rating for this swap."
            )

        # Create rating
        rating = Rating(
            swap_id=req.swap_id,
            reviewer_id=reviewer_id,
            reviewee_id=reviewee_id,
            rating=req.rating,
            comment=req.comment.strip() if req.comment else None
        )
        db.add(rating)
        db.commit()
        db.refresh(rating)
        return rating

    @staticmethod
    def get_user_ratings(db: Session, user_id: int) -> list[RatingResponse]:
        ratings = db.query(Rating).filter(Rating.reviewee_id == user_id).order_by(Rating.created_at.desc()).all()
        results = []
        for r in ratings:
            results.append(RatingResponse(
                id=r.id,
                swap_id=r.swap_id,
                reviewer_id=r.reviewer_id,
                reviewer_username=r.reviewer.username,
                reviewee_id=r.reviewee_id,
                reviewee_username=r.reviewee.username,
                rating=r.rating,
                comment=r.comment,
                created_at=r.created_at
            ))
        return results
